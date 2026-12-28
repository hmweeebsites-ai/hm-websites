import { z } from "zod";
import { isReceptionValid, receptionMethods } from "./order-delivery";
import { ADMIN_OPTIONS, SERVICES, calcTotals, type AdminId, type ServiceId } from "./pricing";

/** Short order reference shown to the customer and the owner, derived from the order id. */
export const orderReference = (id: string) => `HM-${id.replace(/-/g, "").slice(0, 8).toUpperCase()}`;

/** Client-safe payment rules. Nothing here talks to Ziina or the database. */
export type PaymentStatus = "pending" | "paid" | "failed" | "cancelled";

/** Final order handoff is available only after server-confirmed payment. */
export const canSubmitPaidOrder = (status: PaymentStatus) => status === "paid";

/** Ziina takes amounts in fils (AED 130 -> 13000). */
export const amountFils = (aed: number) => Math.round(aed * 100);

/** The online amount is always recomputed from the approved price list, never taken from the browser. */
export const orderAmountFils = (services: ServiceId[], admin: AdminId | null) => amountFils(calcTotals(services, admin).firstPayment);

/** Only Ziina's "completed" means paid. Anything unknown stays pending. */
export function mapZiinaStatus(status: string): PaymentStatus {
  if (status === "completed") return "paid";
  if (status === "failed") return "failed";
  if (status === "canceled" || status === "cancelled") return "cancelled";
  return "pending";
}

export type OrderPaymentState = { payment_status: string; amount_fils: number; ziina_payment_intent_id: string | null };
export type ZiinaIntentState = { id: string; amount: number; currency_code: string; status: string };

/** Decides what a Ziina status means for an order. A paid order never changes again (no duplicate processing). */
export function nextPaymentStatus(order: OrderPaymentState, intent: ZiinaIntentState): { status: PaymentStatus } | { skip: "already_paid" | "wrong_intent" | "amount_mismatch" } {
  if (order.payment_status === "paid") return { skip: "already_paid" };
  if (!order.ziina_payment_intent_id || order.ziina_payment_intent_id !== intent.id) return { skip: "wrong_intent" };
  const status = mapZiinaStatus(intent.status);
  if (status === "paid" && (intent.amount !== order.amount_fils || intent.currency_code !== "AED")) return { skip: "amount_mismatch" };
  return { status };
}

/** Lovable preview hosts and local development; everything else is the public site. */
export function isPreviewHost(hostname: string) {
  const h = hostname.toLowerCase();
  if (h === "localhost" || h === "127.0.0.1") return true;
  if (/\.lovableproject(-dev)?\.com$/.test(h)) return true;
  if (!/\.(lovable\.app|gpt-eng\.com|gptengineer\.run)$/.test(h)) return false;
  const first = h.split(".")[0] ?? "";
  return /^(?:id-preview|preview)(?:-[a-z0-9]+)?--.+$/.test(first) || /^project--[0-9a-f-]{36}-dev$/.test(first) || /^live--[0-9a-f-]{36}(?:-thr[_-][a-z0-9]+)?$/.test(first);
}

/**
 * No key: payments are off. Key without the live switch: test payments, offered on preview only,
 * so the public site never shows a test checkout. Live switch on: real payments everywhere.
 */
export function paymentMode(o: { hasToken: boolean; live: boolean; hostname: string; enabled?: boolean }) {
  if (!o.hasToken) return { enabled: false, test: true };
  // The dashboard off switch pauses checkout without touching the saved connection.
  if (o.enabled === false) return { enabled: false, test: !o.live };
  if (o.live) return { enabled: true, test: false };
  return { enabled: isPreviewHost(o.hostname), test: true };
}

/** Everything that must be true before real money can be charged. The dashboard switch cannot skip any of them. */
export const liveRequirements = ["token", "webhookSecret", "connection", "webhookRegistered", "webhookVerified", "testPayment"] as const;
export type LiveRequirement = (typeof liveRequirements)[number];
export type LiveChecks = Record<LiveRequirement, boolean>;
export const missingForLive = (checks: LiveChecks) => liveRequirements.filter((k) => !checks[k]);
export type PaymentSettings = {
  checks: LiveChecks; missing: LiveRequirement[]; enabled: boolean; live: boolean; offered: boolean;
  connection: "ok" | "failed" | "untested"; connectionCheckedAt: string | null; lastSaved: string | null; canChange: boolean;
};

const serviceIds = SERVICES.map((s) => s.id) as [ServiceId, ...ServiceId[]];
const adminIds = ADMIN_OPTIONS.map((a) => a.id) as [AdminId, ...AdminId[]];
export const orderInputSchema = z.object({
  id: z.string().uuid(),
  lang: z.enum(["ar", "en"]),
  plan: z.enum(["deposit", "after"]),
  services: z.array(z.enum(serviceIds)).max(serviceIds.length).refine((a) => new Set(a).size === a.length),
  admin: z.enum(adminIds).nullable(),
  siteType: z.enum(["menu", "ordering"]),
  business: z.string().trim().min(1).max(120),
  prefLang: z.enum(["ar", "en"]),
  notes: z.string().max(1000),
  domain: z.string().max(120),
  materialsDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  reception: z.object({ method: z.enum(receptionMethods), whatsapp: z.string().max(254), instagram: z.string().max(254), adminEmail: z.string().max(254) }).refine(isReceptionValid),
});
export type OrderInput = z.infer<typeof orderInputSchema>;

export type PaymentView = {
  reference: string; status: PaymentStatus; amountAed: number; test: boolean; lang: "ar" | "en";
  paidAt: string | null; transactionRef: string | null; canPay: boolean; whatsappText: string; whatsappNumber?: string;
};

/** Runs a backend request again when it fails, so one brief hiccup never surfaces as a settings error. */
export async function retryRead<T extends { error: unknown }>(run: () => PromiseLike<T>, waits: number[] = [250, 700]): Promise<T> {
  let r = await run();
  for (const ms of waits) {
    if (!r.error) break;
    await new Promise((done) => setTimeout(done, ms));
    r = await run();
  }
  return r;
}
/** Short, secret-free reference for a failed settings request: which step failed and the database's own code. */
export const failureRef = (step: "config" | "payments" | "save" | "access", code: string | null | undefined) => `${step}/${/^[A-Za-z0-9]{1,10}$/.test(code ?? "") ? code : "network"}`;
