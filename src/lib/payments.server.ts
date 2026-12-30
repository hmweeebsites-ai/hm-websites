import { serviceClient, type Backend } from "./backend.server";
import type { Database } from "@/integrations/supabase/types";
import { readAgencyConfig } from "./agency-public.server";
import { ar, en } from "./translations";
import { calcTotals } from "./pricing";
import { buildOrderMessage, confirmedPackageMessage } from "./order-message";
import { canSubmitPaidOrder, failureRef, missingForLive, retryRead, nextPaymentStatus, orderAmountFils, orderReference, paymentMode, type LiveChecks, type OrderInput, type PaymentSettings, type PaymentStatus, type PaymentView } from "./payment-rules";
import { checkConnection, createIntent, getIntent, registerWebhook, ziinaConfig, type ConnectionResult } from "./ziina.server";

type Order = Database["public"]["Tables"]["payment_orders"]["Row"];

/** Stable addresses Ziina can always reach, whatever the site is renamed to. */
const PROJECT = "project--d4e2d020-5f3b-4a36-bf1f-a8aebe22d185";
const webhookUrl = (test: boolean) => `https://${PROJECT}${test ? "-dev" : ""}.lovable.app/api/public/ziina/webhook`;

type Config = Record<string, { value: string; updated_at: string }>;
/** Payment switches: readable by the signed-in administrator; live-on and the go-live evidence are writable only with the service key. */
async function readConfig(db: Backend): Promise<Config> {
  const { data, error } = await retryRead(() => db.from("payment_config").select("key,value,updated_at"));
  if (error) { console.error("[payments] could not read payment settings", error.code, error.message); throw new Error(failureRef("config", error.code)); }
  return Object.fromEntries((data ?? []).map((r) => [r.key, { value: r.value, updated_at: r.updated_at }]));
}
const setConfig = async (db: Backend, key: string, value: string) => {
  const { error } = await retryRead(() => db.from("payment_config").upsert({ key, value, updated_at: new Date().toISOString() }));
  if (error) { console.error("[payments] could not save payment setting", key, error.code, error.message); throw new Error(failureRef("save", error.code)); }
};
const switches = (cfg: Config) => ({ enabled: cfg["ziina_enabled"]?.value !== "false", live: cfg["ziina_live"]?.value === "true" });

/** Whether checkout is offered to this visitor. If the switches cannot be read, checkout stays closed. */
export async function availability(hostname: string): Promise<{ enabled: boolean; test: boolean; unreadable?: true }> {
  const c = ziinaConfig();
  if (!c.token) return paymentMode({ hasToken: false, live: false, hostname });
  // Customers are not signed in, so checkout needs the service key; without it checkout stays closed instead of failing.
  const db = serviceClient();
  if (!db) return { enabled: false, test: true };
  try {
    return paymentMode({ hasToken: true, ...switches(await readConfig(db)), hostname });
  } catch (e) {
    console.error("[payments] could not read payment switches", e);
    // Tells the order page this is a failed read, not a decision to keep payments off.
    return { enabled: false, test: true, unreadable: true };
  }
}

/** Dashboard view of the Ziina connection. Reports only whether secrets exist, never their values. */
export async function paymentSettings(db: Backend, hostname: string, canChange: boolean): Promise<PaymentSettings> {
  const c = ziinaConfig();
  const [cfg, paid] = await Promise.all([readConfig(db), retryRead(() => db.from("payment_orders").select("id").eq("test_mode", true).eq("payment_status", "paid").limit(1))]);
  if (paid.error) { console.error("[payments] could not look up confirmed test payments", paid.error.code, paid.error.message); throw new Error(failureRef("payments", paid.error.code)); }
  const connection = cfg["ziina_connection"]?.value === "ok" ? "ok" : cfg["ziina_connection"]?.value === "failed" ? "failed" : "untested";
  const checks: LiveChecks = {
    token: !!c.token, webhookSecret: !!c.webhookSecret, connection: connection === "ok", webhookRegistered: !!cfg["ziina_webhook_url"],
    webhookVerified: !!cfg["ziina_webhook_verified_at"], testPayment: (paid.data?.length ?? 0) > 0,
  };
  const s = switches(cfg);
  const saved = [cfg["ziina_enabled"]?.updated_at, cfg["ziina_live"]?.updated_at].filter((v): v is string => !!v).sort();
  return {
    checks, missing: missingForLive(checks), ...s, offered: paymentMode({ hasToken: !!c.token, ...s, hostname }).enabled,
    connection, connectionCheckedAt: cfg["ziina_connection"]?.updated_at ?? null, lastSaved: saved[saved.length - 1] ?? null, canChange,
  };
}

/** Saves a dashboard switch. Going live is refused until every requirement is met; nothing here marks a payment paid. */
export async function setPaymentSwitch(db: Backend, userId: string, name: "enabled" | "live", on: boolean): Promise<{ ok: true } | { error: "not_ready" } | { error: "storage"; ref: string }> {
  try {
    if (name === "live" && on && (await paymentSettings(db, "", false)).missing.length) return { error: "not_ready" };
    // Turning real payments on is the one switch the administrator's own sign-in may not write.
    const writer = name === "live" && on ? serviceClient() : db;
    if (!writer) return { error: "storage", ref: "save/nokey" };
    await setConfig(writer, name === "live" ? "ziina_live" : "ziina_enabled", String(on));
  } catch (e) {
    return { error: "storage", ref: e instanceof Error ? e.message : "save/network" };
  }
  const log = await db.from("agency_activity").insert({ actor_id: userId, action: on ? "ON" : "OFF", entity: name === "live" ? "ziina_live_payments" : "ziina_checkout", entity_id: "ziina" });
  if (log.error) console.error("[payments] could not log switch change", log.error);
  return { ok: true };
}

/** Checks the saved token with Ziina and records the result for the go-live checklist. */
export async function testConnection(db: Backend): Promise<(ConnectionResult & { ref?: undefined }) | { ok: false; reason: "storage"; status: null; ref: string }> {
  const { data } = await db.from("payment_orders").select("ziina_payment_intent_id").not("ziina_payment_intent_id", "is", null).order("created_at", { ascending: false }).limit(1).maybeSingle();
  const result = await checkConnection(data?.ziina_payment_intent_id ?? null);
  try {
    await setConfig(db, "ziina_connection", result.ok ? "ok" : "failed");
    // A broken connection can never keep charging real money.
    if (!result.ok) await setConfig(db, "ziina_live", "false");
  } catch (e) {
    return { ok: false, reason: "storage", status: null, ref: e instanceof Error ? e.message : "save/network" };
  }
  return result;
}

/** Called only after a notification's signature has been verified. */
export async function recordWebhookVerified() {
  const db = serviceClient();
  if (!db) return;
  try { await setConfig(db, "ziina_webhook_verified_at", new Date().toISOString()); } catch (e) { console.error("[ziina] could not record verified notification", e); }
}

/** Registers the notification address with Ziina once per mode. A failure never blocks a payment: the return page verifies too. */
async function ensureWebhook(db: Backend, test: boolean) {
  const { webhookSecret } = ziinaConfig();
  if (!webhookSecret) return;
  const url = webhookUrl(test);
  try {
    const { data } = await db.from("payment_config").select("value").eq("key", "ziina_webhook_url").maybeSingle();
    if (data?.value === url) return;
    await registerWebhook(url, webhookSecret);
    await db.from("payment_config").upsert({ key: "ziina_webhook_url", value: url, updated_at: new Date().toISOString() });
  } catch (e) {
    console.error("[ziina] webhook registration failed", e);
  }
}

/** Saves the request with a server-calculated total at request time. Nothing is charged here. */
export async function saveOrder(input: OrderInput, hostname: string): Promise<{ ok: true } | { error: "unavailable" | "failed" }> {
  const mode = await availability(hostname);
  const db = serviceClient();
  if (!mode.enabled || !db) return { error: "unavailable" };
  const t = input.lang === "ar" ? ar : en;
  const message = buildOrderMessage(t, input.services, input.admin, input.plan, {
    siteType: input.siteType, business: input.business, prefLang: input.prefLang, notes: input.notes, domain: input.domain, materialsDate: input.materialsDate, reception: input.reception,
  });
  const { error } = await db.from("payment_orders").insert({
    id: input.id, reference: orderReference(input.id), site_type: input.siteType, services: input.services, admin_option: input.admin, business_name: input.business,
    order_message: message, lang: input.lang, setup_total_aed: calcTotals(input.services, input.admin).setup, amount_fils: orderAmountFils(input.services, input.admin), test_mode: mode.test,
  });
  if (error) { console.error("[payments] could not save order", error); return { error: "failed" }; }
  return { ok: true };
}

/** Dashboard-only end-to-end check: always a Ziina test payment of the smallest amount, on whatever address the administrator uses. Charges nothing. */
export const TEST_PAYMENT_FILS = 200;
export async function startTestPayment(userId: string, origin: string, lang: "ar" | "en"): Promise<{ redirectUrl: string } | { error: "unavailable" | "failed" }> {
  const db = serviceClient();
  if (!ziinaConfig().token || !db) return { error: "unavailable" };
  const id = crypto.randomUUID();
  const label = "HM.websites — Ziina test payment";
  try {
    // While real payments are on, notifications must keep going to the public address.
    if (!switches(await readConfig(db)).live) await ensureWebhook(db, true);
    const saved = await db.from("payment_orders").insert({
      id, reference: orderReference(id), site_type: "test", services: [], admin_option: null, business_name: label, order_message: label,
      lang, setup_total_aed: TEST_PAYMENT_FILS / 100, amount_fils: TEST_PAYMENT_FILS, test_mode: true,
    });
    if (saved.error) throw saved.error;
    const intent = await createIntent({ amountFils: TEST_PAYMENT_FILS, message: `HM.websites TEST ${orderReference(id)}`, returnUrl: `${origin}/payment/${id}`, test: true });
    if (!intent.redirect_url || intent.amount !== TEST_PAYMENT_FILS) throw new Error("Unexpected Ziina response");
    const { error } = await db.from("payment_orders").update({ ziina_payment_intent_id: intent.id, ziina_status: intent.status, ziina_redirect_url: intent.redirect_url, status_updated_at: new Date().toISOString() }).eq("id", id);
    if (error) throw error;
    const log = await db.from("agency_activity").insert({ actor_id: userId, action: "START", entity: "ziina_test_payment", entity_id: id });
    if (log.error) console.error("[payments] could not log test payment", log.error);
    return { redirectUrl: intent.redirect_url };
  } catch (e) {
    console.error("[payments] could not start test payment", e instanceof Error ? e.message : "unknown");
    await db.from("payment_orders").delete().eq("id", id).is("ziina_payment_intent_id", null);
    return { error: "failed" };
  }
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Opens Ziina's checkout for a saved order. Reuses an open payment instead of creating a second one. */
export async function beginPayment(orderId: string, origin: string, hostname: string): Promise<{ redirectUrl: string } | { error: "unavailable" | "not_found" | "paid" | "failed" }> {
  const mode = await availability(hostname);
  if (!mode.enabled) return { error: "unavailable" };
  const db = serviceClient();
  if (!db) return { error: "unavailable" };
  if (!UUID.test(orderId)) return { error: "not_found" };
  const { data: found } = await db.from("payment_orders").select("*").eq("id", orderId).maybeSingle();
  if (!found) return { error: "not_found" };
  try {
    const order = await syncOrder(db, found);
    if (order.payment_status === "paid") return { error: "paid" };
    if (order.payment_status === "pending" && order.ziina_payment_intent_id && order.ziina_redirect_url) return { redirectUrl: order.ziina_redirect_url };

    await ensureWebhook(db, mode.test);
    const intent = await createIntent({ amountFils: order.amount_fils, message: `HM.websites ${order.reference}`, returnUrl: `${origin}/payment/${order.id}`, test: mode.test });
    if (!intent.redirect_url || intent.amount !== order.amount_fils) throw new Error("Unexpected Ziina response");
    // Only replace the payment we just looked at; if another tab got there first, use theirs.
    const update = db.from("payment_orders").update({
      ziina_payment_intent_id: intent.id, ziina_status: intent.status, ziina_redirect_url: intent.redirect_url, payment_status: "pending", test_mode: mode.test, last_error: null, status_updated_at: new Date().toISOString(),
    }).eq("id", order.id).neq("payment_status", "paid");
    const { data: saved, error } = await (order.ziina_payment_intent_id ? update.eq("ziina_payment_intent_id", order.ziina_payment_intent_id) : update.is("ziina_payment_intent_id", null)).select("id").maybeSingle();
    if (error) throw error;
    if (saved) return { redirectUrl: intent.redirect_url };
    const { data: current } = await db.from("payment_orders").select("payment_status, ziina_redirect_url").eq("id", order.id).maybeSingle();
    if (current?.payment_status === "paid") return { error: "paid" };
    return current?.ziina_redirect_url ? { redirectUrl: current.ziina_redirect_url } : { error: "failed" };
  } catch (e) {
    console.error("[payments] could not start Ziina payment", e);
    return { error: "failed" };
  }
}

/** Asks Ziina for the real status and records it. Paid is written once and never overwritten. */
async function syncOrder(db: Backend, order: Order): Promise<Order> {
  if (order.payment_status === "paid" || !order.ziina_payment_intent_id) return order;
  const intent = await getIntent(order.ziina_payment_intent_id);
  const next = nextPaymentStatus(order, intent);
  const now = new Date().toISOString();
  if ("skip" in next) {
    if (next.skip === "amount_mismatch") {
      console.error(`[payments] amount mismatch on ${order.reference}: Ziina ${intent.amount} ${intent.currency_code}, expected ${order.amount_fils} AED`);
      await db.from("payment_orders").update({ last_error: "Amount mismatch with Ziina", ziina_status: intent.status, status_updated_at: now }).eq("id", order.id).neq("payment_status", "paid");
    }
    return order;
  }
  const { data } = await db.from("payment_orders").update({
    payment_status: next.status, ziina_status: intent.status, status_updated_at: now,
    last_error: next.status === "failed" ? (intent.latest_error?.message ?? "Payment failed").slice(0, 300) : null,
    ...(next.status === "paid" ? { paid_at: now } : {}),
  }).eq("id", order.id).neq("payment_status", "paid").select("*").maybeSingle();
  if (data) return data;
  // Someone else (webhook or another tab) confirmed it first: read what was recorded.
  const { data: fresh } = await db.from("payment_orders").select("*").eq("id", order.id).maybeSingle();
  return fresh ?? order;
}

/** Webhook path: the notification only tells us which payment to re-check with Ziina. The dashboard passes the administrator's own client. */
export async function syncByIntentId(intentId: string, client?: Backend) {
  const db = client ?? serviceClient();
  if (!db) throw new Error("Payment records unavailable on this host");
  const { data: order } = await db.from("payment_orders").select("*").eq("ziina_payment_intent_id", intentId).maybeSingle();
  if (!order) return false;
  await syncOrder(db, order);
  return true;
}

export async function paymentView(orderId: string, hostname: string): Promise<PaymentView | null> {
  if (!UUID.test(orderId)) return null;
  const db = serviceClient();
  // Not "order not found": this host simply cannot read payment records.
  if (!db) throw new Error("Payment records unavailable on this host");
  const { data: found } = await db.from("payment_orders").select("*").eq("id", orderId).maybeSingle();
  if (!found) return null;
  let order = found;
  try { order = await syncOrder(db, found); } catch (e) { console.error("[payments] status check failed", e); }
  const lang = order.lang === "en" ? "en" : "ar";
  const p = (lang === "ar" ? ar : en).pay;
  const status = order.payment_status as PaymentStatus;
  const amountAed = order.amount_fils / 100;
  // Only built from what Ziina confirmed; never claims a payment that is not recorded as paid.
  const lines = status === "paid" ? [
    `*${p.msgPaid}*`, `${p.reference}: ${order.reference}`, `${p.business}: ${order.business_name}`, `${p.amount}: AED ${amountAed}`,
    `${p.txn}: ${order.ziina_payment_intent_id ?? "-"}`, `${p.paidAt}: ${order.paid_at ?? "-"}`, ...(order.test_mode ? [`⚠ ${p.msgTest}`] : []),
  ] : [];
  const config=await readAgencyConfig();
  return {
    whatsappNumber:config.settings.whatsapp??"971554448845",
    reference: order.reference, status, amountAed, test: order.test_mode, lang,
    paidAt: order.paid_at, transactionRef: order.ziina_payment_intent_id,
    canPay: status !== "paid" && (await availability(hostname)).enabled, whatsappText: canSubmitPaidOrder(status) && order.package_id ? confirmedPackageMessage(lang === "ar" ? ar : en, order.order_message, lines.join("\n")) : lines.join("\n"),
  };
}
