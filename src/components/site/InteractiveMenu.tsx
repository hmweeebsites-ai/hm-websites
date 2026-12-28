import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Check } from "lucide-react";
import { Reveal } from "./Reveal";
import { useLang } from "@/lib/i18n";
import { useAgency } from "@/lib/agency-context";

/** Interactive Digital Menu service. Prices come from the saved menu packages, never from this file. */
export function InteractiveMenu() {
  const { t } = useLang();
  const m = t.menuService;
  const c = t.packages;
  const menus = useAgency().packages.filter((p) => p.id.startsWith("qr-"));
  return (
    <section aria-labelledby="interactive-menu" className="border-y border-border bg-secondary/30">
      <div className="mx-auto grid max-w-[1440px] gap-14 px-6 py-24 md:px-10 md:py-32 lg:grid-cols-12">
        <Reveal className="lg:col-span-7">
          <p className="eyebrow text-primary">{m.eyebrow}</p>
          <h2 id="interactive-menu" className="display mt-6 text-5xl md:text-7xl">{m.title1} <span className="italic">{m.title2}</span></h2>
          <p className="mt-6 max-w-xl text-lg text-muted-foreground">{m.desc}</p>
          <ul className="mt-10 grid gap-x-10 gap-y-4 text-sm leading-relaxed sm:grid-cols-2">
            {m.features.map((f) => <li key={f} className="flex gap-3 border-t border-border pt-4"><Check className="mt-1 size-3.5 shrink-0 text-primary" /><span>{f}</span></li>)}
          </ul>
        </Reveal>
        {menus.length > 0 && <Reveal className="lg:col-span-5" delay={120}>
          <p className="eyebrow text-muted-foreground">{m.pricesTitle}</p>
          <ul className="mt-6 space-y-5">
            {menus.map((p) => <li key={p.id} className="rounded-2xl border border-border/70 bg-package-surface p-6 md:p-7">
              <h3 className="display text-3xl">{c.packageNames[p.id]}</h3>
              <p className="display mt-4 text-5xl" dir="ltr">AED {p.setup_aed}</p>
              <p className="mt-2 text-xs font-medium text-muted-foreground">{p.monthly_aed ? `${c.setup} · ${c.plus} AED ${p.monthly_aed} ${c.perMonth}` : c.oneTime}</p>
              <Link to="/customize" search={{ package: p.id }} className="mt-6 flex w-full items-center justify-between rounded-full bg-secondary/60 px-6 py-3 text-sm font-semibold transition-colors hover:bg-secondary">{m.order}<ArrowUpRight className="size-4" /></Link>
            </li>)}
          </ul>
        </Reveal>}
      </div>
    </section>
  );
}
