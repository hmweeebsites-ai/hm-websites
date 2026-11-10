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

export type Project = {
  slug: string;
  name: string;
  url: string;
  category: string;
  description: string;
  overview: string;
  image: string;
};

/** All portfolio projects. Edit here; every page reads from this list. Images are screenshots of the live sites. */
export const projects: Project[] = [
  { slug: "nu-art", name: "NU ART", url: "https://nu-arts.lovable.app", category: "Art & Creative", image: nuArt,
    description: "A bold, colour-led storefront for an art brand.",
    overview: "A striking red identity carried through a playful, region-aware ordering experience built for an art and creative brand." },
  { slug: "eliite", name: "èliite", url: "https://byeliite.ae", category: "Beauty & Lifestyle", image: eliite,
    description: "A warm, elegant presence for a beauty and lifestyle label.",
    overview: "Deep burgundy tones, bilingual typography and rich imagery create a refined digital home for a beauty and lifestyle brand." },
  { slug: "unique-dose", name: "UNIQUE DOSE", url: "https://uniquedose.store", category: "E-commerce", image: uniqueDose,
    description: "A cheerful online menu and store with an editorial touch.",
    overview: "Soft cream tones and script headlines frame a clear, category-led shopping experience." },
  { slug: "scooopd", name: "SCOOOPD", url: "https://scooopd.lovable.app", category: "Desserts & Food", image: scooopd,
    description: "A clean, product-first dessert shop.",
    overview: "A confident black-and-white layout that lets the desserts lead, with fast add-to-cart ordering." },
  { slug: "solo", name: "SOLO", url: "https://solo-perfumes.store", category: "Fragrance & E-commerce", image: solo,
    description: "A cinematic, dark-luxury fragrance store.",
    overview: "Gold on black, glowing emblem and a theatrical opening set the tone for a premium perfume brand." },
  { slug: "lettera", name: "LETTERA", url: "https://letteraae.shop", category: "Café & Lifestyle", image: lettera,
    description: "An illustrated, story-driven café menu.",
    overview: "Hand-drawn illustration and deep green tones bring a café's personality into a beautifully simple digital menu." },
  { slug: "granola-store", name: "GRANOLA STORE", url: "https://granola-store5.lovable.app", category: "E-commerce", image: granola,
    description: "A calm, airy store for everyday granola.",
    overview: "Gentle neutrals, generous space and soft photography create a friendly shopping journey." },
  { slug: "olivier", name: "OLIVIER", url: "https://olivier-menu.lovable.app", category: "Restaurant", image: olivier,
    description: "A rich, photographic restaurant menu.",
    overview: "Full-bleed food photography and bilingual titles give a restaurant an inviting, appetite-led menu." },
  { slug: "saleh-3d", name: "SALEH 3D", url: "https://saleh-3d.lovable.app", category: "3D Design & Technology", image: saleh,
    description: "A catalogue for custom 3D-printed pieces.",
    overview: "A clear, browsable catalogue that showcases personalised 3D-printed products by category." },
  { slug: "dot-perfume", name: "DOT PERFUME", url: "https://dot-perfume.lovable.app", category: "Fragrance", image: dot,
    description: "A theatrical, moody fragrance showcase.",
    overview: "A stage-curtain reveal and dark palette present each fragrance as the star of the show." },
  { slug: "misto", name: "MISTO", url: "https://misto-menu.lovable.app", category: "Café & Restaurant", image: misto,
    description: "A playful, high-energy café menu.",
    overview: "Olive green, bright accents and confident type give a specialty coffee spot a fun, memorable menu." },
  { slug: "mivara", name: "MIVARA", url: "https://mivara-store.lovable.app", category: "Art & E-commerce", image: mivara,
    description: "A gallery-like store for handmade art pieces.",
    overview: "Arched frames, quiet whitespace and elegant Arabic type turn a handmade art shop into a gallery." },
];

export const getProject = (slug: string) => projects.find((p) => p.slug === slug);
