import { Link } from "@tanstack/react-router";
import { nav } from "./Header";
import { contact, whatsappLink } from "@/lib/contact";
import { useContactSettings } from "@/lib/contact-query";
import { useLang } from "@/lib/i18n";

export function Footer() {
  const { t } = useLang();
  const settings = useContactSettings();
  return (
    <footer className="bg-ink text-ink-foreground">
      <div className="mx-auto max-w-[1440px] px-6 py-20 md:px-10">
        <p dir="ltr" className="display text-[18vw] leading-none md:text-[12vw]">HM<span className="italic">.websites</span></p>
        <div className="mt-16 grid gap-10 border-t border-ink-border pt-10 md:grid-cols-3">
          <nav className="flex flex-col gap-3">
            {nav.map((n) => <Link key={n.to} to={n.to} className="link-line w-fit text-sm">{t.nav[n.key]}</Link>)}
          </nav>
          <div className="flex flex-col gap-3 text-sm">
            <a className="link-line w-fit" href={whatsappLink(undefined, settings.whatsapp)} target="_blank" rel="noreferrer">WhatsApp</a>
            <a className="link-line w-fit" href={`mailto:${contact.email}`}>{contact.email}</a>
            {settings.instagram
              ? <a className="link-line w-fit" href={settings.instagram} target="_blank" rel="noreferrer">Instagram</a>
              : <span className="text-ink-muted">{t.footer.igSoon}</span>}
          </div>
          <p className="text-sm text-ink-muted md:text-end">© {new Date().getFullYear()} HM.websites. {t.footer.rights}</p>
        </div>
      </div>
    </footer>
  );
}
