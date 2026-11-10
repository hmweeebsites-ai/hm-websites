import { createFileRoute } from "@tanstack/react-router";
import { ContactSection } from "@/components/site/ContactSection";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact — HM.websites" },
      { name: "description", content: "Ready to launch your website? Contact HM.websites on WhatsApp or by email." },
      { property: "og:title", content: "Contact — HM.websites" },
      { property: "og:description", content: "Let's create something exceptional together." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ContactSection,
});
