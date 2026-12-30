import { describe, expect, it, afterEach, vi } from "vitest";
import { createHmac } from "crypto";
import { canSubmitPaidOrder, liveRequirements, mapZiinaStatus, missingForLive, nextPaymentStatus, orderAmountFils, orderInputSchema, paymentMode, retryRead, failureRef } from "@/lib/payment-rules";
import { verifySignature } from "@/lib/ziina.server";

const order = { payment_status: "pending", amount_fils: 13000, ziina_payment_intent_id: "pi_1" };
const intent = { id: "pi_1", amount: 13000, currency_code: "AED", status: "completed" };

describe("Ziina payment rules", () => {
  it("charges the first payment from the approved price list, in fils", () => {
    expect(orderAmountFils([], null)).toBe(13000);
    expect(orderAmountFils(["ziina", "domain"], "advanced")).toBe(23000);
  });
  it("marks paid only when Ziina reports completed", () => {
    expect(mapZiinaStatus("completed")).toBe("paid");
    for (const s of ["requires_payment_instrument", "requires_user_action", "pending", "anything-else"]) expect(mapZiinaStatus(s)).toBe("pending");
    expect(mapZiinaStatus("failed")).toBe("failed");
    expect(mapZiinaStatus("canceled")).toBe("cancelled");
  });
  it("confirms a matching completed payment", () => expect(nextPaymentStatus(order, intent)).toEqual({ status: "paid" }));
  it("never processes a paid order twice or downgrades it", () => {
    expect(nextPaymentStatus({ ...order, payment_status: "paid" }, intent)).toEqual({ skip: "already_paid" });
    expect(nextPaymentStatus({ ...order, payment_status: "paid" }, { ...intent, status: "failed" })).toEqual({ skip: "already_paid" });
  });
  it("does not mark paid when the amount, currency or payment does not match", () => {
    expect(nextPaymentStatus(order, { ...intent, amount: 200 })).toEqual({ skip: "amount_mismatch" });
    expect(nextPaymentStatus(order, { ...intent, currency_code: "USD" })).toEqual({ skip: "amount_mismatch" });
    expect(nextPaymentStatus(order, { ...intent, id: "pi_other" })).toEqual({ skip: "wrong_intent" });
  });
  it("records failed and cancelled payments, and keeps unfinished ones pending", () => {
    expect(nextPaymentStatus(order, { ...intent, status: "failed" })).toEqual({ status: "failed" });
    expect(nextPaymentStatus(order, { ...intent, status: "canceled" })).toEqual({ status: "cancelled" });
    expect(nextPaymentStatus(order, { ...intent, status: "requires_payment_instrument" })).toEqual({ status: "pending" });
  });
});

describe("payment activation", () => {
  const live = "hm-websites.lovable.app", preview = "id-preview--d4e2d020-5f3b-4a36-bf1f-a8aebe22d185.lovable.app";
  it("is off everywhere without real credentials", () => {
    expect(paymentMode({ hasToken: false, live: true, hostname: live }).enabled).toBe(false);
    expect(paymentMode({ hasToken: false, live: false, hostname: preview }).enabled).toBe(false);
  });
  it("with credentials but not switched live: test payments on preview only", () => {
    expect(paymentMode({ hasToken: true, live: false, hostname: live })).toEqual({ enabled: false, test: true });
    expect(paymentMode({ hasToken: true, live: false, hostname: preview })).toEqual({ enabled: true, test: true });
  });
  it("takes real payments only once switched live", () => expect(paymentMode({ hasToken: true, live: true, hostname: live })).toEqual({ enabled: true, test: false }));
});

describe("Ziina webhook signature", () => {
  const body = '{"event":"payment_intent.status.updated","data":{"id":"pi_1"}}', secret = "s3cret";
  const sig = createHmac("sha256", secret).update(body).digest("hex");
  it("accepts the correct signature", () => expect(verifySignature(body, sig, secret)).toBe(true));
  it("rejects a missing, wrong or tampered signature", () => {
    expect(verifySignature(body, null, secret)).toBe(false);
    expect(verifySignature(body, sig.replace(/.$/, sig.endsWith("0") ? "1" : "0"), secret)).toBe(false);
    expect(verifySignature(body + " ", sig, secret)).toBe(false);
    expect(verifySignature(body, sig, "other")).toBe(false);
  });
});

describe("online order input", () => {
  const ok = { id: "3fa85f64-5717-4562-b3fc-2c963f66afa6", plan: "after", lang: "en", services: ["orders"], admin: null, siteType: "menu", business: "Bakery", prefLang: "en", notes: "", domain: "", materialsDate: "2027-01-10", reception: { method: "whatsapp", whatsapp: "+971501234567", instagram: "", adminEmail: "" } };
  it("accepts a valid order and ignores any price sent by the browser", () => {
    const parsed = orderInputSchema.parse({ ...ok, amount: 1 });
    expect(parsed).not.toHaveProperty("amount");
  });
  it("rejects unknown services and missing reception details", () => {
    expect(orderInputSchema.safeParse({ ...ok, services: ["free-stuff"] }).success).toBe(false);
    expect(orderInputSchema.safeParse({ ...ok, reception: { ...ok.reception, whatsapp: "" } }).success).toBe(false);
  });
  it("cannot be saved as an at-request online payment plan", () => expect(orderInputSchema.safeParse({ ...ok, plan: "online" }).success).toBe(false));
});

describe("payment before final order submission", () => {
 it("enables submission only for confirmed payment", () => expect(canSubmitPaidOrder("paid")).toBe(true));
 it.each(["pending", "failed", "cancelled"] as const)("blocks submission for %s payment", status => expect(canSubmitPaidOrder(status)).toBe(false));
});

describe("dashboard payment switches", () => {
  const live = "hm-websites.lovable.app", preview = "id-preview--d4e2d020-5f3b-4a36-bf1f-a8aebe22d185.lovable.app";
  const ready = { token: true, webhookSecret: true, connection: true, webhookRegistered: true, webhookVerified: true, testPayment: true };
  it("turning Ziina off closes checkout everywhere, even when live", () => {
    expect(paymentMode({ hasToken: true, enabled: false, live: true, hostname: live }).enabled).toBe(false);
    expect(paymentMode({ hasToken: true, enabled: false, live: false, hostname: preview }).enabled).toBe(false);
  });
  it("turning Ziina on never makes payments live by itself", () => expect(paymentMode({ hasToken: true, enabled: true, live: false, hostname: live })).toEqual({ enabled: false, test: true }));
  it("live payments need credentials, webhook verification and a confirmed test payment", () => {
    expect(missingForLive(ready)).toEqual([]);
    for (const k of liveRequirements) expect(missingForLive({ ...ready, [k]: false })).toEqual([k]);
  });
});

describe("Ziina connection check", () => {
  const answer = async (status: number | Error) => {
    vi.stubEnv("ZIINA_API_TOKEN", "test-token");
    vi.stubGlobal("fetch", vi.fn(async () => { if (status instanceof Error) throw status; return new Response("{}", { status }); }));
    vi.spyOn(console, "error").mockImplementation(() => {});
    const { checkConnection } = await import("@/lib/ziina.server");
    return checkConnection(null);
  };
  afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });
  it("reports a token Ziina rejects as not connected, with the code", async () => {
    expect(await answer(401)).toEqual({ ok: false, reason: "rejected", status: 401 });
    expect(await answer(403)).toEqual({ ok: false, reason: "rejected", status: 403 });
  });
  it("accepts an authenticated answer, even for an unknown payment id", async () => {
    expect((await answer(200)).ok).toBe(true);
    expect((await answer(400)).ok).toBe(true);
  });
  it("names Ziina outages, timeouts and network failures separately", async () => {
    expect((await answer(503)).reason).toBe("ziina_error");
    expect((await answer(Object.assign(new Error("t"), { name: "TimeoutError" }))).reason).toBe("timeout");
    expect((await answer(new TypeError("fetch failed"))).reason).toBe("unreachable");
  });
  it("never calls Ziina without a saved token", async () => {
    vi.stubEnv("ZIINA_API_TOKEN", "");
    const fetchMock = vi.fn(); vi.stubGlobal("fetch", fetchMock);
    const { checkConnection } = await import("@/lib/ziina.server");
    expect(await checkConnection(null)).toEqual({ ok: false, reason: "token_missing", status: null });
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe("payment settings reads", () => {
  it("retries a brief backend failure instead of reporting it", async () => {
    const answers = [{ error: { code: "" }, data: null }, { error: null, data: ["row"] }];
    const run = vi.fn(async () => answers.shift()!);
    expect(await retryRead(run, [0, 0])).toEqual({ error: null, data: ["row"] });
    expect(run).toHaveBeenCalledTimes(2);
  });
  it("reports a failure that persists, after trying again", async () => {
    const run = vi.fn(async () => ({ error: { code: "42501" }, data: null }));
    expect((await retryRead(run, [0, 0])).error).toEqual({ code: "42501" });
    expect(run).toHaveBeenCalledTimes(3);
  });
  it("does not repeat a request that worked", async () => {
    const run = vi.fn(async () => ({ error: null }));
    await retryRead(run, [0, 0]);
    expect(run).toHaveBeenCalledTimes(1);
  });
  it("names the failed step without leaking any detail", () => {
    expect(failureRef("config", "42501")).toBe("config/42501");
    expect(failureRef("save", "")).toBe("save/network");
    expect(failureRef("payments", "secret token sk_live_123")).toBe("payments/network");
  });
});

describe("host without the service role key", () => {
  afterEach(() => vi.unstubAllEnvs());
  const bare = () => { vi.stubEnv("SUPABASE_URL", "https://backend.invalid"); vi.stubEnv("SUPABASE_PUBLISHABLE_KEY", "sb_publishable_x"); vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", ""); vi.stubEnv("ZIINA_API_TOKEN", "t"); };
  it("keeps checkout closed instead of throwing when there is no key and no server password", async () => {
    bare(); vi.stubEnv("SERVER_ACCESS_SECRET", "");
    const { serviceClient } = await import("@/lib/backend.server");
    const { availability, beginPayment } = await import("@/lib/payments.server");
    expect(serviceClient()).toBeNull();
    expect(await availability("hm-websites.lovable.app")).toEqual({ enabled: false, test: true });
    expect(await beginPayment("0d98d127-0000-4000-8000-000000000000", "https://x", "x")).toEqual({ error: "unavailable" });
  });
  it("ignores a server password that is too short to be safe, and accepts a long one", async () => {
    bare(); vi.stubEnv("SERVER_ACCESS_SECRET", "short-password");
    const { serviceClient } = await import("@/lib/backend.server");
    expect(serviceClient()).toBeNull();
    vi.stubEnv("SERVER_ACCESS_SECRET", "x".repeat(32));
    expect(serviceClient()).not.toBeNull();
  });
});
