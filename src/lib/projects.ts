import type { AgencyConfig } from "./agency";
import nuArt from "@/assets/work/nu-art.jpg";
import eliite from "@/assets/work/eliite.jpg";
import uniqueDose from "@/assets/work/unique-dose.jpg";
import scooopd from "@/assets/work/scooopd.jpg";
import solo from "@/assets/work/solo.jpg";
import lettera from "@/assets/work/lettera.jpg";
import granola from "@/assets/work/granola-store.jpg";
import olivier from "@/assets/work/olivier.jpg";
import saleh from "@/assets/work/saleh-3d.jpg";
import dot from "@/assets/work/dot-perfume.jpg";
import misto from "@/assets/work/misto.jpg";
import mivara from "@/assets/work/mivara.jpg";
import enduro from "@/assets/work/enduro.jpg";

export type ProjectGroup = "store" | "business" | "menu" | "other";
export const PROJECT_GROUPS: ProjectGroup[] = ["store", "business", "menu", "other"];

export type Project = {
  slug: string;
  name: string;
  url: string;
  category: string;
  /** Portfolio filter group, based on what the site actually does. */
  group: ProjectGroup;
  description: string;
  overview: string;
  image: string;
};

/** All portfolio projects. Edit here; every page reads from this list. Images are screenshots of the live sites. */
export const projects: Project[] = [
  { slug: "nu-art", group: "store", name: "NU ART", url: "https://nu-arts.lovable.app", category: "Art & Creative", image: nuArt,
    description: "A bold, colour-led storefront for an art brand.",
    overview: "A striking red identity carried through a playful, region-aware ordering experience built for an art and creative brand." },
  { slug: "eliite", group: "business", name: "èliite", url: "https://byeliite.ae", category: "Beauty & Lifestyle", image: eliite,
    description: "A warm, elegant presence for a beauty and lifestyle label.",
    overview: "Deep burgundy tones, bilingual typography and rich imagery create a refined digital home for a beauty and lifestyle brand." },
  { slug: "unique-dose", group: "store", name: "UNIQUE DOSE", url: "https://uniquedose.store", category: "E-commerce", image: uniqueDose,
    description: "A cheerful online menu and store with an editorial touch.",
    overview: "Soft cream tones and script headlines frame a clear, category-led shopping experience." },
  { slug: "scooopd", group: "store", name: "SCOOOPD", url: "https://scooopd.lovable.app", category: "Desserts & Food", image: scooopd,
    description: "A clean, product-first dessert shop.",
    overview: "A confident black-and-white layout that lets the desserts lead, with fast add-to-cart ordering." },
  { slug: "solo", group: "store", name: "SOLO", url: "https://solo-perfumes.store", category: "Fragrance & E-commerce", image: solo,
    description: "A cinematic, dark-luxury fragrance store.",
    overview: "Gold on black, glowing emblem and a theatrical opening set the tone for a premium perfume brand." },
  { slug: "lettera", group: "menu", name: "LETTERA", url: "https://letteraae.shop", category: "Café & Lifestyle", image: lettera,
    description: "An illustrated, story-driven café menu.",
    overview: "Hand-drawn illustration and deep green tones bring a café's personality into a beautifully simple digital menu." },
  { slug: "granola-store", group: "store", name: "GRANOLA STORE", url: "https://granola-store5.lovable.app", category: "E-commerce", image: granola,
    description: "A calm, airy store for everyday granola.",
    overview: "Gentle neutrals, generous space and soft photography create a friendly shopping journey." },
  { slug: "olivier", group: "menu", name: "OLIVIER", url: "https://olivier-menu.lovable.app", category: "Restaurant", image: olivier,
    description: "A rich, photographic restaurant menu.",
    overview: "Full-bleed food photography and bilingual titles give a restaurant an inviting, appetite-led menu." },
  { slug: "saleh-3d", group: "business", name: "SALEH 3D", url: "https://saleh-3d.lovable.app", category: "3D Design & Technology", image: saleh,
    description: "A catalogue for custom 3D-printed pieces.",
    overview: "A clear, browsable catalogue that showcases personalised 3D-printed products by category." },
  { slug: "dot-perfume", group: "other", name: "DOT PERFUME", url: "https://dot-perfume.lovable.app", category: "Fragrance", image: dot,
    description: "A theatrical, moody fragrance showcase.",
    overview: "A stage-curtain reveal and dark palette present each fragrance as the star of the show." },
  { slug: "misto", group: "menu", name: "MISTO", url: "https://misto-menu.lovable.app", category: "Café & Restaurant", image: misto,
    description: "A playful, high-energy café menu.",
    overview: "Olive green, bright accents and confident type give a specialty coffee spot a fun, memorable menu." },
  { slug: "mivara", group: "store", name: "MIVARA", url: "https://mivara-store.lovable.app", category: "Art & E-commerce", image: mivara,
    description: "A gallery-like store for handmade art pieces.",
    overview: "Arched frames, quiet whitespace and elegant Arabic type turn a handmade art shop into a gallery." },
  { slug: "enduro", group: "store", name: "ENDURO.AE", url: "https://enduroaee.com", category: "Sports & E-commerce", image: enduro,
    description: "A bold, rider-focused sports eyewear store.",
    overview: "High-contrast typography, rider photography and a streamlined shop bring performance eyewear and order tracking together for UAE riders." },
];

export const getProject = (slug: string) => projects.find((p) => p.slug === slug);

/** Arabic copy per project, keyed by slug. */
export const projectsAr: Record<string, { category: string; description: string; overview: string }> = {
  "nu-art": { category: "فن وإبداع", description: "متجر جريء بألوان لافتة لبراند فني.", overview: "هوية حمراء لافتة تمتد عبر تجربة طلب مرحة تراعي المنطقة، مصممة لبراند فني وإبداعي." },
  eliite: { category: "جمال وأسلوب حياة", description: "حضور دافئ وأنيق لبراند جمال وأسلوب حياة.", overview: "درجات العنابي العميقة وخطوط بلغتين وصور غنية تصنع بيتاً رقمياً راقياً لبراند جمال وأسلوب حياة." },
  "unique-dose": { category: "تجارة إلكترونية", description: "منيو ومتجر إلكتروني مبهج بلمسة تحريرية.", overview: "درجات الكريمي الناعمة وعناوين بخط اليد تؤطر تجربة تسوق واضحة حسب الفئات." },
  scooopd: { category: "حلويات وأطعمة", description: "متجر حلويات نظيف يضع المنتج أولاً.", overview: "تصميم واثق بالأبيض والأسود يخلي الحلويات هي البطل، مع إضافة سريعة للسلة." },
  solo: { category: "عطور وتجارة إلكترونية", description: "متجر عطور فاخر بطابع سينمائي داكن.", overview: "ذهبي على أسود وشعار متوهج وافتتاحية مسرحية تحدد طابع براند عطور فاخر." },
  lettera: { category: "مقهى وأسلوب حياة", description: "منيو مقهى مرسوم يحكي قصة.", overview: "رسومات يدوية ودرجات أخضر عميقة تنقل شخصية المقهى إلى منيو رقمي بسيط وجميل." },
  "granola-store": { category: "تجارة إلكترونية", description: "متجر هادئ ومريح للجرانولا اليومية.", overview: "ألوان محايدة هادئة ومساحات واسعة وتصوير ناعم لرحلة تسوق ودودة." },
  olivier: { category: "مطعم", description: "منيو مطعم غني بالصور.", overview: "صور أطباق بعرض كامل وعناوين بلغتين تمنح المطعم منيو جذاب يفتح الشهية." },
  "saleh-3d": { category: "تصميم ثلاثي الأبعاد وتقنية", description: "كتالوج لقطع مطبوعة بتقنية ثلاثية الأبعاد حسب الطلب.", overview: "كتالوج واضح وسهل التصفح يعرض منتجات مطبوعة ثلاثية الأبعاد مخصصة حسب الفئة." },
  "dot-perfume": { category: "عطور", description: "عرض عطور مسرحي بأجواء داكنة.", overview: "كشف بستارة مسرح وألوان داكنة يقدّم كل عطر كنجم العرض." },
  misto: { category: "مقهى ومطعم", description: "منيو مقهى مرح ومليء بالطاقة.", overview: "أخضر زيتوني ولمسات مشرقة وخطوط واثقة تمنح مقهى قهوة مختصة منيو ممتع لا يُنسى." },
  mivara: { category: "فن وتجارة إلكترونية", description: "متجر بطابع معرض لقطع فنية يدوية.", overview: "إطارات مقوسة ومساحات بيضاء هادئة وخط عربي أنيق تحوّل متجر فن يدوي إلى معرض." },
  enduro: { category: "رياضة وتجارة إلكترونية", description: "متجر جريء لنظارات رياضية مصممة للفرسان.", overview: "خطوط عالية التباين وصور للفرسان وتجربة تسوق سلسة تجمع النظارات الرياضية وتتبع الطلبات لفرسان الإمارات." },
};

/** Project with category/description/overview in the requested language. */
export const localize = (p: Project, lang: "en" | "ar"): Project => (lang === "ar" && projectsAr[p.slug] ? { ...p, ...projectsAr[p.slug] } : p);

export function configuredProjects(config:AgencyConfig,lang:"ar"|"en"="en"):Project[]{
 const bySlug=new Map(projects.map(p=>[p.slug,p]));
 for(const [slug,v] of Object.entries(config.portfolio)){
  if(v["enabled"]===false){bySlug.delete(slug);continue;}
  const old=bySlug.get(slug);
  const str=(key:string,fallback="")=>typeof v[key]==="string"?v[key]:fallback;
  bySlug.set(slug,{slug,name:str("name",old?.name),url:str("url",old?.url),group:(str("group",old?.group??"other")) as Project["group"],image:str("image",old?.image),category:str("category",old?.category),description:str("description",old?.description),overview:str("overview",old?.overview)});
 }
 return [...bySlug.values()].map(p=>{const v=config.portfolio[p.slug];const ar=projectsAr[p.slug];return lang==="ar"?{...p,category:typeof v?.["category_ar"]==="string"?v["category_ar"]:ar?.category??p.category,description:typeof v?.["description_ar"]==="string"?v["description_ar"]:ar?.description??p.description,overview:typeof v?.["overview_ar"]==="string"?v["overview_ar"]:ar?.overview??p.overview}:p;});
}
