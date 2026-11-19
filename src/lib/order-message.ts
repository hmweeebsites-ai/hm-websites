import type { Dict } from "./translations";
import { calcTotals, type AdminId, type PaymentPlan, type ServiceId } from "./pricing";

export type OrderForm = { name: string; business: string; phone: string; email: string; prefLang: "ar" | "en"; notes: string; domain: string };

/** WhatsApp order message in the visitor's selected language. Never states that payment was made. */
export function buildOrderMessage(t: Dict, services: ServiceId[], admin: AdminId | null, plan: PaymentPlan, f: OrderForm) {
  const c = t.customize;
  const tot = calcTotals(services, admin);
  const lines = [
    `*${c.msgTitle}*`, "",
    `${c.fName}: ${f.name}`, `${c.fBusiness}: ${f.business}`, `${c.fPhone}: ${f.phone}`,
    f.email && `${c.fEmail}: ${f.email}`, `${c.fLang}: ${f.prefLang === "ar" ? c.langAr : c.langEn}`, "",
    `*${c.sum}*`, `- ${c.baseName}: ${c.aed(100)}`,
    ...services.map((s) => `- ${c.svc[s].name}`),
    `- ${c.s3}: ${c.adm[admin ?? "none"].name}`,
    tot.domainPending && `${c.domainField}: ${f.domain || "-"}`,
    tot.domainPending && `${c.domainCost}: ${c.pending}`, "",
    `${c.setupTotal}: ${c.aed(tot.setup)}`, `${c.subLine}: ${c.subValue}`,
    `${c.firstPay}: ${c.aed(tot.firstPayment)}`, `${c.annual}: ${c.aed(tot.annual)}`, "",
    `*${c.plan}*: ${plan === "deposit" ? c.planDeposit : c.planAfter}`,
    plan === "deposit" ? `${c.remaining}: ${c.aed(tot.firstPayment)} ${c.remainingDeposit}` : `${c.remaining}: ${c.aed(tot.firstPayment)} — ${c.dueAfter}`,
    `✓ ${c.agree}`,
    f.notes && `\n${c.fNotes}: ${f.notes}`,
  ];
  return lines.filter((l) => l !== false && l !== "" ? true : l === "").filter((l): l is string => typeof l === "string").join("\n");
}
