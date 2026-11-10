import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { localize, type Project } from "@/lib/projects";
import { useLang } from "@/lib/i18n";

export function ProjectCard({ project: raw, index, tall }: { project: Project; index: number; tall?: boolean }) {
  const { lang, t } = useLang();
  const project = localize(raw, lang);
  return (
    <article className="group">
      <Link to="/work/$slug" params={{ slug: project.slug }} className="block overflow-hidden bg-card">
        <img src={project.image} alt={`${project.name} — ${t.work.homepage}`} loading="lazy"
          className={`w-full object-cover object-top transition-transform duration-[1400ms] ease-[var(--ease-lux)] group-hover:scale-[1.04] ${tall ? "aspect-[4/5]" : "aspect-[16/10]"}`} />
      </Link>
      <div className="mt-5 flex items-start justify-between gap-6">
        <div>
          <p className="eyebrow text-muted-foreground">{String(index + 1).padStart(2, "0")} — {project.category}</p>
          <h3 className="display mt-2 text-4xl">
            <Link to="/work/$slug" params={{ slug: project.slug }}>{project.name}</Link>
          </h3>
          <p className="mt-2 max-w-sm text-sm text-muted-foreground">{project.description}</p>
        </div>
        <a href={project.url} target="_blank" rel="noreferrer" aria-label={`Visit ${project.name} website`}
          className="eyebrow flex shrink-0 items-center gap-1 border-b border-foreground pb-1 transition-opacity hover:opacity-60">
          {t.work.visit} <ArrowUpRight className="size-3.5 flip-rtl" />
        </a>
      </div>
    </article>
  );
}

/** Asymmetric editorial grid: alternates wide and tall cards with offsets. */
export function ProjectGrid({ items }: { items: Project[] }) {
  return (
    <div className="grid gap-x-10 gap-y-20 md:grid-cols-12">
      {items.map((p, i) => {
        const pattern = i % 4;
        const cls = ["md:col-span-7", "md:col-span-5 md:mt-40", "md:col-span-5", "md:col-span-7 md:mt-24"][pattern];
        return (
          <div key={p.slug} className={cls}>
            <ProjectCard project={p} index={i} tall={pattern === 1 || pattern === 2} />
          </div>
        );
      })}
    </div>
  );
}
