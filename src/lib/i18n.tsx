import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { en, ar, type Dict } from "./translations";

export type Lang = "en" | "ar";
const KEY = "hm-lang";
const Ctx = createContext<{ lang: Lang; t: Dict; setLang: (l: Lang) => void }>({ lang: "ar", t: ar, setLang: () => {} });

/** Language state (Arabic default), remembered in localStorage and applied to <html dir/lang>. */
export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("ar");
  useEffect(() => {
    if (localStorage.getItem(KEY) === "en") setLangState("en");
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  }, [lang]);
  const setLang = (l: Lang) => { localStorage.setItem(KEY, l); setLangState(l); };
  return <Ctx.Provider value={{ lang, t: lang === "ar" ? ar : en, setLang }}>{children}</Ctx.Provider>;
}
export const useLang = () => useContext(Ctx);

export function LanguageSwitch({ className = "" }: { className?: string }) {
  const { lang, setLang } = useLang();
  return (
    <div className={`eyebrow flex items-center gap-2 ${className}`} role="group" aria-label="Language">
      {(["ar", "en"] as const).map((l, i) => (
        <span key={l} className="flex items-center gap-2">
          {i > 0 && <span className="text-muted-foreground">/</span>}
          <button onClick={() => setLang(l)} aria-pressed={lang === l}
            className={lang === l ? "text-foreground" : "text-muted-foreground hover:text-foreground"}>
            {l === "en" ? "English" : "العربية"}
          </button>
        </span>
      ))}
    </div>
  );
}
