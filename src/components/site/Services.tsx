import { Reveal } from "./Reveal";
import { useLang } from "@/lib/i18n";
export function Services() {
  const { t } = useLang();
  return (
    <section className="mx-auto max-w-[1440px] px-6 py-28 md:px-10 md:py-40">
      <div className="grid gap-12 md:grid-cols-12">
        <p className="eyebrow text-muted-foreground md:col-span-3">{t.services.eyebrow}</p>
        <ul className="md:col-span-9">
          {t.services.list.map((s, i) => (
            <Reveal key={i} delay={i * 60}>
              <li className="group flex items-baseline justify-between gap-6 border-t border-border py-7 transition-all duration-500 last:border-b hover:ps-4">
                <span className="display text-4xl transition-colors md:text-6xl group-hover:italic">{s}</span>
                <span className="eyebrow text-muted-foreground">{String(i + 1).padStart(2, "0")}</span>
              </li>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
