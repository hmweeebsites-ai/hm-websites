import { getAgencyConfig } from "@/lib/agency-public.functions";
import { agencySeoMeta } from "@/lib/agency";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Check, Upload, LockKeyhole, ArrowUpRight } from "lucide-react";
import { useLang } from "@/lib/i18n";
import { currentPackageTotals } from "@/lib/agency";
import { useAgency } from "@/lib/agency-context";
import { type PackageId } from "@/lib/pricing";
import { PackageCards } from "@/components/site/PackageCards";
import { PaymentPolicy } from "@/components/site/PaymentPolicy";
import { ClientTerms } from "@/components/site/ClientTerms";
import { submitPackageOrder } from "@/lib/package-order.functions";
import { getPaymentAvailability } from "@/lib/payments.functions";
import { FILE_TYPES, validProjectFiles, packageOrderSchema, type PackageOrder } from "@/lib/package-order";

export const Route = createFileRoute("/customize")({
  validateSearch: (s: Record<string, unknown>): { package?: string } => typeof s["package"] === "string" ? { package: s["package"] } : {},
  loader: ({context})=>context.queryClient.ensureQueryData({queryKey:["agency-public"],queryFn:()=>getAgencyConfig(),staleTime:30000}),
  head: ({loaderData}) => ({ meta: [
    { title: "Choose Your Website or Digital Menu Package | HM.websites" },
    { name: "description", content: "Choose Showcase AED 130, Business AED 210, Premium AED 310, QR Menu AED 70, or online ordering AED 150 plus AED 20 monthly. No paid extras." },
    { property: "og:title", content: "Simple packages. Clear prices. | HM.websites" },
    { property: "og:description", content: "Compare packages and send your project request to HM.websites. Secure Ziina payment at checkout before order submission." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
      ...agencySeoMeta("/customize",loaderData),
  ] }), component: Customize,
});
async function encodeFile(file: File) {
  return new Promise<string>((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(String(reader.result).split(",")[1] ?? ""); reader.onerror = reject; reader.readAsDataURL(file); });
}
function Customize() {
  const { t, lang } = useLang(); const c = t.packages;
  const search = Route.useSearch(); const navigate = Route.useNavigate();
  const config=useAgency();
  const chosen = config.packages.find(p=>p.id===search.package);
  const [service, setService] = useState<"website" | "menu">(chosen?.id.startsWith("qr-") ? "menu" : "website");
  const [name, setName] = useState(""); const [phone, setPhone] = useState(""); const [email,setEmail]=useState(""); const [details, setDetails] = useState(""); const [date, setDate] = useState("");
  const [files, setFiles] = useState<File[]>([]); const [error, setError] = useState(""); const [handoff, setHandoff] = useState("");
  const [checks, setChecks] = useState({ policy: false, cPricing: false, cDeadline: false, cDelay: false, cPay: false });
  const [encoding, setEncoding] = useState(false);
  const availabilityFn = useServerFn(getPaymentAvailability);
  const online = useQuery({ queryKey: ["payment-availability"], queryFn: () => availabilityFn(), staleTime: 60000 });
  const submitFn = useServerFn(submitPackageOrder);
  const mutation = useMutation({ mutationFn: submitFn });
  const busy = mutation.isPending || encoding; const allAccepted = Object.values(checks).every(Boolean);
  const totals = chosen ? currentPackageTotals(chosen) : null;
  const select = (id: PackageId) => { setHandoff(""); void navigate({ to: "/customize", search: { package: id }, replace: true, resetScroll: false }); };
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); if (!online.data?.enabled || !chosen || !allAccepted || !e.currentTarget.reportValidity()) return;
    setError(""); setHandoff(""); setEncoding(true);
    try {
      const attachments = await Promise.all(files.map(async f => ({ name: f.name, type: f.type, base64: await encodeFile(f) })));
      const data: PackageOrder = packageOrderSchema.parse({ id: crypto.randomUUID(), packageId: chosen.id, lang, name, phone, email, details, materialsDate: date, accepted: true, files: attachments });
      setEncoding(false); const result = await mutation.mutateAsync({ data });
      if ("error" in result) { setError(result.error === "files" ? c.fileError : c.error); return; }
      setHandoff(result.id);
      if (result.redirectUrl) window.location.assign(result.redirectUrl);
    } catch { setError(c.error); } finally { setEncoding(false); }
  }
  const input = "mt-2 w-full rounded-xl border border-border bg-package-surface px-4 py-3 text-foreground outline-hidden focus:ring-2 focus:ring-primary/30";
  return <div className="bg-package-surface">
    <div className="mx-auto max-w-[1440px] px-6 pb-24 pt-14 md:px-10">
      <header className="mb-12 max-w-3xl"><p className="eyebrow text-primary">{c.eyebrow}</p><h1 className="display mt-5 text-5xl md:text-7xl">{c.title}</h1><p className="mt-5 max-w-xl text-muted-foreground">{c.desc}</p></header>
      <div className="mb-10 flex flex-wrap gap-x-8 gap-y-3 text-xs font-semibold text-muted-foreground">{[c.selection, c.details, c.review].map((s,i)=><span key={s} className="flex items-center gap-3"><span className="grid size-7 place-items-center rounded-full bg-secondary text-primary">{i+1}</span>{s}</span>)}</div>
      <section aria-label={c.selection}>
        <div className="mb-7 inline-flex flex-wrap gap-2 rounded-full bg-secondary/40 p-1.5">{(["website","menu"] as const).map(s=><button key={s} type="button" aria-pressed={service===s} onClick={()=>{setService(s);setHandoff("");void navigate({to:"/customize",search:{},replace:true,resetScroll:false});}} className={`rounded-full px-6 py-3 text-sm font-semibold ${service===s?"bg-primary text-primary-foreground":"text-muted-foreground hover:text-primary"}`}>{c[s]}</button>)}</div>
        <PackageCards service={service} selected={chosen?.id} onSelect={select}/>
      </section>
      <form onSubmit={submit} className="mt-16 grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="min-w-0">
          <h2 className="display text-4xl">{c.details}</h2>
          <div className="mt-7 grid gap-5 sm:grid-cols-2">
            <label className="text-sm font-medium">{c.name}<input aria-label={c.name} required maxLength={120} autoComplete="name" value={name} onChange={e=>setName(e.target.value)} className={input}/></label>
            <label className="text-sm font-medium">{c.phone}<input aria-label={c.phone} required type="tel" dir="ltr" pattern="\+?[1-9][0-9]{7,14}" maxLength={16} autoComplete="tel" value={phone} onChange={e=>setPhone(e.target.value)} className={input}/></label>
            <label className="text-sm font-medium sm:col-span-2">{c.project}<textarea aria-label={c.project} required rows={4} maxLength={2000} value={details} onChange={e=>setDetails(e.target.value)} className={input}/></label>
            <label className="text-sm font-medium sm:col-span-2">{t.terms.dateLabel}<input aria-label={t.terms.dateLabel} type="date" required min={new Date().toISOString().slice(0,10)} value={date} onChange={e=>setDate(e.target.value)} className={input}/><span className="mt-2 block text-xs text-muted-foreground">{t.terms.dateHint}</span></label>
            <label className="text-sm font-medium sm:col-span-2">{t.admin.emailOptional}<input type="email" aria-label={t.admin.emailOptional} maxLength={254} value={email} onChange={e=>setEmail(e.target.value)} className={input}/></label>
          </div>
          <div className="mt-8 rounded-2xl border border-dashed border-border bg-secondary/15 p-6">
            <label className="block text-sm font-semibold"><Upload className="mb-3 size-5 text-primary"/>{c.files}<input aria-label={c.files} type="file" multiple accept={FILE_TYPES.join(",")} className="mt-4 block w-full text-xs file:me-3 file:rounded-full file:border-0 file:bg-secondary file:px-4 file:py-2 file:text-primary" onChange={e=>{const next=Array.from(e.target.files??[]);if(!validProjectFiles(next)){setError(c.fileError);e.target.value="";return;}setFiles(next);setError("");}}/></label>
            <p className="mt-3 text-xs leading-relaxed text-muted-foreground">{c.fileHint}</p>
            <ul className="mt-4 space-y-2">{files.map((f,i)=><li key={`${f.name}-${i}`} className="flex items-center justify-between gap-3 text-sm"><span className="min-w-0 break-all">{f.name}</span><button type="button" aria-label={`${c.remove} ${f.name}`} onClick={()=>setFiles(files.filter((_,j)=>j!==i))} className="shrink-0 text-primary underline">{c.remove}</button></li>)}</ul>
          </div>
          <details className="mt-8 rounded-2xl border border-border p-5"><summary className="cursor-pointer text-sm font-semibold">{c.policy}</summary><div className="mt-5 space-y-5"><PaymentPolicy/><ClientTerms/></div></details>
          <div role="note" className="mt-6 rounded-xl border-s-4 border-destructive bg-destructive/5 p-5"><p className="mb-3 text-sm font-bold text-destructive">{t.terms.warnTitle}</p><ul className="space-y-3 text-base font-bold text-destructive">{t.terms.warn.slice(0,3).map(w=><li key={w}>{w}</li>)}</ul></div>
          <div className="mt-6 space-y-4">{(["policy","cPricing","cDeadline","cDelay","cPay"] as const).map(k=><label key={k} className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed"><input type="checkbox" required checked={checks[k]} onChange={e=>setChecks({...checks,[k]:e.target.checked})} className="mt-1 size-4 shrink-0 accent-primary"/><span>{k==="policy"?t.customize.agree:t.terms[k]}</span></label>)}</div>
        </div>
        <aside aria-label={c.summary} className="sticky top-24 min-w-0 rounded-2xl border border-border bg-secondary/25 p-7">
          <p className="eyebrow text-primary">{c.summary}</p>
          {chosen&&totals?<><h2 className="display mt-5 text-4xl">{c.packageNames[chosen.id]}</h2><p className="mt-3 text-sm text-muted-foreground">{c.descriptions[chosen.id]}</p><dl className="my-7 space-y-4 border-y border-border py-6"><div className="flex justify-between gap-3"><dt>{c.setup}</dt><dd dir="ltr">AED {totals.setup}</dd></div>{totals.monthly>0?<div className="flex justify-between gap-3"><dt>{c.monthly}</dt><dd dir="ltr">AED {totals.monthly}</dd></div>:<p className="text-xs text-muted-foreground">{c.noSubscription}</p>}</dl><p className="text-sm">{c.total}</p><p className="display mt-2 text-5xl" dir="ltr">AED {totals.firstPayment}</p><p className="mt-3 text-xs leading-relaxed text-muted-foreground">{c.totalNote}</p></>:<p className="my-7 text-sm text-muted-foreground">{c.noSelection}</p>}
          <div className="mt-7 border-t border-border pt-6"><p className="text-sm font-semibold">{c.payment}</p><div className="mt-4 flex gap-3 rounded-xl border border-primary/30 bg-package-surface p-4"><LockKeyhole className="mt-1 size-4 shrink-0 text-primary"/><span className="text-sm font-medium">{c.after}</span><Check className="mt-1 size-4 shrink-0 text-primary"/></div><p className="mt-3 text-xs leading-relaxed text-muted-foreground">{c.paymentNote}</p>{online.data?.enabled&&online.data.test?<p className="mt-3 text-xs font-semibold text-primary">{t.pay.testBadge}</p>:online.isError||online.data?.unreadable?<p role="alert" className="mt-3 text-xs text-muted-foreground">{t.pay.unavailable}</p>:online.data&&!online.data.enabled&&<p className="mt-3 text-xs text-muted-foreground">{c.paymentOff}</p>}</div>
          <button type="submit" disabled={!online.data?.enabled||!chosen||!allAccepted||busy} className="mt-7 flex w-full items-center justify-between gap-3 rounded-full bg-primary px-5 py-4 text-sm font-semibold text-primary-foreground disabled:opacity-40">{busy?c.saving:c.submit}<ArrowUpRight className="size-4 shrink-0"/></button>
          {handoff&&<div role="status" className="mt-5 text-sm"><p>{c.saved}</p><Link to="/payment/$orderId" params={{orderId:handoff}} className="mt-3 inline-block font-semibold text-primary underline">{c.open}</Link></div>}
          {error&&<p role="alert" className="mt-4 text-sm text-destructive">{error}</p>}
        </aside>
      </form>
    </div>
  </div>;
}
