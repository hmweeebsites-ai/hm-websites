import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { configuredProjects, localize } from "@/lib/projects";
import { getAgencyConfig } from "@/lib/agency-public.functions";
import { useProjects } from "@/lib/agency-context";
import { useLang } from "@/lib/i18n";

export const Route = createFileRoute("/work/$slug")({
  loader: async ({ params,context }) => {
    const config=await context.queryClient.ensureQueryData({queryKey:["agency-public"],queryFn:()=>getAgencyConfig(),staleTime:30000});
    const project = configuredProjects(config).find(p=>p.slug===params.slug);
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
          { property: "og:type", content: "website" },
          { name: "twitter:card", content: "summary_large_image" },
        ]
      : [{ title: "Project not found — HM.websites" }, { name: "robots", content: "noindex" }],
  }),
  component: ProjectPage,
});

function ProjectPage() {
  const { lang, t } = useLang();
  const projects=useProjects(lang);
  const loaded=Route.useLoaderData();
  const p = projects.find(p=>p.slug===loaded.slug)??localize(Route.useLoaderData(), lang);
  const i = projects.findIndex((x) => x.slug === p.slug);
  const next = projects[(i + 1) % projects.length]??p;
  return (
    <article className="mx-auto max-w-[1440px] px-6 py-16 md:px-10">
      <Link to="/work" className="eyebrow inline-flex items-center gap-2 text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-3.5 flip-rtl" /> {t.work.back}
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
            {t.work.visitLive} <ArrowUpRight className="size-3.5 flip-rtl" />
          </a>
        </div>
      </div>
      <a href={p.url} target="_blank" rel="noreferrer" className="group mt-20 block overflow-hidden bg-card">
        <img src={p.image} alt={`${p.name} — ${t.work.homepage}`} className="rise w-full transition-transform duration-[1400ms] group-hover:scale-[1.02]" />
      </a>
      <p dir="ltr" className="mt-4 text-start text-sm text-muted-foreground">{p.url.replace("https://", "")}</p>
      <Link to="/work/$slug" params={{ slug: next.slug }} className="group mt-32 block border-t border-border pt-10">
        <p className="eyebrow text-muted-foreground">{t.work.next}</p>
        <p className="display mt-4 text-6xl transition-all group-hover:italic md:text-8xl">{next.name} {lang === "ar" ? "←" : "→"}</p>
      </Link>
    </article>
  );
}
