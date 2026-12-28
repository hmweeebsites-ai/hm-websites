import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { useProjects } from "@/lib/agency-context";
import { PROJECT_GROUPS, type Project, type ProjectGroup } from "@/lib/projects";
import { useLang } from "@/lib/i18n";

export function ProjectCard({ project: raw }: { project: Project; index?: number }) {
  const { lang, t } = useLang();
  const project = useProjects(lang).find(p=>p.slug===raw.slug)??raw;
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-all duration-500 ease-[var(--ease-lux)] hover:-translate-y-1 hover:shadow-xl">
      <a href={project.url} target="_blank" rel="noopener noreferrer" aria-label={`${t.work.visit}: ${project.name}`} className="block overflow-hidden">
        <img src={project.image} alt={`${project.name} — ${t.work.homepage}`} loading="lazy" decoding="async"
          className="aspect-[16/10] w-full object-cover object-top transition-transform duration-[1400ms] ease-[var(--ease-lux)] group-hover:scale-[1.05]" />
      </a>
      <div className="flex flex-1 flex-col p-6">
        <span className="eyebrow w-fit rounded-full bg-secondary px-3 py-1 text-muted-foreground">{t.work.filters[project.group]}</span>
        <h3 className="display mt-4 text-3xl">
          <Link to="/work/$slug" params={{ slug: project.slug }} className="hover:opacity-70">{project.name}</Link>
        </h3>
        <p className="mt-2 flex-1 text-sm text-muted-foreground">{project.description}</p>
        <a href={project.url} target="_blank" rel="noopener noreferrer"
          className="eyebrow mt-6 flex w-fit items-center gap-1 border-b border-foreground pb-1 transition-opacity hover:opacity-60">
          {t.work.view} <ArrowUpRight className="size-3.5 flip-rtl" />
        </a>
      </div>
    </article>
  );
}

/** Filterable portfolio gallery: category chips + consistent 3-column grid. */
export function ProjectGrid({ items }: { items: Project[] }) {
  const { t } = useLang();
  const [filter, setFilter] = useState<ProjectGroup | "all">("all");
  const shown = filter === "all" ? items : items.filter((p) => p.group === filter);
  const groups = (["all", ...PROJECT_GROUPS] as const).filter((g) => g === "all" || items.some((p) => p.group === g));
  return (
    <div>
      <div role="group" aria-label={t.work.filterLabel} className="mb-10 flex flex-wrap gap-2">
        {groups.map((g) => (
          <button key={g} type="button" onClick={() => setFilter(g)} aria-pressed={filter === g}
            className={`eyebrow rounded-full border px-5 py-2.5 transition-colors ${filter === g ? "border-foreground bg-foreground text-background" : "border-border hover:border-foreground"}`}>
            {t.work.filters[g]}
          </button>
        ))}
      </div>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
        {shown.map((p) => <ProjectCard key={p.slug} project={p} />)}
      </div>
    </div>
  );
}
