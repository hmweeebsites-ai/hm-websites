import { PackageCards } from "./PackageCards";
import { useLang } from "@/lib/i18n";
export function Pricing() {
  const { t } = useLang(); const c = t.packages;
  return <section id="pricing" className="border-y border-border/60 bg-package-surface">
    <div className="mx-auto max-w-[1440px] px-6 py-20 md:px-10 md:py-28">
      <header className="mb-14 max-w-3xl"><p className="eyebrow text-primary">{c.eyebrow}</p><h2 className="display mt-5 text-5xl md:text-7xl">{c.title}</h2><p className="mt-5 max-w-xl text-muted-foreground">{c.desc}</p></header>
      <h2 className="mb-6 text-lg font-semibold">{c.website}</h2><PackageCards service="website" />
      <h2 className="mb-6 mt-16 text-lg font-semibold">{c.menu}</h2><PackageCards service="menu" />
    </div>
  </section>;
}
