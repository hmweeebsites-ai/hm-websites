import { createFileRoute } from "@tanstack/react-router";
import { useState, useRef, type FormEvent, type ReactNode } from "react";
import { Check, Info } from "lucide-react";
import { useLang } from "@/lib/i18n";
import { whatsappLink } from "@/lib/contact";
import { Button } from "@/components/ui/button";
import { useContactSettings } from "@/lib/contact-query";
import { canSubmitDelivery, type DeliveryMethod } from "@/lib/order-delivery";
import { submitRequest } from "@/lib/delivery.functions";
import { useServerFn } from "@tanstack/react-start";
import { BASE_PRICE, SERVICES, ADMIN_OPTIONS, calcTotals, type AdminId, type PaymentPlan, type ServiceId } from "@/lib/pricing";
import { buildOrderMessage, type OrderForm } from "@/lib/order-message";
import { PaymentPolicy } from "@/components/site/PaymentPolicy";
import { ClientTerms } from "@/components/site/ClientTerms";

export const Route = createFileRoute("/customize")({
  head: () => ({
    meta: [
      { title: "Build Your Website — Live Pricing | HM.websites" },
      { name: "description", content: "Choose your website services and see the price instantly. Base website AED 100. Pay after delivery and review, with an optional deposit." },
      { property: "og:title", content: "Build Your Website — HM.websites" },
      { property: "og:description", content: "Customize your website and get a live price, then send your request on WhatsApp." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Customize,
});

const input = "w-full border-0 border-b border-border bg-transparent py-3 placeholder:text-muted-foreground focus:border-foreground focus:outline-none";

function Step({ n, title, children }: { n: number; title: string; children: ReactNode }) {
  return (
    <section className="border-t border-border pt-8">
      <p className="eyebrow text-muted-foreground">0{n}</p>
      <h2 className="display mt-2 text-4xl">{title}</h2>
      <div className="mt-6">{children}</div>
    </section>
  );
}

function Option({ active, onClick, name, desc, price, radio }: { active: boolean; onClick: () => void; name: string; desc: string; price: string; radio?: boolean }) {
  return (
    <button type="button" role={radio ? "radio" : "checkbox"} aria-checked={active} onClick={onClick}
      className={`flex w-full items-start gap-4 border p-5 text-start transition-all duration-300 ${active ? "border-foreground bg-secondary/60" : "border-border hover:border-foreground/50"}`}>
      <span className={`mt-1 grid size-5 shrink-0 place-items-center border border-foreground transition-colors ${radio ? "rounded-full" : ""} ${active ? "bg-foreground text-background" : ""}`}>
        {active && <Check className="size-3" />}
      </span>
      <span className="min-w-0 flex-1"><span className="block font-medium">{name}</span><span className="mt-1 block text-sm text-muted-foreground">{desc}</span></span>
      <span className="display text-xl whitespace-nowrap">{price}</span>
    </button>
  );
}

function Customize() {
  const { t, lang } = useLang();
  const c = t.customize;
  const [services, setServices] = useState<ServiceId[]>([]);
  const [admin, setAdmin] = useState<AdminId | null>(null);
  const [plan, setPlan] = useState<PaymentPlan>("after");
  const [agreed, setAgreed] = useState(false);
  const [sent, setSent] = useState(false);
  const [method, setMethod] = useState<DeliveryMethod | null>(null);
  const [replyContact, setReplyContact] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [reference, setReference] = useState("");
  const [igSummary, setIgSummary] = useState("");
  const [copied, setCopied] = useState(false);
  const requestId = useRef<string | null>(null);
  const contacts = useContactSettings();
  const saveRequest = useServerFn(submitRequest);
  const d = t.delivery;
  const [f, setF] = useState<OrderForm>({ siteType: "menu", business: "", prefLang: lang, notes: "", domain: "", materialsDate: "" });
  const [checks, setChecks] = useState({ cPricing: false, cDeadline: false, cDelay: false, cPay: false });
  const allOk = agreed && Object.values(checks).every(Boolean) && canSubmitDelivery(method, contacts.instagram, replyContact);
  const today = new Date().toISOString().slice(0, 10);
  const tot = calcTotals(services, admin);
  const toggle = (id: ServiceId) => setServices((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const set = (k: keyof OrderForm) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value });

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!allOk || busy || reference || !e.currentTarget.reportValidity() || !method) return;
    setError("");
    const message = `${buildOrderMessage(t, services, admin, plan, f)}\n${d.selected}: ${d[method]}`;
    if (method === "whatsapp") {
      window.open(whatsappLink(message, contacts.whatsapp), "_blank", "noopener,noreferrer");
      setSent(true); return;
    }
    if (method === "instagram") { setIgSummary(message); return; }
    setBusy(true);
    requestId.current ??= crypto.randomUUID();
    try {
      const result = await saveRequest({data:{id:requestId.current,method:"dashboard",services,admin,plan,form:f,replyContact,accepted:true}});
      setReference(result.id);
    } catch { setError(d.error); }
    finally { setBusy(false); }
  };
  const copySummary = async () => {
    try { await navigator.clipboard.writeText(igSummary); setCopied(true); }
    catch { setError(d.copyError); }
  };

  const Line = ({ k, v, strong }: { k: string; v: string; strong?: boolean }) => (
    <div className={`flex justify-between gap-4 py-2 ${strong ? "font-medium" : "text-ink-muted"}`}><span className="min-w-0">{k}</span><span className="max-w-[55%] text-end">{v}</span></div>
  );

  return (
    <div className="mx-auto max-w-[1440px] px-6 pb-28 pt-16 md:px-10">
      <header className="mb-16 max-w-3xl">
        <p className="eyebrow text-muted-foreground">{c.eyebrow}</p>
        <h1 className="display mt-4 text-6xl md:text-8xl">{c.title1} <span className="italic">{c.title2}</span></h1>
        <p className="mt-6 text-lg text-muted-foreground">{c.desc}</p>
      </header>
      <form onSubmit={submit} className="grid gap-12 lg:grid-cols-12">
        <div className="min-w-0 space-y-14 lg:col-span-7">
          <Step n={1} title={c.s1}>
            <div className="flex items-start gap-4 border border-foreground bg-secondary/60 p-5">
              <span className="mt-1 grid size-5 place-items-center bg-foreground text-background"><Check className="size-3" /></span>
              <span className="min-w-0 flex-1 font-medium">{c.baseName}<span className="eyebrow block text-muted-foreground">{c.required}</span></span>
              <span className="display text-xl">{c.aed(BASE_PRICE)}</span>
            </div>
          </Step>
          <section className="border-t border-border pt-8">
            <h2 className="display text-4xl">{c.typeTitle}</h2>
            <div role="radiogroup" aria-label={c.typeTitle} className="mt-6 space-y-3">
              <Option radio active={f.siteType === "menu"} onClick={() => setF({ ...f, siteType: "menu" })} name={c.typeMenu} desc={c.typeMenuDesc} price="" />
              <Option radio active={f.siteType === "ordering"} onClick={() => setF({ ...f, siteType: "ordering" })} name={c.typeOrder} desc={c.typeOrderDesc} price="" />
            </div>
          </section>
          <Step n={2} title={c.s2}>
            <div className="space-y-3">
              {SERVICES.map((s) => <Option key={s.id} active={services.includes(s.id)} onClick={() => toggle(s.id)} name={c.svc[s.id].name} desc={c.svc[s.id].desc} price={`+${c.aed(s.price)}`} />)}
            </div>
            {tot.domainPending && (
              <div className="mt-4 border border-border p-5">
                <p className="flex gap-3 text-sm text-muted-foreground"><Info className="mt-0.5 size-4 shrink-0" />{c.domainInfo}</p>
                <input dir="ltr" className={`${input} mt-4 text-start`} placeholder={c.domainField} aria-label={c.domainField} value={f.domain} onChange={set("domain")} />
              </div>
            )}
          </Step>
          <Step n={3} title={c.s3}>
            <p className="mb-4 text-sm text-muted-foreground">{c.adminHint}</p>
            <div role="radiogroup" aria-label={c.s3} className="space-y-3">
              <Option radio active={admin === null} onClick={() => setAdmin(null)} name={c.adm.none.name} desc={c.adm.none.desc} price={c.aed(0)} />
              {ADMIN_OPTIONS.map((a) => <Option radio key={a.id} active={admin === a.id} onClick={() => setAdmin(a.id)} name={c.adm[a.id].name} desc={c.adm[a.id].desc} price={`+${c.aed(a.price)}`} />)}
            </div>
          </Step>
          <Step n={4} title={c.s4}>
            <div className="grid gap-6 md:grid-cols-2">
              <input required className={input} placeholder={c.fBusiness} aria-label={c.fBusiness} value={f.business} onChange={set("business")} />
              <label className="md:col-span-2"><span className="eyebrow text-muted-foreground">{c.fLang}</span>
                <select className={input} value={f.prefLang} onChange={set("prefLang")}><option value="ar">{c.langAr}</option><option value="en">{c.langEn}</option></select>
              </label>
              <label className="md:col-span-2"><span className="eyebrow text-muted-foreground">{t.terms.dateLabel} *</span>
                <input type="date" required min={today} className={input} value={f.materialsDate} onChange={set("materialsDate")} />
                <span className="mt-2 block text-sm text-muted-foreground">{t.terms.dateHint}</span>
              </label>
              <textarea rows={3} className={`${input} md:col-span-2`} placeholder={c.fNotes} aria-label={c.fNotes} value={f.notes} onChange={set("notes")} />
            </div>
          </Step>
          <Step n={5} title={c.s5}>
            <div role="radiogroup" aria-label={c.plan} className="space-y-3">
              <Option radio active={plan === "after"} onClick={() => setPlan("after")} name={c.planAfter} desc={c.planAfterDesc} price="" />
              <Option radio active={plan === "deposit"} onClick={() => setPlan("deposit")} name={c.planDeposit} desc={c.planDepositDesc} price="" />
            </div>
          </Step>
          <Step n={6} title={d.title}>
            <fieldset disabled={busy || !!reference} className="space-y-3">
              <legend className="sr-only">{d.title}</legend>
              {(["whatsapp", "instagram", "dashboard"] as const).map((m) => (
                <label key={m} className={`flex cursor-pointer items-start gap-4 rounded-md border p-5 ${method === m ? "border-foreground bg-secondary/60" : "border-border"} ${m === "instagram" && !contacts.instagram ? "opacity-50" : ""}`}>
                  <input type="radio" name="delivery-method" required value={m} checked={method === m} disabled={m === "instagram" && !contacts.instagram} onChange={() => {setMethod(m);setSent(false);setIgSummary("");setError("");}} className="mt-1 size-5 shrink-0 accent-foreground" />
                  <span><span className="block font-semibold">{d[m]}</span><span className="mt-1 block text-sm text-muted-foreground">{m === "whatsapp" ? d.waDesc : m === "instagram" ? contacts.instagram ? d.igDesc : d.unavailable : d.dbDesc}</span></span>
                </label>
              ))}
              {method === "dashboard" && <label className="block pt-3"><span className="text-sm">{d.reply} *</span><input required aria-label={d.reply} value={replyContact} onChange={e => setReplyContact(e.target.value)} className={input} dir="ltr" /></label>}
            </fieldset>
            {igSummary && <div className="mt-6 space-y-4">
              <p className="text-sm">{d.igInstructions}</p>
              <textarea readOnly aria-label={c.sum} value={igSummary} rows={12} className="w-full resize-y rounded-md border border-border bg-background p-4 text-sm" />
              <div className="flex flex-wrap gap-3"><Button type="button" variant="outline" onClick={copySummary}>{copied ? d.copied : d.copy}</Button><Button asChild><a href={contacts.instagram} target="_blank" rel="noreferrer">{d.openIg}</a></Button></div>
            </div>}
          </Step>
          <PaymentPolicy />
          <label className="flex cursor-pointer items-start gap-4 border border-foreground p-5">
            <input type="checkbox" required checked={agreed} onChange={(e) => setAgreed(e.target.checked)} className="mt-1 size-5 accent-foreground" />
            <span className="font-medium">{c.agree}</span>
          </label>
          <ClientTerms />
          {(["cPricing", "cDeadline", "cDelay", "cPay"] as const).map((k) => (
            <label key={k} className="flex cursor-pointer items-start gap-4 border border-foreground p-5">
              <input type="checkbox" required checked={checks[k]} onChange={(e) => setChecks({ ...checks, [k]: e.target.checked })} className="mt-1 size-5 accent-foreground" />
              <span className="font-medium">{t.terms[k]}</span>
            </label>
          ))}
        </div>

        <aside className="min-w-0 lg:col-span-5">
          <div className="sticky top-24 bg-ink p-8 text-ink-foreground md:p-10">
            <p className="eyebrow text-ink-muted">{c.sum}</p>
            <div className="mt-6 border-b border-ink-border pb-4 text-sm">
              <Line k={c.typeTitle} v={f.siteType === "menu" ? c.typeMenu : c.typeOrder} />
              <Line k={c.baseName} v={c.aed(BASE_PRICE)} />
              {SERVICES.filter((s) => services.includes(s.id)).map((s) => <Line key={s.id} k={c.svc[s.id].name} v={c.aed(s.price)} />)}
              <Line k={c.adm[admin ?? "none"].name} v={c.aed(ADMIN_OPTIONS.find((a) => a.id === admin)?.price ?? 0)} />
            </div>
            <Line strong k={c.setupTotal} v={c.aed(tot.setup)} />
            {tot.domainPending && <Line k={c.domainCost} v={c.pending} />}
            <div className="mt-4 border-t border-ink-border pt-4 text-sm">
              <Line k={c.subLine} v={c.subValue} />
              <Line k={c.annual} v={c.aed(tot.annual)} />
            </div>
            <div className="mt-4 border-t border-ink-border pt-4">
              <p className="eyebrow text-ink-muted">{c.firstPay}</p>
              <p className="display mt-2 text-6xl">{c.aed(tot.firstPayment)}</p>
            </div>
            <div className="mt-6 border-t border-ink-border pt-4 text-sm">
              <Line strong k={c.plan} v={plan === "deposit" ? c.planDeposit : c.planAfter} />
              <Line k={c.remaining} v={c.aed(tot.firstPayment)} />
              <p className="text-ink-muted">{plan === "deposit" ? c.remainingDeposit : c.dueAfter}</p>
            </div>
            <p className="mt-6 text-xs text-ink-muted">{c.subInfo}</p>
            <p className="mt-3 text-xs text-ink-muted">{c.payNote}</p>
            <Button type="submit" disabled={!allOk || busy || !!reference} className="eyebrow mt-8 h-auto w-full whitespace-normal bg-ink-foreground px-8 py-4 text-ink hover:bg-ink-foreground/80">{busy ? d.sending : reference ? d.saved : c.submit}</Button>
            {method && <p className="mt-4 text-sm text-ink-muted">{d.selected}: {d[method]}</p>}
            {sent && <p role="status" className="mt-4 text-sm">{c.after}</p>}
            {reference && <p role="status" className="mt-4 break-all text-sm">{d.success} {reference}</p>}
            {error && <p role="alert" className="mt-4 text-sm">{error}</p>}
          </div>
        </aside>
      </form>
    </div>
  );
}
