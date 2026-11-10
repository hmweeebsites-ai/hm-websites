import { createFileRoute } from "@tanstack/react-router";
import { projects } from "@/lib/projects";
import { ProjectGrid } from "@/components/site/ProjectCard";

export const Route = createFileRoute("/work/")({
  head: () => ({
    meta: [
      { title: "Our Work — HM.websites" },
      { name: "description", content: "Twelve websites designed by HM.websites for fragrance, beauty, café, restaurant, art and e-commerce brands." },
      { property: "og:title", content: "Our Work — HM.websites" },
      { property: "og:description", content: "Twelve websites designed by HM.websites." },
    ],
  }),
  component: WorkPage,
});

function WorkPage() {
  return (
    <section className="mx-auto max-w-[1440px] px-6 py-24 md:px-10">
      <p className="eyebrow rise text-muted-foreground">Portfolio — {projects.length} Projects</p>
      <h1 className="display rise mt-6 mb-24 text-7xl md:text-[10rem]">Our <span className="italic">Work</span></h1>
      <ProjectGrid items={projects} />
    </section>
  );
}
