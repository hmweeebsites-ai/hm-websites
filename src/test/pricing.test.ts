import { describe, expect, it } from "vitest";
import { calcTotals, SERVICES, ADMIN_OPTIONS, SUBSCRIPTION, omanOfferPrice } from "@/lib/pricing";
import { buildOrderMessage } from "@/lib/order-message";
import { en, ar } from "@/lib/translations";

const form = { siteType: "menu" as const, business: "Bakery", prefLang: "en" as const, notes: "", domain: "", materialsDate: "2026-12-01" };

describe("approved pricing", () => {
  it("base website alone is AED 100", () => expect(calcTotals([], null).setup).toBe(100));
  it("add-on prices", () => {
    expect(Object.fromEntries(SERVICES.map((s) => [s.id, s.price]))).toEqual({ ziina: 40, domain: 20, orders: 30, stats: 15, inventory: 20 });
    expect(Object.fromEntries(ADMIN_OPTIONS.map((a) => [a.id, a.price]))).toEqual({ products: 20, advanced: 40 });
  });
  it("subscription is AED 30 every 2 months, AED 180 a year", () => expect(SUBSCRIPTION).toEqual({ price: 30, months: 2, annual: 180 }));
  it("product management is AED 20", () => expect(calcTotals([], "products").setup).toBe(120));
  it("first payment = setup + first subscription; domain cost stays pending", () => {
    const r = calcTotals(["ziina", "domain"], "advanced");
    expect(r.setup).toBe(200);
    expect(r.firstPayment).toBe(230);
    expect(r.domainPending).toBe(true);
  });
});

describe("payment arrangement in WhatsApp message", () => {
  it("includes deposit choice and never claims payment", () => {
    const m = buildOrderMessage(en, [], null, "deposit", form);
    expect(m).toContain("Pay an optional deposit");
    expect(m).not.toMatch(/\bpaid\b/i);
  });
  it("after-delivery choice in Arabic", () => {
    expect(buildOrderMessage(ar, [], null, "after", { ...form, prefLang: "ar" })).toContain("الدفع بعد تسليم المشروع ومراجعته");
  });
});

describe("Oman National Day offer", () => {
  it("20% off the AED 100 base package = AED 80", () => expect(omanOfferPrice()).toBe(80));
});

describe("legal notice on failure to accept or pay", () => {
  it("is in the English payment & ownership warnings", () =>
    expect(en.terms.warn.join(" ")).toContain("Legal Notice – Failure to Accept or Pay"));
  it("is in the Arabic payment & ownership warnings", () =>
    expect(ar.terms.warn.join(" ")).toContain("إشعار قانوني — عدم الاستلام أو الدفع"));
});
