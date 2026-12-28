import { getAgencyConfig } from "@/lib/agency-public.functions";
import { agencySeoMeta } from "@/lib/agency";
import { createFileRoute } from "@tanstack/react-router";
import { Pricing } from "@/components/site/Pricing";
import { SmallBusiness } from "@/components/site/SmallBusiness";

export const Route = createFileRoute("/pricing")({
  loader: ({context})=>context.queryClient.ensureQueryData({queryKey:["agency-public"],queryFn:()=>getAgencyConfig(),staleTime:30000}),
  head: ({loaderData}) => ({
    meta: [
      { title: "Website & Digital Menu Packages | HM.websites" },
      { name: "description", content: "Showcase AED 130, Business AED 210, Premium AED 310. QR Menu AED 70 one-time; online ordering AED 150 setup plus AED 20 monthly. No paid extras." },
      { property: "og:title", content: "Pricing — HM.websites" },
      { property: "og:description", content: "Compare five clear website and digital menu packages. No paid extras." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      ...agencySeoMeta("/pricing",loaderData),
    ],
  }),
  component: () => (<><Pricing /><SmallBusiness /></>),
});
