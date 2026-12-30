import { describe,it,expect,vi } from "vitest";
import { canEditAgency,canManageAdmins,adminCommandSchema,packageEditSchema,currentPackageTotals,applyCopy,copyOverridesSchema,subscriptionState,rowsCsv } from "@/lib/agency";
import { en } from "@/lib/translations";
describe("agency permissions",()=>{
 it("viewers cannot edit",()=>expect(canEditAgency("viewer")).toBe(false));
 it.each(["editor","admin"] as const)("%s can edit orders and content",level=>expect(canEditAgency(level)).toBe(true));
 it("no command can invite, add or change administrators",()=>{for(const level of ["admin","editor","viewer","revoke"])expect(adminCommandSchema.safeParse({action:"access",email:"someone@example.com",level}).success).toBe(false);});
 it("only full administrators manage access",()=>{expect(canManageAdmins("admin")).toBe(true);expect(canManageAdmins("editor")).toBe(false);expect(canManageAdmins("viewer")).toBe(false);});
 it("order updates cannot mark an unverified payment paid",()=>{const v=adminCommandSchema.parse({action:"order",id:"3fa85f64-5717-4562-b3fc-2c963f66afa6",status:"new",notes:"",payment_status:"paid",amount_fils:1});expect(v).not.toHaveProperty("payment_status");expect(v).not.toHaveProperty("amount_fils");});
});
describe("saved package configuration",()=>{
 const value={id:"business",setup_aed:210,monthly_aed:0,enabled:true,name_en:"Business",name_ar:"بزنس",description_en:"Website",description_ar:"موقع",features_en:["Catalog"],features_ar:["كتالوج"]};
 it("accepts only the approved five package IDs",()=>{expect(packageEditSchema.safeParse(value).success).toBe(true);expect(packageEditSchema.safeParse({...value,id:"extra"}).success).toBe(false);});
 it("monthly charging applies only to QR ordering",()=>expect(packageEditSchema.safeParse({...value,monthly_aed:20}).success).toBe(false));
 it("new checkout totals reflect saved price and monthly fee",()=>expect(currentPackageTotals({setup_aed:150,monthly_aed:20})).toEqual({setup:150,monthly:20,firstPayment:170}));
});
describe("bilingual content",()=>{
 it("preserves formatting functions and changes only known paths",()=>{const copy=applyCopy(en,{"hero.title1":"Updated title","__proto__.polluted":"bad"});expect(copy.hero.title1).toBe("Updated title");expect(copy.customize.aed(130)).toBe(en.customize.aed(130));expect(en.hero.title1).not.toBe("Updated title");expect({}).not.toHaveProperty("polluted");});
 it("rejects unknown paths and incorrect text shapes",()=>{expect(copyOverridesSchema.safeParse({"unknown.path":"bad"}).success).toBe(false);expect(copyOverridesSchema.safeParse({"hero.title1":["bad"]}).success).toBe(false);});
});
describe("subscription tracking",()=>{
 it("an unverified payment stays pending",()=>expect(subscriptionState("2099-01-01",false,"2026-12-28")).toBe("pending"));
 it("a confirmed paid subscription is active through its expiry date",()=>expect(subscriptionState("2026-12-28",true,"2026-12-28")).toBe("active"));
 it("a past expiry is expired",()=>expect(subscriptionState("2026-12-27",true,"2026-12-28")).toBe("expired"));
});
describe("CSV security",()=>{
 it("preserves Arabic and escapes spreadsheet formulas and quotes",()=>{const csv=rowsCsv([{name:"عميل",note:'=SUM(1,2)',quoted:'"hello"'}]);expect(csv).toContain("عميل");expect(csv).toContain("'=SUM(1,2)");expect(csv).toContain('""hello""');});
});

describe("portfolio order and removal", () => {
  const base = { packages: [], copy: { en: {}, ar: {} }, settings: {} };
  it("shows projects in the saved order, then the rest in their default order", async () => {
    const { configuredProjects, projects } = await import("@/lib/projects");
    const shown = configuredProjects({ ...base, portfolio: { "dessert-uae": { order: 0 }, hergo: { order: 1 } } }).map((p) => p.slug);
    expect(shown.slice(0, 3)).toEqual(["dessert-uae", "hergo", projects[0]!.slug]);
    expect(shown).toHaveLength(projects.length);
  });
  it("hides a removed project and keeps every other one", async () => {
    const { configuredProjects, projects } = await import("@/lib/projects");
    const shown = configuredProjects({ ...base, portfolio: { hergo: { order: 2, enabled: false } } }).map((p) => p.slug);
    expect(shown).not.toContain("hergo");
    expect(shown).toHaveLength(projects.length - 1);
  });
  it("lists the nine added projects with their live links", async () => {
    const { projects } = await import("@/lib/projects");
    const urls = Object.fromEntries(projects.map((p) => [p.name, p.url]));
    expect(urls).toMatchObject({ "Acai Bowl Atelier": "https://acai-bowl-atelier.lovable.app", "Hama Bowl & Bloom": "https://hama-bowl-and-bloom.lovable.app", Hergo: "https://hergo.online", CaseBlock: "https://caseblock.lovable.app", "JA Chocolicious": "https://jachocolicious.com", ALDR3: "https://aldr3.ae", "Strawberry Boutique": "https://strawberry-boutique.lovable.app", "Sawsan Accessories": "https://sawsan-accessories.lovable.app", "Dessert UAE": "https://dessert-uae.lovable.app" });
    expect(projects).toHaveLength(22);
  });
});

describe("public configuration without a backend", () => {
  it("falls back to the built-in configuration instead of failing", async () => {
    const { readAgencyConfig } = await import("@/lib/agency-public.server");
    const { defaultAgencyConfig } = await import("@/data/agency-config");
    const saved = { url: process.env["SUPABASE_URL"], key: process.env["SUPABASE_PUBLISHABLE_KEY"] };
    const quiet = vi.spyOn(console, "error").mockImplementation(() => {});
    const offline = vi.spyOn(globalThis, "fetch").mockRejectedValue(new TypeError("fetch failed"));
    try {
      process.env["SUPABASE_URL"] = "http://backend.invalid";
      process.env["SUPABASE_PUBLISHABLE_KEY"] = "sb_publishable_unreachable";
      expect(await readAgencyConfig()).toEqual(defaultAgencyConfig);
      delete process.env["SUPABASE_URL"];
      expect(await readAgencyConfig()).toEqual(defaultAgencyConfig);
      expect(defaultAgencyConfig.packages.map((p) => p.setup_aed)).toEqual([130, 210, 310, 70, 150]);
    } finally {
      quiet.mockRestore(); offline.mockRestore();
      if (saved.url) process.env["SUPABASE_URL"] = saved.url; else delete process.env["SUPABASE_URL"];
      if (saved.key) process.env["SUPABASE_PUBLISHABLE_KEY"] = saved.key; else delete process.env["SUPABASE_PUBLISHABLE_KEY"];
    }
  }, 20000);
});
