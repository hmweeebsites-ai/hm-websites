import type { Dict } from "./translations";
import { BASE_PRICE, calcTotals, type AdminId, type PaymentPlan, type ServiceId } from "./pricing";

export type SiteType = "menu" | "ordering";
export type OrderForm = { siteType: SiteType; business: string; prefLang: "ar" | "en"; notes: string; domain: string; materialsDate: string };

/** WhatsApp order message in the visitor's selected language. Never states that payment was made. */
export function buildOrderMessage(t: Dict, services: ServiceId[], admin: AdminId | null, plan: PaymentPlan, f: OrderForm) {
  const c = t.customize;
  const tot = calcTotals(services, admin);
  const lines = [
    `*${c.msgTitle}*`, "",
    `${c.typeTitle}: ${f.siteType === "menu" ? c.typeMenu : c.typeOrder}`, `${c.fBusiness}: ${f.business}`, `${c.fLang}: ${f.prefLang === "ar" ? c.langAr : c.langEn}`, `${t.terms.msgDate}: ${f.materialsDate}`, "",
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
