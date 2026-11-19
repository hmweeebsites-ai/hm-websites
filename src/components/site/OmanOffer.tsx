import { Link } from "@tanstack/react-router";
import { Reveal } from "./Reveal";
import { useLang } from "@/lib/i18n";
import { BASE_PRICE, OMAN_OFFER, omanOfferPrice } from "@/lib/pricing";
import flags from "@/assets/uae-oman-flags.jpg.asset.json";

const copy = {
  ar: {
    title: "عُمان وأهلها على العين والرأس 🇴🇲",
    body: "احتفاءً باليوم الوطني العُماني، نهدي أهلنا في سلطنة عُمان خصماً خاصاً بنسبة 20% على باقة تصميم المواقع!",
    badge: "ثلاثة أيام فقط",
    off: "خصم",
    pkg: "باقة الموقع",
    cta: "خصص موقعك الآن",
    note: "الخصم على باقة الموقع الأساسية فقط، ولا يشمل الخدمات الإضافية أو الاشتراك أو تكلفة الدومين.",
    aed: (n: number) => `${n} درهم`,
    alt: "علما الإمارات وعُمان",
  },
  en: {
    title: "Celebrating Oman and Its People! 🇴🇲",
    body: "In celebration of Oman's National Day, HM.websites is delighted to offer our Omani customers an exclusive 20% OFF website design packages!",
    badge: "3 Days Only",
    off: "OFF",
    pkg: "Website package",
    cta: "Customize Your Website",
    note: "Discount applies to the base website package only. Additional services, subscription and domain fees are not included.",
    aed: (n: number) => `AED ${n}`,
    alt: "UAE and Oman flags",
  },
};

export function OmanOffer() {
  const { lang } = useLang();
  const c = copy[lang];
  return (
    <section aria-label={c.title} className="mx-auto max-w-[1440px] px-6 py-12 md:px-10">
      <Reveal>
        <div className="relative grid overflow-hidden border border-border bg-card md:grid-cols-12">
          <div className="absolute inset-x-0 top-0 flex h-1.5"><span className="flex-1 bg-oman-red" /><span className="flex-1 bg-background" /><span className="flex-1 bg-oman-green" /></div>
          <div className="md:col-span-5">
            <img src={flags.url} alt={c.alt} className="h-56 w-full object-cover md:h-full" loading="lazy" />
          </div>
          <div className="flex flex-col gap-6 p-6 md:col-span-7 md:p-10">
            <span className="eyebrow w-fit border border-oman-red px-3 py-1 text-oman-red">{c.badge}</span>
            <h2 className="display text-4xl md:text-5xl">{c.title}</h2>
            <div className="flex flex-wrap items-end gap-6">
              <p className="display text-7xl leading-none text-oman-red md:text-8xl">{OMAN_OFFER.percent}%<span className="ms-2 text-3xl text-oman-green">{c.off}</span></p>
              <p className="text-muted-foreground">{c.pkg}<br />
                <span className="line-through">{c.aed(BASE_PRICE)}</span> <span className="display text-3xl text-foreground">{c.aed(omanOfferPrice())}</span>
              </p>
            </div>
            <p className="max-w-xl text-lg text-muted-foreground">{c.body}</p>
            <div className="flex flex-wrap items-center gap-4">
              <Link to="/customize" className="eyebrow bg-oman-green px-8 py-4 text-primary-foreground transition-opacity hover:opacity-85">{c.cta}</Link>
            </div>
            <p className="text-xs text-muted-foreground">{c.note}</p>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
