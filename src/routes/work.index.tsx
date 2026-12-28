import { getAgencyConfig } from "@/lib/agency-public.functions";
import { agencySeoMeta } from "@/lib/agency";
import { createFileRoute } from "@tanstack/react-router";
import { useProjects } from "@/lib/agency-context";
import { ProjectGrid } from "@/components/site/ProjectCard";
import { useLang } from "@/lib/i18n";

export const Route = createFileRoute("/work/")({
  loader: ({context})=>context.queryClient.ensureQueryData({queryKey:["agency-public"],queryFn:()=>getAgencyConfig(),staleTime:30000}),
  head: ({loaderData}) => ({
    meta: [
      { title: "Our Work — HM.websites" },
      { name: "description", content: "Thirteen websites designed by HM.websites for fragrance, beauty, café, restaurant, art, sports and e-commerce brands." },
      { property: "og:title", content: "Our Work — HM.websites" },
      { property: "og:description", content: "Thirteen websites designed by HM.websites." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      ...agencySeoMeta("/work",loaderData),
    ],
  }),
  component: WorkPage,
});

function WorkPage() {
  const { t,lang } = useLang();
  const projects=useProjects(lang);
  return (
    <section className="mx-auto max-w-[1440px] px-6 py-24 md:px-10">
      <p className="eyebrow rise text-muted-foreground">{t.work.portfolio} — {projects.length} {t.work.projects}</p>
      <h1 className="display rise mt-6 mb-24 text-7xl md:text-[10rem]">{t.nav.work}</h1>
      <ProjectGrid items={projects} />
    </section>
  );
}
