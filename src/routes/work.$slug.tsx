import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { getProject, projects } from "@/lib/projects";

export const Route = createFileRoute("/work/$slug")({
  loader: ({ params }) => {
    const project = getProject(params.slug);
    if (!project) throw notFound();
    return project;
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.name} — ${loaderData.category} | HM.websites` },
          { name: "description", content: loaderData.overview },
          { property: "og:title", content: `${loaderData.name} — HM.websites` },
          { property: "og:description", content: loaderData.overview },
        ]
      : [{ title: "Project not found — HM.websites" }, { name: "robots", content: "noindex" }],
  }),
  component: ProjectPage,
});

function ProjectPage() {
  const p = Route.useLoaderData();
  const i = projects.findIndex((x) => x.slug === p.slug);
  const next = projects[(i + 1) % projects.length]!;
  return (
    <article className="mx-auto max-w-[1440px] px-6 py-16 md:px-10">
      <Link to="/work" className="eyebrow inline-flex items-center gap-2 text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-3.5" /> Back to All Projects
      </Link>
      <div className="mt-16 grid gap-10 md:grid-cols-12 md:items-end">
        <div className="md:col-span-8">
          <p className="eyebrow rise text-muted-foreground">{String(i + 1).padStart(2, "0")} — {p.category}</p>
          <h1 className="display rise mt-4 text-7xl md:text-[9rem]">{p.name}</h1>
        </div>
        <div className="rise md:col-span-4">
          <p className="text-lg text-muted-foreground">{p.overview}</p>
          <a href={p.url} target="_blank" rel="noreferrer"
            className="eyebrow mt-8 inline-flex items-center gap-2 bg-primary px-8 py-4 text-primary-foreground transition-opacity hover:opacity-80">
            Visit Live Website <ArrowUpRight className="size-3.5" />
          </a>
        </div>
      </div>
      <a href={p.url} target="_blank" rel="noreferrer" className="group mt-20 block overflow-hidden bg-card">
        <img src={p.image} alt={`${p.name} website homepage`} className="rise w-full transition-transform duration-[1400ms] group-hover:scale-[1.02]" />
      </a>
      <p className="mt-4 text-sm text-muted-foreground">{p.url.replace("https://", "")}</p>
      <Link to="/work/$slug" params={{ slug: next.slug }} className="group mt-32 block border-t border-border pt-10">
        <p className="eyebrow text-muted-foreground">Next Project</p>
        <p className="display mt-4 text-6xl transition-all group-hover:italic md:text-8xl">{next.name} →</p>
      </Link>
    </article>
  );
}
