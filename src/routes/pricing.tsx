import { createFileRoute } from "@tanstack/react-router";
import { Pricing } from "@/components/site/Pricing";
import { SmallBusiness } from "@/components/site/SmallBusiness";

export const Route = createFileRoute("/pricing")({
  head: () => ({
    meta: [
      { title: "Pricing — Websites from AED 100 | HM.websites" },
      { name: "description", content: "Base website AED 100, add only the services you need. Subscription AED 30 every 2 months. Pay after delivery and review." },
      { property: "og:title", content: "Pricing — HM.websites" },
      { property: "og:description", content: "Professional websites for small and home businesses from AED 100." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (<><Pricing /><SmallBusiness /></>),
});
