import { describe, expect, it } from "vitest";
import { en, ar } from "@/lib/translations";

describe("approved pricing", () => {
  it("professional website is AED 125 one-time", () => {
    expect(en.pricing.main.price).toBe("AED 125");
    expect(ar.pricing.main.price).toBe("125 درهم");
  });
  it("Ziina is AED 50 one-time and optional", () => {
    expect(en.pricing.ziina.price).toBe("AED 50");
    expect(ar.pricing.ziina.price).toBe("50 درهم");
    expect(en.pricing.ziina.label).toBe("Optional Add-on");
  });
  it("maintenance is AED 30 every 2 months, never per month", () => {
    expect(en.pricing.maint.price).toBe("AED 30");
    expect(en.pricing.maint.note).toBe("Every 2 months");
    expect(ar.pricing.maint.note).toBe("كل شهرين");
    expect(JSON.stringify(en)).not.toMatch(/per month|\/ ?month/i);
  });
});
