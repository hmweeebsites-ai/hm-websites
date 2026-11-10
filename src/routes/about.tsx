import { createFileRoute } from "@tanstack/react-router";
import { AboutBlock } from "@/components/site/AboutBlock";
import { Services } from "@/components/site/Services";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About — HM.websites" },
      { name: "description", content: "HM.websites creates modern, visually distinctive websites that help businesses establish their digital presence." },
      { property: "og:title", content: "About — HM.websites" },
      { property: "og:description", content: "Design that makes brands stand out." },
    ],
  }),
  component: () => (<><AboutBlock /><Services /></>),
});
