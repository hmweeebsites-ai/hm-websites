import { getAgencyConfig } from "@/lib/agency-public.functions";
import { agencySeoMeta } from "@/lib/agency";
import { createFileRoute } from "@tanstack/react-router";
import { AboutBlock } from "@/components/site/AboutBlock";
import { Services } from "@/components/site/Services";

export const Route = createFileRoute("/about")({
  loader: ({context})=>context.queryClient.ensureQueryData({queryKey:["agency-public"],queryFn:()=>getAgencyConfig(),staleTime:30000}),
  head: ({loaderData}) => ({
    meta: [
      { title: "About — HM.websites" },
      { name: "description", content: "HM.websites creates modern, visually distinctive websites that help businesses establish their digital presence." },
      { property: "og:title", content: "About — HM.websites" },
      { property: "og:description", content: "Professional websites at affordable prices for small and home businesses." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      ...agencySeoMeta("/about",loaderData),
    ],
  }),
  component: () => (<><AboutBlock /><Services /></>),
});
