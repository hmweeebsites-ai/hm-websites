import { describe, it, expect } from "vitest";
import { PACKAGES, packageTotals } from "@/lib/pricing";
import { packageOrderSchema, validProjectFiles } from "@/lib/package-order";
import { buildPackageMessage, confirmedPackageMessage } from "@/lib/order-message";
import { en, ar } from "@/lib/translations";
import { whatsappLink } from "@/lib/contact";
const order = { id:"3fa85f64-5717-4562-b3fc-2c963f66afa6",packageId:"showcase" as const,lang:"en" as const,name:"Test Client",phone:"+971554448845",details:"New business website",materialsDate:"2099-01-10",accepted:true as const,files:[] };
describe("approved package pricing",()=>{
 it("offers exactly the five approved packages",()=>expect(PACKAGES.map(p=>p.id)).toEqual(["showcase","business","premium","qr-menu","qr-ordering"]));
 it("Showcase is AED 130 without extras",()=>expect(packageTotals("showcase")).toEqual({setup:130,monthly:0,firstPayment:130}));
 it("Business is AED 210 without extras",()=>expect(packageTotals("business")).toEqual({setup:210,monthly:0,firstPayment:210}));
 it("Premium is AED 310 without extras",()=>expect(packageTotals("premium")).toEqual({setup:310,monthly:0,firstPayment:310}));
 it("QR Menu is AED 70 one-time with no subscription",()=>expect(packageTotals("qr-menu")).toEqual({setup:70,monthly:0,firstPayment:70}));
 it("QR ordering is AED 150 setup plus AED 20 monthly",()=>expect(packageTotals("qr-ordering")).toEqual({setup:150,monthly:20,firstPayment:170}));
});
describe("package order validation and handoff",()=>{
 it("requires a valid name, phone and project details",()=>{
  for(const bad of [{name:""},{phone:""},{phone:"055"},{details:""}])expect(packageOrderSchema.safeParse({...order,...bad}).success).toBe(false);
 });
 it("requires policy acceptance and a valid future materials date",()=>{
  for(const bad of [{accepted:false},{materialsDate:"2020-01-01"},{materialsDate:"2099-02-30"}])expect(packageOrderSchema.safeParse({...order,...bad}).success).toBe(false);
 });
 it("cannot inject add-ons or override the price",()=>{
  const parsed=packageOrderSchema.parse({...order,amount:1,services:["ziina"]});
  expect(parsed).not.toHaveProperty("amount");expect(parsed).not.toHaveProperty("services");
  expect(packageOrderSchema.safeParse({...order,packageId:"custom-extra"}).success).toBe(false);
 });
 it("limits optional attachments to three supported files of 2MB each",()=>{
  expect(validProjectFiles([])).toBe(true);
  expect(validProjectFiles([{size:1024,type:"image/png"}])).toBe(true);
  expect(validProjectFiles([{size:2097153,type:"image/png"}])).toBe(false);
  expect(validProjectFiles([{size:20,type:"text/html"}])).toBe(false);
  expect(validProjectFiles(Array.from({length:4},()=>({size:20,type:"text/plain"})))).toBe(false);
 });
 it("includes the package and exact subscription in both language handoffs to the agency",()=>{
  for(const t of [en,ar]){
   const text=buildPackageMessage(t,{...order,packageId:"qr-ordering"},["Project file: private-link"]);
   expect(text).toContain(`${t.packages.setup}: AED 150`);expect(text).toContain(`${t.packages.monthly}: AED 20`);expect(text).toContain(`${t.packages.total}: AED 170`);
   expect(text).toContain(t.packages.noPaid);expect(text).toContain("private-link");
   expect(new URL(whatsappLink(text)).pathname).toBe("/971554448845");
  }
 });
});

describe("paid package handoff", () => {
 it("preserves project details and files after confirmation, removing the unpaid marker", () => {
  for (const t of [en, ar]) {
   const draft = buildPackageMessage(t, order, ["Project file: private-link"]);
   const text = confirmedPackageMessage(t, draft, t.pay.msgPaid);
   expect(text).toContain(order.details);
   expect(text).toContain(order.phone);
   expect(text).toContain("private-link");
   expect(text).toContain(t.pay.msgPaid);
   expect(text).not.toContain(t.packages.noPaid);
  }
 });
});
