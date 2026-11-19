import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { Wordmark } from "./Wordmark";
import { useLang, LanguageSwitch } from "@/lib/i18n";

export const nav = [
  { to: "/", key: "home" },
  { to: "/work", key: "work" },
  { to: "/pricing", key: "pricing" },
  { to: "/about", key: "about" },
  { to: "/customize", key: "customize" },
  { to: "/contact", key: "contact" },
] as const;

export function Header() {
  const [open, setOpen] = useState(false);
  const { t } = useLang();
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-border/60 bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-6 md:px-10">
        <Wordmark />
        <nav className="hidden gap-10 md:flex">
          {nav.map((n) => (
            <Link key={n.to} to={n.to} activeOptions={{ exact: n.to === "/" }}
              className="eyebrow link-line pb-1 text-muted-foreground transition-colors hover:text-foreground data-[status=active]:text-foreground">
              {t.nav[n.key]}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-6">
          <LanguageSwitch />
          <button className="md:hidden" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}>
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>
      {open && (
        <nav className="border-t border-border bg-background px-6 py-8 md:hidden">
          {nav.map((n) => (
            <Link key={n.to} to={n.to} onClick={() => setOpen(false)} className="display block py-2 text-4xl">
              {t.nav[n.key]}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
