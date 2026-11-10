import { Reveal } from "./Reveal";
import { useLang } from "@/lib/i18n";
export function AboutBlock() {
  const { t } = useLang();
  return (
    <section className="mx-auto max-w-[1440px] px-6 py-28 md:px-10 md:py-40">
      <div className="grid gap-12 md:grid-cols-12">
        <p className="eyebrow text-muted-foreground md:col-span-3">{t.about.eyebrow}</p>
        <div className="md:col-span-9">
          <Reveal><h2 className="display text-6xl md:text-[8rem]">{t.about.title1} <span className="italic">{t.about.title2}</span></h2></Reveal>
          <Reveal delay={150}>
            <p className="mt-12 max-w-2xl text-xl leading-relaxed text-muted-foreground md:ms-auto md:text-2xl">{t.about.desc}</p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
