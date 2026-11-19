import { ShieldCheck } from "lucide-react";
import { en, ar } from "@/lib/translations";
import { useLang } from "@/lib/i18n";

function Column({ d, lang }: { d: typeof en.policy; lang: "en" | "ar" }) {
  return (
    <div lang={lang} dir={lang === "ar" ? "rtl" : "ltr"} className="text-start">
      <h3 className="display text-3xl md:text-4xl">{d.title}</h3>
      <ul className="mt-6 space-y-3 text-muted-foreground">
        {d.lines.map((l, i) => <li key={l} className={i === d.lines.length - 1 ? "text-foreground" : ""}>{l}</li>)}
      </ul>
      <div className="mt-6 border-s-2 border-foreground ps-4">
        <p className="eyebrow">{d.depositTitle}</p>
        {d.deposit.map((l) => <p key={l} className="mt-2 text-sm text-muted-foreground">{l}</p>)}
      </div>
    </div>
  );
}

/** Payment policy shown in BOTH languages, current language first. */
export function PaymentPolicy({ className = "" }: { className?: string }) {
  const { lang } = useLang();
  const cols = lang === "ar" ? [["ar", ar], ["en", en]] as const : [["en", en], ["ar", ar]] as const;
  return (
    <section aria-label={lang === "ar" ? ar.policy.title : en.policy.title} className={`border border-foreground bg-secondary/40 p-8 md:p-12 ${className}`}>
      <ShieldCheck className="mb-6 size-7" />
      <div className="grid gap-10 md:grid-cols-2 md:divide-x md:divide-border rtl:md:divide-x-reverse">
        {cols.map(([l, d], i) => <div key={l} className={i ? "md:ps-10" : "md:pe-10"}><Column d={d.policy} lang={l} /></div>)}
      </div>
    </section>
  );
}
