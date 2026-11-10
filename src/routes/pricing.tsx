import { createFileRoute } from "@tanstack/react-router";
import { Pricing } from "@/components/site/Pricing";
import { SmallBusiness } from "@/components/site/SmallBusiness";

export const Route = createFileRoute("/pricing")({
  head: () => ({
    meta: [
      { title: "Pricing — Websites from AED 125 | HM.websites" },
      { name: "description", content: "Professional website AED 125 one-time. Optional Ziina payments AED 50, custom domain at cost, maintenance AED 30 every 2 months." },
      { property: "og:title", content: "Pricing — HM.websites" },
      { property: "og:description", content: "Professional websites for small and home businesses from AED 125." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (<><Pricing /><SmallBusiness /></>),
});
