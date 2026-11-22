import { Scale } from "lucide-react";
import { en, ar } from "@/lib/translations";
import { useLang } from "@/lib/i18n";

function Column({ d, lang }: { d: typeof en.terms; lang: "en" | "ar" }) {
  return (
    <div lang={lang} dir={lang === "ar" ? "rtl" : "ltr"} className="text-start">
      <h3 className="display text-3xl">{d.clientTitle}</h3>
      <ul className="mt-4 list-disc space-y-2 ps-5 text-muted-foreground">{d.client.map((l) => <li key={l}>{l}</li>)}</ul>
      <h3 className="display mt-8 text-3xl">{d.payTitle}</h3>
      <ul className="mt-4 list-disc space-y-2 ps-5 text-muted-foreground">{d.pay.map((l) => <li key={l}>{l}</li>)}</ul>
      <div role="note" className="mt-8 border-s-4 border-destructive bg-destructive/5 p-5">
        <p className="eyebrow font-bold text-destructive">{d.warnTitle}</p>
        <ul className="mt-3 space-y-3">{d.warn.map((l) => <li key={l} className="text-lg font-bold leading-snug text-destructive">{l}</li>)}</ul>
      </div>
    </div>
  );
}

/** Client obligations, delay, payment & ownership terms in BOTH languages, current language first. */
export function ClientTerms({ className = "" }: { className?: string }) {
  const { lang } = useLang();
  const cols = lang === "ar" ? [["ar", ar], ["en", en]] as const : [["en", en], ["ar", ar]] as const;
  return (
    <section aria-label={lang === "ar" ? ar.terms.payTitle : en.terms.payTitle} className={`@container border border-foreground bg-secondary/40 p-8 md:p-12 ${className}`}>
      <Scale className="mb-6 size-7" />
      <div className="grid gap-10 @4xl:grid-cols-2 @4xl:divide-x @4xl:divide-border rtl:@4xl:divide-x-reverse">
        {cols.map(([l, d], i) => <div key={l} className={i ? "@4xl:ps-10" : "@4xl:pe-10"}><Column d={d.terms} lang={l} /></div>)}
      </div>
    </section>
  );
}
