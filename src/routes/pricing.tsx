import { createFileRoute } from "@tanstack/react-router";
import { Pricing } from "@/components/site/Pricing";
import { SmallBusiness } from "@/components/site/SmallBusiness";

export const Route = createFileRoute("/pricing")({
  head: () => ({
    meta: [
      { title: "Website & Digital Menu Packages | HM.websites" },
      { name: "description", content: "Showcase AED 130, Business AED 210, Premium AED 310. QR Menu AED 70 one-time; online ordering AED 150 setup plus AED 20 monthly. No paid extras." },
      { property: "og:title", content: "Pricing — HM.websites" },
      { property: "og:description", content: "Compare five clear website and digital menu packages. No paid extras." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (<><Pricing /><SmallBusiness /></>),
});
