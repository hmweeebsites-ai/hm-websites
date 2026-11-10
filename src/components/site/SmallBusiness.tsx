import { Reveal } from "./Reveal";
import { useLang } from "@/lib/i18n";
export function SmallBusiness() {
  const { t } = useLang();
  return (
    <section className="border-y border-border bg-card">
      <div className="mx-auto grid max-w-[1440px] gap-12 px-6 py-28 md:grid-cols-12 md:px-10 md:py-36">
        <p className="eyebrow text-muted-foreground md:col-span-3">{t.small.eyebrow}</p>
        <div className="md:col-span-9">
          <Reveal><h2 className="display text-5xl md:text-7xl">{t.small.title1} <span className="italic">{t.small.title2}</span></h2></Reveal>
          <Reveal delay={120}><p className="mt-8 max-w-2xl text-lg leading-relaxed text-muted-foreground">{t.small.desc}</p></Reveal>
          <ul className="mt-14 grid gap-x-10 sm:grid-cols-2">
            {t.small.items.map((s, i) => (
              <Reveal key={i} delay={i * 60}>
                <li className="flex items-baseline gap-4 border-t border-border py-5 text-lg">
                  <span className="eyebrow text-muted-foreground">{String(i + 1).padStart(2, "0")}</span>{s}
                </li>
              </Reveal>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
