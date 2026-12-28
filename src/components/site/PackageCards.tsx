import { Link } from "@tanstack/react-router";
import { Check, ArrowUpRight } from "lucide-react";
import { useLang } from "@/lib/i18n";
import { useAgency } from "@/lib/agency-context";
import { type PackageId } from "@/lib/pricing";

export function PackageCards({ service, selected, onSelect }: { service: "website" | "menu"; selected?: string | undefined; onSelect?: ((id: PackageId) => void) | undefined }) {
  const { t } = useLang();
  const {packages}=useAgency();
  const c = t.packages;
  return <div className={`grid gap-5 ${service === "website" ? "xl:grid-cols-3" : "md:grid-cols-2"}`}>
    {packages.filter(p => (p.id.startsWith("qr-")?"menu":"website") === service).map((p, i) => {
      const active = selected === p.id;
      const inherited = p.id === "business" ? c.inheritsShowcase : p.id === "premium" ? c.inheritsBusiness : p.id === "qr-ordering" ? c.inheritsMenu : "";
      const buttonStyle = `mt-7 flex w-full items-center justify-between rounded-full px-6 py-3 text-sm font-semibold transition-colors ${active ? "bg-primary text-primary-foreground" : "bg-secondary/60 text-foreground hover:bg-secondary"}`;
      return <article key={p.id} aria-label={c.packageNames[p.id]} className={`flex min-w-0 flex-col rounded-2xl border bg-package-surface p-6 md:p-7 ${active ? "border-primary ring-1 ring-primary" : "border-border/70"}`}>
        <div className="flex items-center justify-between"><span className="eyebrow text-primary">0{i + 1}</span>{active && <Check className="size-5 text-primary" />}</div>
        <h3 className="display mt-5 text-4xl">{c.packageNames[p.id]}</h3>
        <p className="mt-3 min-h-10 text-sm text-muted-foreground">{c.descriptions[p.id]}</p>
        <div className="my-6 border-y border-border/60 py-6"><p className="display text-5xl" dir="ltr">AED {p.setup_aed}</p><p className="mt-2 text-xs font-medium text-muted-foreground">{p.monthly_aed ? `${c.setup} · ${c.plus} AED ${p.monthly_aed} ${c.perMonth}` : c.oneTime}</p></div>
        {inherited && <p className="mb-4 text-sm font-semibold text-primary">{inherited}</p>}
        <ul className="space-y-3 text-sm leading-relaxed">{c.features[p.id].map(f => <li key={f} className="flex gap-3"><Check className="mt-1 size-3.5 shrink-0 text-primary" /><span>{f}</span></li>)}</ul>
        <div className="mt-auto">{onSelect ? <button type="button" aria-pressed={active} onClick={() => onSelect(p.id)} className={buttonStyle}>{active ? c.selected : c.choose}<ArrowUpRight className="size-4" /></button> : <Link to="/customize" search={{ package: p.id }} className={buttonStyle}>{c.choose}<ArrowUpRight className="size-4" /></Link>}</div>
      </article>;
    })}
  </div>;
}
