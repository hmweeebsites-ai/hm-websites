import { describe,it,expect } from "vitest";
import { canEditAgency,canManageAdmins,adminCommandSchema,packageEditSchema,currentPackageTotals,applyCopy,copyOverridesSchema,subscriptionState,rowsCsv } from "@/lib/agency";
import { en } from "@/lib/translations";
describe("agency permissions",()=>{
 it("viewers cannot edit",()=>expect(canEditAgency("viewer")).toBe(false));
 it.each(["editor","admin"] as const)("%s can edit orders and content",level=>expect(canEditAgency(level)).toBe(true));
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
