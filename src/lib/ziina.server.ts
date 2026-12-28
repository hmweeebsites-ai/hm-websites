import { createHmac, timingSafeEqual } from "crypto";
import { z } from "zod";

/** Server-only Ziina client (https://docs.ziina.com). The access token never leaves the server. */
const API = "https://api-v2.ziina.com/api";

export function ziinaConfig() {
  return {
    token: process.env["ZIINA_API_TOKEN"] || null,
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

export type ConnectionResult = { ok: boolean; reason: "ok" | "token_missing" | "rejected" | "ziina_error" | "timeout" | "unreachable"; status: number | null };

/** Asks Ziina whether it accepts the saved access token. Creates nothing and charges nothing. Logs status codes only, never the token. */
export async function checkConnection(intentId: string | null): Promise<ConnectionResult> {
  const { token } = ziinaConfig();
  if (!token) return { ok: false, reason: "token_missing", status: null };
  try {
    const res = await fetch(`${API}/payment_intent/${encodeURIComponent(intentId ?? "00000000-0000-4000-8000-000000000000")}`, { headers: { Authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(12000) });
    // Ziina answers 401 for a rejected token; an unknown payment id with a valid token is a 4xx that is not 401/403.
    if (res.status === 401 || res.status === 403) { console.error(`[ziina] connection check: token rejected (${res.status})`); return { ok: false, reason: "rejected", status: res.status }; }
    if (res.status >= 500) { console.error(`[ziina] connection check: Ziina error (${res.status})`); return { ok: false, reason: "ziina_error", status: res.status }; }
    return { ok: true, reason: "ok", status: res.status };
  } catch (e) {
    const timeout = e instanceof Error && (e.name === "TimeoutError" || e.name === "AbortError");
    console.error(`[ziina] connection check failed: ${timeout ? "timeout" : e instanceof Error ? e.name : "unknown"}`);
    return { ok: false, reason: timeout ? "timeout" : "unreachable", status: null };
  }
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
