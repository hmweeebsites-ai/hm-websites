import { createFileRoute, Link } from "@tanstack/react-router";
import { projects } from "@/lib/projects";
import { ProjectGrid } from "@/components/site/ProjectCard";
import { AboutBlock } from "@/components/site/AboutBlock";
import { Services } from "@/components/site/Services";
import { ContactSection } from "@/components/site/ContactSection";
import { Reveal } from "@/components/site/Reveal";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "HM.websites — We Build Digital Experiences" },
      { name: "description", content: "HM.websites crafts distinctive digital experiences for ambitious brands. Explore 12 websites we've designed." },
      { property: "og:title", content: "HM.websites — We Build Digital Experiences" },
      { property: "og:description", content: "Crafting distinctive digital experiences for ambitious brands." },
    ],
  }),
  component: Index,
});

function Index() {
  const [a, b, c] = [projects[4]!, projects[1]!, projects[5]!];
  return (
    <>
      <section className="relative mx-auto flex min-h-[calc(100svh-4rem)] max-w-[1440px] flex-col justify-between overflow-hidden px-6 pb-10 pt-16 md:px-10">
        <div aria-hidden className="pointer-events-none absolute right-6 top-10 hidden w-[38%] md:block lg:right-10">
          <img src={a.image} alt="" className="rise w-[70%] shadow-2xl" style={{ animationDelay: "300ms" }} />
          <img src={b.image} alt="" className="rise -mt-16 ml-auto w-[62%] shadow-2xl" style={{ animationDelay: "500ms" }} />
          <img src={c.image} alt="" className="rise -mt-10 ml-[12%] w-[50%] shadow-2xl" style={{ animationDelay: "700ms" }} />
        </div>
        <p className="eyebrow rise text-muted-foreground">Digital Agency — Portfolio</p>
        <div className="relative max-w-4xl">
          <h1 className="display rise text-[17vw] md:text-[9.5vw] lg:text-[8.5rem]" style={{ animationDelay: "120ms" }}>
            We Build <br /><span className="italic">Digital</span> Experiences.
          </h1>
          <p className="rise mt-8 max-w-md text-lg text-muted-foreground" style={{ animationDelay: "250ms" }}>
            Crafting distinctive digital experiences for ambitious brands.
          </p>
          <div className="rise mt-10 flex flex-wrap gap-4" style={{ animationDelay: "380ms" }}>
            <Link to="/work" className="eyebrow bg-primary px-8 py-4 text-primary-foreground transition-opacity hover:opacity-80">Explore Our Work</Link>
            <Link to="/contact" className="eyebrow border border-foreground px-8 py-4 transition-colors hover:bg-foreground hover:text-background">Let's Work Together</Link>
          </div>
        </div>
        <div className="flex items-end justify-between">
          <div className="flex items-center gap-3">
            <span className="relative block h-12 w-px overflow-hidden bg-border"><span className="scroll-cue absolute inset-0 bg-foreground" /></span>
            <span className="eyebrow text-muted-foreground">Scroll</span>
          </div>
          <span className="eyebrow text-muted-foreground">{projects.length} Selected Projects</span>
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-6 py-28 md:px-10">
        <Reveal className="mb-20 flex flex-wrap items-end justify-between gap-6 border-b border-border pb-10">
          <h2 className="display text-6xl md:text-8xl">Our Selected <span className="italic">Work</span></h2>
          <Link to="/work" className="eyebrow link-line pb-1">View all projects</Link>
        </Reveal>
        <ProjectGrid items={projects} />
      </section>

      <AboutBlock />
      <Services />
      <ContactSection />
    </>
  );
}
