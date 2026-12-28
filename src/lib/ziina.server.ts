import { createHmac, timingSafeEqual } from "crypto";
import { z } from "zod";

/** Server-only Ziina client (https://docs.ziina.com). The access token never leaves the server. */
const API = "https://api-v2.ziina.com/api";

export function ziinaConfig() {
  return {
    token: process.env["ZIINA_API_TOKEN"] || null,
    /** Real money only when this is exactly "true"; otherwise every payment is a Ziina test payment. */
    live: process.env["ZIINA_LIVE_MODE"] === "true",
    webhookSecret: process.env["ZIINA_WEBHOOK_SECRET"] || null,
  };
}

const intentSchema = z.object({
  id: z.string().min(1),
  amount: z.number(),
  currency_code: z.string(),
  status: z.string(),
  redirect_url: z.string().url().optional(),
  latest_error: z.object({ message: z.string().optional() }).passthrough().nullish(),
});
export type ZiinaIntent = z.infer<typeof intentSchema>;

async function call(path: string, init: { method: "GET" | "POST"; body?: unknown }) {
  const { token } = ziinaConfig();
  if (!token) throw new Error("Ziina is not configured");
  const res = await fetch(`${API}${path}`, {
    method: init.method,
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    ...(init.body === undefined ? {} : { body: JSON.stringify(init.body) }),
  });
  const text = await res.text();
  if (!res.ok) {
    console.error(`[ziina] ${init.method} ${path} -> ${res.status} ${text.slice(0, 500)}`);
    throw new Error(`Ziina request failed (${res.status})`);
  }
  return JSON.parse(text) as unknown;
}

export async function createIntent(o: { amountFils: number; message: string; returnUrl: string; test: boolean }): Promise<ZiinaIntent> {
  return intentSchema.parse(await call("/payment_intent", {
    method: "POST",
    body: { amount: o.amountFils, currency_code: "AED", message: o.message, success_url: o.returnUrl, cancel_url: o.returnUrl, failure_url: o.returnUrl, test: o.test, allow_tips: false },
  }));
}

export async function getIntent(id: string): Promise<ZiinaIntent> {
  return intentSchema.parse(await call(`/payment_intent/${encodeURIComponent(id)}`, { method: "GET" }));
}

/** Tells Ziina where to send payment notifications, signed with our secret. */
export async function registerWebhook(url: string, secret: string) {
  const r = z.object({ success: z.boolean(), error: z.string().nullish() }).parse(await call("/webhook", { method: "POST", body: { url, secret } }));
  if (!r.success) throw new Error(`Ziina webhook registration failed: ${r.error ?? "unknown"}`);
}

/** X-Hmac-Signature = hex HMAC-SHA256 of the raw request body. */
export function verifySignature(rawBody: string, signature: string | null, secret: string) {
  if (!signature || !secret) return false;
  const expected = Buffer.from(createHmac("sha256", secret).update(rawBody).digest("hex"));
  const given = Buffer.from(signature.trim().toLowerCase());
  return given.length === expected.length && timingSafeEqual(given, expected);
}
