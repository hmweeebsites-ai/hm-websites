import { getAgencyConfig } from "@/lib/agency-public.functions";
import { agencySeoMeta } from "@/lib/agency";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useProjects } from "@/lib/agency-context";
import { projects as defaultProjects } from "@/lib/projects";
import { ProjectGrid } from "@/components/site/ProjectCard";
import { AboutBlock } from "@/components/site/AboutBlock";
import { Services } from "@/components/site/Services";
import { InteractiveMenu } from "@/components/site/InteractiveMenu";
import { ContactSection } from "@/components/site/ContactSection";
import { Pricing } from "@/components/site/Pricing";
import { SmallBusiness } from "@/components/site/SmallBusiness";
import { Reveal } from "@/components/site/Reveal";
import { useLang } from "@/lib/i18n";

export const Route = createFileRoute("/")({
  loader: ({context})=>context.queryClient.ensureQueryData({queryKey:["agency-public"],queryFn:()=>getAgencyConfig(),staleTime:30000}),
  head: ({loaderData}) => ({
    meta: [
      { title: "HM.websites — Professional Websites for Small Businesses" },
      { name: "description", content: "Beautiful, affordable websites for home businesses, startups and small brands. Professional websites from AED 130." },
      { property: "og:title", content: "HM.websites — Your Business Deserves a Professional Website" },
      { property: "og:description", content: "Professional websites for home businesses and small brands, from AED 130." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      ...agencySeoMeta("/",loaderData),
    ],
  }),
  component: Index,
});

function Index() {
  const { t,lang } = useLang();
  const projects=useProjects(lang);
  const h = t.hero;
  const [a, b, c] = [projects[4]??defaultProjects[4]!, projects[1]??defaultProjects[1]!, projects[5]??defaultProjects[5]!];
  return (
    <>
      <section className="relative mx-auto flex min-h-[calc(100svh-4rem)] max-w-[1440px] flex-col justify-between overflow-hidden px-6 pb-10 pt-16 md:px-10">
        <div aria-hidden className="pointer-events-none absolute end-6 top-10 hidden w-[34%] md:block lg:end-10">
          <img src={a.image} alt="" className="rise w-[70%] shadow-2xl" style={{ animationDelay: "300ms" }} />
          <img src={b.image} alt="" className="rise -mt-16 ms-auto w-[62%] shadow-2xl" style={{ animationDelay: "500ms" }} />
          <img src={c.image} alt="" className="rise -mt-10 ms-[12%] w-[50%] shadow-2xl" style={{ animationDelay: "700ms" }} />
        </div>
        <p className="eyebrow rise text-muted-foreground">{h.eyebrow}</p>
        <div className="relative max-w-4xl md:max-w-[60%]">
          <h1 className="display rise text-[13vw] md:text-[7vw] lg:text-[7rem]" style={{ animationDelay: "120ms" }}>
            {h.title1} <span className="italic">{h.title2}</span> {h.title3}
          </h1>
          <p className="rise mt-8 max-w-md text-lg text-muted-foreground" style={{ animationDelay: "250ms" }}>{h.desc}</p>
          <div className="rise mt-10 flex flex-wrap gap-4" style={{ animationDelay: "380ms" }}>
            <Link to="/work" className="eyebrow bg-primary px-8 py-4 text-primary-foreground transition-opacity hover:opacity-80">{h.cta1}</Link>
            <Link to="/pricing" className="eyebrow border border-foreground px-8 py-4 transition-colors hover:bg-foreground hover:text-background">{h.cta2}</Link>
          </div>
        </div>
        <div className="flex items-end justify-between">
          <div className="flex items-center gap-3">
            <span className="relative block h-12 w-px overflow-hidden bg-border"><span className="scroll-cue absolute inset-0 bg-foreground" /></span>
            <span className="eyebrow text-muted-foreground">{h.scroll}</span>
          </div>
          <span className="eyebrow text-muted-foreground">{h.from}</span>
        </div>
      </section>

      <Pricing />
      <SmallBusiness />

      <section className="mx-auto max-w-[1440px] px-6 py-28 md:px-10">
        <Reveal className="mb-20 flex flex-wrap items-end justify-between gap-6 border-b border-border pb-10">
          <h2 className="display text-6xl md:text-8xl">{t.work.title1} <span className="italic">{t.work.title2}</span></h2>
          <Link to="/work" className="eyebrow link-line pb-1">{t.work.viewAll}</Link>
        </Reveal>
        <ProjectGrid items={projects} />
      </section>

      <Services />
      <InteractiveMenu />
      <AboutBlock />
      <ContactSection />
    </>
  );
}
