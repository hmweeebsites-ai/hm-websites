import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { Check, ArrowUpRight } from "lucide-react";
import { useLang } from "@/lib/i18n";
import { useAgency } from "@/lib/agency-context";
import { type PackageId } from "@/lib/pricing";

/** One public package card. The dashboard preview renders the same card from unsaved edits. */
export function PackageCard({ index, name, description, setup, monthly, inherited, features, active = false, children }: { index: number; name: string; description: string; setup: number; monthly: number; inherited: string; features: string[]; active?: boolean; children?: ReactNode }) {
  const { t } = useLang();
  const c = t.packages;
  return <article aria-label={name} className={`flex min-w-0 flex-col rounded-2xl border bg-package-surface p-6 md:p-7 ${active ? "border-primary ring-1 ring-primary" : "border-border/70"}`}>
    <div className="flex items-center justify-between"><span className="eyebrow text-primary">0{index + 1}</span>{active && <Check className="size-5 text-primary" />}</div>
    <h3 className="display mt-5 text-4xl">{name}</h3>
    <p className="mt-3 min-h-10 text-sm text-muted-foreground">{description}</p>
    <div className="my-6 border-y border-border/60 py-6"><p className="display text-5xl" dir="ltr">AED {setup}</p><p className="mt-2 text-xs font-medium text-muted-foreground">{monthly ? `${c.setup} · ${c.plus} AED ${monthly} ${c.perMonth}` : c.oneTime}</p></div>
    {inherited && <p className="mb-4 text-sm font-semibold text-primary">{inherited}</p>}
    <ul className="space-y-3 text-sm leading-relaxed">{features.map((f, i) => <li key={`${i}-${f}`} className="flex gap-3"><Check className="mt-1 size-3.5 shrink-0 text-primary" /><span>{f}</span></li>)}</ul>
    {children && <div className="mt-auto">{children}</div>}
  </article>;
}
export const inheritedLine = (id: PackageId, c: { inheritsShowcase: string; inheritsBusiness: string; inheritsMenu: string }) => id === "business" ? c.inheritsShowcase : id === "premium" ? c.inheritsBusiness : id === "qr-ordering" ? c.inheritsMenu : "";

export function PackageCards({ service, selected, onSelect }: { service: "website" | "menu"; selected?: string | undefined; onSelect?: ((id: PackageId) => void) | undefined }) {
  const { t } = useLang();
  const {packages}=useAgency();
  const c = t.packages;
  return <div className={`grid gap-5 ${service === "website" ? "xl:grid-cols-3" : "md:grid-cols-2"}`}>
    {packages.filter(p => (p.id.startsWith("qr-")?"menu":"website") === service).map((p, i) => {
      const active = selected === p.id;
      const buttonStyle = `mt-7 flex w-full items-center justify-between rounded-full px-6 py-3 text-sm font-semibold transition-colors ${active ? "bg-primary text-primary-foreground" : "bg-secondary/60 text-foreground hover:bg-secondary"}`;
      return <PackageCard key={p.id} index={i} name={c.packageNames[p.id]} description={c.descriptions[p.id]} setup={p.setup_aed} monthly={p.monthly_aed} inherited={inheritedLine(p.id, c)} features={c.features[p.id]} active={active}>
        {onSelect ? <button type="button" aria-pressed={active} onClick={() => onSelect(p.id)} className={buttonStyle}>{active ? c.selected : c.choose}<ArrowUpRight className="size-4" /></button> : <Link to="/customize" search={{ package: p.id }} className={buttonStyle}>{c.choose}<ArrowUpRight className="size-4" /></Link>}
      </PackageCard>;
    })}
  </div>;
}
