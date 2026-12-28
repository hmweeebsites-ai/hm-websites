import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { applyCopy } from "./agency";
import { useAgency } from "./agency-context";
import { en, ar, type Dict } from "./translations";

export type Lang = "en" | "ar";
const KEY = "hm-lang";
const Ctx = createContext<{ lang: Lang; t: Dict; setLang: (l: Lang) => void }>({ lang: "ar", t: ar, setLang: () => {} });

/** Language state (Arabic default), remembered in localStorage and applied to <html dir/lang>. */
export function LanguageProvider({ children }: { children: ReactNode }) {
  const config = useAgency();
  const [lang, setLangState] = useState<Lang>("ar");
  useEffect(() => {
    if (localStorage.getItem(KEY) === "en") setLangState("en");
    else if(!localStorage.getItem(KEY)&&config.settings.defaultLanguage==="en")setLangState("en");
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  }, [lang]);
  const setLang = (l: Lang) => { localStorage.setItem(KEY, l); setLangState(l); };
  const t = applyCopy(lang === "ar" ? ar : en, config.copy[lang]);
  for(const p of config.packages){const name=lang==="ar"?p.name_ar:p.name_en;const desc=lang==="ar"?p.description_ar:p.description_en;const features=lang==="ar"?p.features_ar:p.features_en;if(name)t.packages.packageNames[p.id]=name;if(desc)t.packages.descriptions[p.id]=desc;if(features)t.packages.features[p.id]=features;}
  return <Ctx.Provider value={{ lang, t, setLang }}>{children}</Ctx.Provider>;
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
