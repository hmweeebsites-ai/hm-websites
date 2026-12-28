import type { PackageOrder } from "./package-order";
import { packageTotals } from "./pricing";
import { orderReference } from "./payment-rules";
import type { OrderReception } from "./order-delivery";
import type { Dict } from "./translations";
import { BASE_PRICE, calcTotals, type AdminId, type PaymentPlan, type ServiceId } from "./pricing";

export type SiteType = "menu" | "ordering";
export type OrderForm = { siteType: SiteType; business: string; prefLang: "ar" | "en"; notes: string; domain: string; materialsDate: string; reception?: OrderReception };

/** WhatsApp order message in the visitor's selected language. Never states that payment was made. */
export function buildOrderMessage(t: Dict, services: ServiceId[], admin: AdminId | null, plan: PaymentPlan, f: OrderForm) {
  const c = t.customize;
  const tot = calcTotals(services, admin);
  const lines = [
    `*${c.msgTitle}*`, "",
    `${c.typeTitle}: ${f.siteType === "menu" ? c.typeMenu : c.typeOrder}`, `${c.fBusiness}: ${f.business}`, `${c.fLang}: ${f.prefLang === "ar" ? c.langAr : c.langEn}`, `${t.terms.msgDate}: ${f.materialsDate}`, "",
    ...(f.reception?.method ? [
      `*${t.reception.selected}*: ${t.reception[f.reception.method]}`,
      f.reception.method === "whatsapp" ? `${t.reception.phone}: ${f.reception.whatsapp.trim()}` : f.reception.method === "instagram" ? `${t.reception.instagramUrl}: ${f.reception.instagram.trim()}` : `${t.reception.adminEmail}: ${f.reception.adminEmail.trim()}`,
      f.reception.method === "dashboard" ? t.reception.dbDesc : f.reception.method === "instagram" ? t.reception.igDesc : t.reception.waDesc,
      "",
    ] : []),
    `*${c.sum}*`, `- ${c.baseName}: ${c.aed(BASE_PRICE)}`,
    ...services.map((s) => `- ${c.svc[s].name}`),
    `- ${c.s3}: ${c.adm[admin ?? "none"].name}`,
    tot.domainPending && `${c.domainField}: ${f.domain || "-"}`,
    tot.domainPending && `${c.domainCost}: ${c.pending}`, "",
    `${c.setupTotal}: ${c.aed(tot.setup)}`, `${c.subLine}: ${c.subValue}`,
    `${c.firstPay}: ${c.aed(tot.firstPayment)}`, `${c.annual}: ${c.aed(tot.annual)}`, "",
    `*${c.plan}*: ${plan === "deposit" ? c.planDeposit : c.planAfter}`,
    plan === "deposit" ? `${c.remaining}: ${c.aed(tot.firstPayment)} ${c.remainingDeposit}` : `${c.remaining}: ${c.aed(tot.firstPayment)} — ${c.dueAfter}`,
    `✓ ${c.agree}`, `✓ ${t.terms.cPricing}`, `✓ ${t.terms.cDeadline}`, `✓ ${t.terms.cDelay}`, `✓ ${t.terms.cPay}`,
    f.notes && `\n${c.fNotes}: ${f.notes}`,
  ];
  return lines.filter((l) => l !== false && l !== "" ? true : l === "").filter((l): l is string => typeof l === "string").join("\n");
}

export function buildPackageMessage(t: Dict, o: PackageOrder, links: string[], paymentLink?: string, totals?: { setup: number; monthly: number; firstPayment: number }) {
  const c = t.packages; const total = totals ?? packageTotals(o.packageId);
  return [`*${c.msgTitle}*`, `${c.reference}: ${orderReference(o.id)}`, `${c.summary}: ${c.packageNames[o.packageId]}`,
    `${c.name}: ${o.name}`, `${c.phone}: ${o.phone}`, ...(o.email ? [`Email: ${o.email}`] : []), `${c.project}: ${o.details}`, `${c.materials}: ${o.materialsDate}`,
    `${c.setup}: AED ${total.setup}`, ...(total.monthly ? [`${c.monthly}: AED ${total.monthly}`] : []),
    `${c.total}: AED ${total.firstPayment}`, c.noPaid,
    ...[t.customize.agree, t.terms.cPricing, t.terms.cDeadline, t.terms.cDelay, t.terms.cPay].map(s => `✓ ${s}`),
    ...(links.length ? [c.attachment, ...links] : []), ...(paymentLink ? [`${c.payLink}: ${paymentLink}`] : [])].join("\n");
}

/** Called only after the server has verified Ziina payment. Keep the complete project handoff. */
export function confirmedPackageMessage(t: Dict, storedMessage: string, confirmation: string) {
  return [storedMessage.split("\n").filter(line => line !== t.packages.noPaid).join("\n"), "", confirmation].join("\n");
}
