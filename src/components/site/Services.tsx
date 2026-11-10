import { Reveal } from "./Reveal";
const services = ["Website Design", "E-commerce Websites", "Landing Page Design", "Restaurant & Café Websites", "Brand Digital Presence", "Custom Website Experiences"];
export function Services() {
  return (
    <section className="mx-auto max-w-[1440px] px-6 py-28 md:px-10 md:py-40">
      <div className="grid gap-12 md:grid-cols-12">
        <p className="eyebrow text-muted-foreground md:col-span-3">Services</p>
        <ul className="md:col-span-9">
          {services.map((s, i) => (
            <Reveal key={s} delay={i * 60}>
              <li className="group flex items-baseline justify-between border-t border-border py-7 transition-all duration-500 last:border-b hover:pl-4">
                <span className="display text-4xl transition-colors md:text-6xl group-hover:italic">{s}</span>
                <span className="eyebrow text-muted-foreground">{String(i + 1).padStart(2, "0")}</span>
              </li>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
