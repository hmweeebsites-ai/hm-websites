import { Link } from "@tanstack/react-router";
import { Reveal } from "./Reveal";
import { PaymentPolicy } from "./PaymentPolicy";
import { ClientTerms } from "./ClientTerms";
import { useLang } from "@/lib/i18n";
import { BASE_PRICE, SERVICES, ADMIN_OPTIONS } from "@/lib/pricing";

export function Pricing() {
  const { t } = useLang();
  const p = t.pricing, c = t.customize;
  const Row = ({ name, price, note }: { name: string; price: string; note?: string | undefined }) => (
    <li className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border py-4">
      <span>{name}{note && <span className="block text-xs text-muted-foreground">{note}</span>}</span>
      <span className="display text-2xl">{price}</span>
    </li>
  );
  return (
    <section id="pricing" className="mx-auto max-w-[1440px] px-6 py-28 md:px-10 md:py-40">
      <Reveal className="mb-16 grid gap-8 border-b border-border pb-10 md:grid-cols-12">
        <p className="eyebrow text-muted-foreground md:col-span-3">{p.eyebrow}</p>
        <div className="md:col-span-9">
          <h2 className="display text-6xl md:text-8xl">{p.title1} <span className="italic">{p.title2}</span></h2>
          <p className="mt-6 max-w-xl text-lg text-muted-foreground">{p.desc}</p>
        </div>
      </Reveal>
      <div className="grid gap-6 lg:grid-cols-12">
        <Reveal className="lg:col-span-5">
          <div className="flex h-full flex-col bg-ink p-8 text-ink-foreground md:p-12">
            <span className="eyebrow text-ink-muted">{p.base}</span>
            <h3 className="display mt-8 text-4xl">{c.baseName}</h3>
            <p className="display mt-6 text-7xl md:text-[7rem]">{c.aed(BASE_PRICE)}</p>
            <div className="mt-8 border-t border-ink-border pt-6">
              <p className="eyebrow text-ink-muted">{p.sub}</p>
              <p className="mt-2">{p.subNote}</p>
            </div>
            <div className="mt-auto flex flex-wrap gap-4 pt-10">
              <Link to="/customize" className="eyebrow bg-ink-foreground px-8 py-4 text-ink transition-opacity hover:opacity-80">{p.start}</Link>
              <Link to="/contact" className="eyebrow border border-ink-foreground px-8 py-4 transition-colors hover:bg-ink-foreground hover:text-ink">{p.contact}</Link>
            </div>
          </div>
        </Reveal>
        <Reveal className="border border-border p-8 md:p-10 lg:col-span-7">
          <p className="eyebrow text-muted-foreground">{p.services}</p>
          <ul className="mt-2">{SERVICES.map((s) => <Row key={s.id} name={c.svc[s.id].name} price={c.aed(s.price)} note={s.id === "domain" ? p.domainNote : undefined} />)}</ul>
          <p className="eyebrow mt-10 text-muted-foreground">{p.admin}</p>
          <ul className="mt-2">{ADMIN_OPTIONS.map((a) => <Row key={a.id} name={c.adm[a.id].name} price={c.aed(a.price)} note={c.adm[a.id].desc} />)}</ul>
        </Reveal>
      </div>
      <Reveal className="mt-16"><PaymentPolicy /></Reveal>
      <Reveal className="mt-6"><ClientTerms /></Reveal>
    </section>
  );
}
