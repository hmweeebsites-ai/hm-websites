import { supabaseAdmin } from "@/integrations/supabase/client.server";
import type { Database } from "@/integrations/supabase/types";
import { readAgencyConfig } from "./agency-public.server";
import { ar, en } from "./translations";
import { calcTotals } from "./pricing";
import { buildOrderMessage, confirmedPackageMessage } from "./order-message";
import { canSubmitPaidOrder, nextPaymentStatus, orderAmountFils, orderReference, paymentMode, type OrderInput, type PaymentStatus, type PaymentView } from "./payment-rules";
import { createIntent, getIntent, registerWebhook, ziinaConfig } from "./ziina.server";

type Order = Database["public"]["Tables"]["payment_orders"]["Row"];

/** Stable addresses Ziina can always reach, whatever the site is renamed to. */
const PROJECT = "project--d4e2d020-5f3b-4a36-bf1f-a8aebe22d185";
const webhookUrl = (test: boolean) => `https://${PROJECT}${test ? "-dev" : ""}.lovable.app/api/public/ziina/webhook`;

export function availability(hostname: string) {
  const c = ziinaConfig();
  return paymentMode({ hasToken: !!c.token, live: c.live, hostname });
}

/** Registers the notification address with Ziina once per mode. A failure never blocks a payment: the return page verifies too. */
async function ensureWebhook(test: boolean) {
  const { webhookSecret } = ziinaConfig();
  if (!webhookSecret) return;
  const url = webhookUrl(test);
  try {
    const { data } = await supabaseAdmin.from("payment_config").select("value").eq("key", "ziina_webhook_url").maybeSingle();
    if (data?.value === url) return;
    await registerWebhook(url, webhookSecret);
    await supabaseAdmin.from("payment_config").upsert({ key: "ziina_webhook_url", value: url, updated_at: new Date().toISOString() });
  } catch (e) {
    console.error("[ziina] webhook registration failed", e);
  }
}

/** Saves the request with a server-calculated total at request time. Nothing is charged here. */
export async function saveOrder(input: OrderInput, hostname: string): Promise<{ ok: true } | { error: "unavailable" | "failed" }> {
  const mode = availability(hostname);
  if (!mode.enabled) return { error: "unavailable" };
  const t = input.lang === "ar" ? ar : en;
  const message = buildOrderMessage(t, input.services, input.admin, input.plan, {
    siteType: input.siteType, business: input.business, prefLang: input.prefLang, notes: input.notes, domain: input.domain, materialsDate: input.materialsDate, reception: input.reception,
  });
  const { error } = await supabaseAdmin.from("payment_orders").insert({
    id: input.id, reference: orderReference(input.id), site_type: input.siteType, services: input.services, admin_option: input.admin, business_name: input.business,
    order_message: message, lang: input.lang, setup_total_aed: calcTotals(input.services, input.admin).setup, amount_fils: orderAmountFils(input.services, input.admin), test_mode: mode.test,
  });
  if (error) { console.error("[payments] could not save order", error); return { error: "failed" }; }
  return { ok: true };
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Opens Ziina's checkout for a saved order. Reuses an open payment instead of creating a second one. */
export async function beginPayment(orderId: string, origin: string, hostname: string): Promise<{ redirectUrl: string } | { error: "unavailable" | "not_found" | "paid" | "failed" }> {
  const mode = availability(hostname);
  if (!mode.enabled) return { error: "unavailable" };
  if (!UUID.test(orderId)) return { error: "not_found" };
  const { data: found } = await supabaseAdmin.from("payment_orders").select("*").eq("id", orderId).maybeSingle();
  if (!found) return { error: "not_found" };
  try {
    const order = await syncOrder(found);
    if (order.payment_status === "paid") return { error: "paid" };
    if (order.payment_status === "pending" && order.ziina_payment_intent_id && order.ziina_redirect_url) return { redirectUrl: order.ziina_redirect_url };

    await ensureWebhook(mode.test);
    const intent = await createIntent({ amountFils: order.amount_fils, message: `HM.websites ${order.reference}`, returnUrl: `${origin}/payment/${order.id}`, test: mode.test });
    if (!intent.redirect_url || intent.amount !== order.amount_fils) throw new Error("Unexpected Ziina response");
    // Only replace the payment we just looked at; if another tab got there first, use theirs.
    const update = supabaseAdmin.from("payment_orders").update({
      ziina_payment_intent_id: intent.id, ziina_status: intent.status, ziina_redirect_url: intent.redirect_url, payment_status: "pending", test_mode: mode.test, last_error: null, status_updated_at: new Date().toISOString(),
    }).eq("id", order.id).neq("payment_status", "paid");
    const { data: saved, error } = await (order.ziina_payment_intent_id ? update.eq("ziina_payment_intent_id", order.ziina_payment_intent_id) : update.is("ziina_payment_intent_id", null)).select("id").maybeSingle();
    if (error) throw error;
    if (saved) return { redirectUrl: intent.redirect_url };
    const { data: current } = await supabaseAdmin.from("payment_orders").select("payment_status, ziina_redirect_url").eq("id", order.id).maybeSingle();
    if (current?.payment_status === "paid") return { error: "paid" };
    return current?.ziina_redirect_url ? { redirectUrl: current.ziina_redirect_url } : { error: "failed" };
  } catch (e) {
    console.error("[payments] could not start Ziina payment", e);
    return { error: "failed" };
  }
}

/** Asks Ziina for the real status and records it. Paid is written once and never overwritten. */
async function syncOrder(order: Order): Promise<Order> {
  if (order.payment_status === "paid" || !order.ziina_payment_intent_id) return order;
  const intent = await getIntent(order.ziina_payment_intent_id);
  const next = nextPaymentStatus(order, intent);
  const now = new Date().toISOString();
  if ("skip" in next) {
    if (next.skip === "amount_mismatch") {
      console.error(`[payments] amount mismatch on ${order.reference}: Ziina ${intent.amount} ${intent.currency_code}, expected ${order.amount_fils} AED`);
      await supabaseAdmin.from("payment_orders").update({ last_error: "Amount mismatch with Ziina", ziina_status: intent.status, status_updated_at: now }).eq("id", order.id).neq("payment_status", "paid");
    }
    return order;
  }
  const { data } = await supabaseAdmin.from("payment_orders").update({
    payment_status: next.status, ziina_status: intent.status, status_updated_at: now,
    last_error: next.status === "failed" ? (intent.latest_error?.message ?? "Payment failed").slice(0, 300) : null,
    ...(next.status === "paid" ? { paid_at: now } : {}),
  }).eq("id", order.id).neq("payment_status", "paid").select("*").maybeSingle();
  if (data) return data;
  // Someone else (webhook or another tab) confirmed it first: read what was recorded.
  const { data: fresh } = await supabaseAdmin.from("payment_orders").select("*").eq("id", order.id).maybeSingle();
  return fresh ?? order;
}

/** Webhook path: the notification only tells us which payment to re-check with Ziina. */
export async function syncByIntentId(intentId: string) {
  const { data: order } = await supabaseAdmin.from("payment_orders").select("*").eq("ziina_payment_intent_id", intentId).maybeSingle();
  if (!order) return false;
  await syncOrder(order);
  return true;
}

export async function paymentView(orderId: string, hostname: string): Promise<PaymentView | null> {
  if (!UUID.test(orderId)) return null;
  const { data: found } = await supabaseAdmin.from("payment_orders").select("*").eq("id", orderId).maybeSingle();
  if (!found) return null;
  let order = found;
  try { order = await syncOrder(found); } catch (e) { console.error("[payments] status check failed", e); }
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
    canPay: status !== "paid" && availability(hostname).enabled, whatsappText: canSubmitPaidOrder(status) && order.package_id ? confirmedPackageMessage(lang === "ar" ? ar : en, order.order_message, lines.join("\n")) : lines.join("\n"),
  };
}
