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
import acai from "@/assets/work/acai-bowl-atelier.jpg";
import hama from "@/assets/work/hama-bowl-and-bloom.jpg";
import hergo from "@/assets/work/hergo.jpg";
import caseblock from "@/assets/work/caseblock.jpg";
import jaChoco from "@/assets/work/ja-chocolicious.jpg";
import aldr3 from "@/assets/work/aldr3.jpg";
import strawberry from "@/assets/work/strawberry-boutique.jpg";
import sawsan from "@/assets/work/sawsan-accessories.jpg";
import dessertUae from "@/assets/work/dessert-uae.jpg";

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
  { slug: "acai-bowl-atelier", group: "menu", name: "Acai Bowl Atelier", url: "https://acai-bowl-atelier.lovable.app", category: "Demo · Acai Ordering", image: acai,
    description: "A build-your-own acai bowl ordering demo.",
    overview: "A demo ordering experience by HM.websites: build your own acai bowl with fresh fruit, granola and sauces." },
  { slug: "hama-bowl-and-bloom", group: "menu", name: "Hama Bowl & Bloom", url: "https://hama-bowl-and-bloom.lovable.app", category: "Demo · Specialty Café", image: hama,
    description: "A luxury café experience demo.",
    overview: "A demo café experience by HM.websites: specialty coffee, golden pastries and acai bowls you design yourself." },
  { slug: "hergo", group: "store", name: "Hergo", url: "https://hergo.online", category: "Multi-brand Store", image: hergo,
    description: "A multi-brand online store for independent brands.",
    overview: "Hand-painted bags, mugs, phone cases and more from independent brands, with one cart and one checkout." },
  { slug: "caseblock", group: "store", name: "CaseBlock", url: "https://caseblock.lovable.app", category: "Phone Cases", image: caseblock,
    description: "Build-your-own brick phone cases in the UAE.",
    overview: "Customisable brick-style phone cases: pick a design and order on WhatsApp, with delivery to all Emirates." },
  { slug: "ja-chocolicious", group: "store", name: "JA Chocolicious", url: "https://jachocolicious.com", category: "Chocolate & Gifts", image: jaChoco,
    description: "Handmade chocolate boxes from an Emirati home.",
    overview: "Handmade chocolate boxes and trays made in the UAE, with a collection to browse and order online." },
  { slug: "aldr3", group: "store", name: "ALDR3", url: "https://aldr3.ae", category: "Personalised Design", image: aldr3,
    description: "Thoughtful design, made personal.",
    overview: "Thoughtfully designed pieces with a personal touch, and a first look at the upcoming collection." },
  { slug: "strawberry-boutique", group: "store", name: "Strawberry Boutique", url: "https://strawberry-boutique.lovable.app", category: "Accessories", image: strawberry,
    description: "A women's accessories store in Libya.",
    overview: "Rings, sets, earrings, necklaces and bracelets, with delivery to all Libyan cities and cash on delivery." },
  { slug: "sawsan-accessories", group: "store", name: "Sawsan Accessories", url: "https://sawsan-accessories.lovable.app", category: "Accessories", image: sawsan,
    description: "An accessories store in Tripoli, Libya.",
    overview: "Sawsan Accessories in Tripoli: a touch of elegance, with delivery across Libya." },
  { slug: "dessert-uae", group: "store", name: "Dessert UAE", url: "https://dessert-uae.lovable.app", category: "Desserts", image: dessertUae,
    description: "Order desserts online from Ras Al Khaimah.",
    overview: "Cheesecakes, truffles, cupcakes, tiramisu and savoury platters from Dessert UAE in Ras Al Khaimah." },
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
  "acai-bowl-atelier": { category: "عرض تجريبي · طلب أساي", description: "عرض تجريبي لطلب وعاء أساي حسب اختيارك.", overview: "تجربة طلب تجريبية من HM.websites: كوّن وعاء الأساي بالفواكه الطازجة والجرانولا والصوصات." },
  "hama-bowl-and-bloom": { category: "عرض تجريبي · مقهى مختص", description: "عرض تجريبي لتجربة مقهى فاخرة.", overview: "تجربة مقهى تجريبية من HM.websites: قهوة مختصة ومعجنات ذهبية وأوعية أساي تصممها بنفسك." },
  "hergo": { category: "متجر متعدد العلامات", description: "متجر إلكتروني يجمع علامات مستقلة في مكان واحد.", overview: "حقائب مرسومة يدوياً وأكواب وأغطية هواتف وغيرها من علامات مستقلة، بسلة واحدة ودفع واحد." },
  "caseblock": { category: "أغطية هواتف", description: "أغطية هواتف بنمط المكعبات تركّبها بنفسك في الإمارات.", overview: "أغطية هواتف بنمط المكعبات قابلة للتخصيص: اختر التصميم واطلب عبر واتساب، مع توصيل لكل الإمارات." },
  "ja-chocolicious": { category: "شوكولاتة وهدايا", description: "علب شوكولاتة مصنوعة يدوياً من بيت إماراتي.", overview: "علب وصواني شوكولاتة مصنوعة يدوياً في الإمارات، مع تشكيلة للتصفح والطلب أونلاين." },
  "aldr3": { category: "تصميم شخصي", description: "تصميم مدروس بلمسة شخصية.", overview: "قطع مصممة بعناية بلمستك الشخصية، مع نظرة أولى على التشكيلة القادمة." },
  "strawberry-boutique": { category: "إكسسوارات", description: "متجر إكسسوارات نسائية في ليبيا.", overview: "خواتم وأطقم وحلقان وسلاسل وأساور، مع توصيل لجميع المدن الليبية والدفع عند الاستلام." },
  "sawsan-accessories": { category: "إكسسوارات", description: "متجر إكسسوارات في طرابلس، ليبيا.", overview: "إكسسوارات سوسن في طرابلس: لمسة من الأناقة، مع التوصيل لجميع أنحاء ليبيا." },
  "dessert-uae": { category: "حلويات", description: "اطلب الحلويات أونلاين من رأس الخيمة.", overview: "تشيز كيك وترافلز وكب كيك وتراميسو وبوكسات الموالح من ديزرت الإمارات في رأس الخيمة." },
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
 // Saved positions come first in their saved order; projects without one keep their default place after them.
 const position=(slug:string,i:number)=>{const o=config.portfolio[slug]?.["order"];return typeof o==="number"?o:1000+i;};
 return [...bySlug.values()].map((p,i)=>({p,at:position(p.slug,i)})).sort((a,b)=>a.at-b.at).map(({p})=>{const v=config.portfolio[p.slug];const ar=projectsAr[p.slug];return lang==="ar"?{...p,category:typeof v?.["category_ar"]==="string"?v["category_ar"]:ar?.category??p.category,description:typeof v?.["description_ar"]==="string"?v["description_ar"]:ar?.description??p.description,overview:typeof v?.["overview_ar"]==="string"?v["overview_ar"]:ar?.overview??p.overview}:p;});
}
