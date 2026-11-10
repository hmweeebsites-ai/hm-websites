import { Link } from "@tanstack/react-router";
import { Check } from "lucide-react";
import { Reveal } from "./Reveal";
import { useLang } from "@/lib/i18n";
import { whatsappLink } from "@/lib/contact";

function Price({ price, note }: { price: string; note: string }) {
  return <div className="mt-6"><p className="display text-6xl md:text-7xl">{price}</p><p className="eyebrow mt-3 text-muted-foreground">{note}</p></div>;
}

export function Pricing() {
  const { t } = useLang();
  const p = t.pricing;
  const card = "flex flex-col border border-border bg-background p-8 md:p-10";
  return (
    <section id="pricing" className="mx-auto max-w-[1440px] px-6 py-28 md:px-10 md:py-40">
      <Reveal className="mb-20 grid gap-8 border-b border-border pb-10 md:grid-cols-12">
        <p className="eyebrow text-muted-foreground md:col-span-3">{p.eyebrow}</p>
        <div className="md:col-span-9">
          <h2 className="display text-6xl md:text-8xl">{p.title1} <span className="italic">{p.title2}</span></h2>
          <p className="mt-6 max-w-xl text-lg text-muted-foreground">{p.desc}</p>
        </div>
      </Reveal>
      <div className="grid gap-6 lg:grid-cols-12">
        <Reveal className="lg:col-span-6">
          <div className="flex h-full flex-col bg-ink p-8 text-ink-foreground md:p-12">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="eyebrow text-ink-muted">{p.main.label}</span>
              <span className="eyebrow border border-ink-foreground px-3 py-1.5">{p.main.badge}</span>
            </div>
            <h3 className="display mt-10 text-4xl md:text-5xl">{p.main.name}</h3>
            <div className="mt-6"><p className="display text-7xl md:text-[7rem]">{p.main.price}</p><p className="eyebrow mt-3 text-ink-muted">{p.main.note}</p></div>
            <ul className="mt-10 flex-1 space-y-4 border-t border-ink-border pt-8">
              {p.main.items.map((s) => <li key={s} className="flex gap-3"><Check className="mt-1 size-4 shrink-0" />{s}</li>)}
            </ul>
            <div className="mt-10 flex flex-wrap gap-4">
              <a href={whatsappLink(`${p.start} — ${p.main.name} (${p.main.price})`)} target="_blank" rel="noreferrer" className="eyebrow bg-ink-foreground px-8 py-4 text-ink transition-opacity hover:opacity-80">{p.start}</a>
              <Link to="/contact" className="eyebrow border border-ink-foreground px-8 py-4 transition-colors hover:bg-ink-foreground hover:text-ink">{p.contact}</Link>
            </div>
          </div>
        </Reveal>
        <div className="grid gap-6 lg:col-span-6">
          <Reveal className={card}>
            <span className="eyebrow text-muted-foreground">{p.ziina.label}</span>
            <div className="flex flex-wrap items-end justify-between gap-4"><h3 className="display mt-6 text-3xl md:text-4xl">{p.ziina.name}</h3><Price price={p.ziina.price} note={p.ziina.note} /></div>
            <p className="mt-6 text-muted-foreground">{p.ziina.desc}</p>
            <p className="mt-4 text-xs text-muted-foreground">{p.ziina.fine}</p>
          </Reveal>
          <Reveal className={card} delay={80}>
            <span className="eyebrow text-muted-foreground">{p.domain.label}</span>
            <div className="flex flex-wrap items-end justify-between gap-4"><h3 className="display mt-6 text-3xl md:text-4xl">{p.domain.name}</h3><div className="mt-6"><p className="display text-3xl md:text-4xl">{p.domain.price}</p><p className="eyebrow mt-3 text-muted-foreground">{p.domain.note}</p></div></div>
            <p className="mt-6 text-muted-foreground">{p.domain.desc}</p>
            <p dir="ltr" className="mt-4 text-start text-sm text-muted-foreground">{p.domain.examples}</p>
          </Reveal>
          <Reveal className={card} delay={160}>
            <span className="eyebrow text-muted-foreground">{p.maint.label}</span>
            <div className="flex flex-wrap items-end justify-between gap-4"><h3 className="display mt-6 text-3xl md:text-4xl">{p.maint.name}</h3><Price price={p.maint.price} note={p.maint.note} /></div>
            <ul className="mt-6 space-y-2 text-muted-foreground">
              {p.maint.items.map((s) => <li key={s} className="flex gap-3"><Check className="mt-1 size-4 shrink-0 text-foreground" />{s}</li>)}
            </ul>
            <p className="mt-4 text-xs text-muted-foreground">{p.maint.fine}</p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
