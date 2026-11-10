import { createFileRoute } from "@tanstack/react-router";
import { ContactSection } from "@/components/site/ContactSection";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact — HM.websites" },
      { name: "description", content: "Have a project in mind? Contact HM.websites on WhatsApp or by email." },
      { property: "og:title", content: "Contact — HM.websites" },
      { property: "og:description", content: "Let's create something exceptional together." },
    ],
  }),
  component: ContactSection,
});
