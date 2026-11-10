import { useState, type FormEvent } from "react";
import { ArrowUpRight } from "lucide-react";
import { contact, whatsappLink } from "@/lib/contact";

const field = "w-full border-0 border-b border-ink-border bg-transparent py-3 text-ink-foreground placeholder:text-ink-muted focus:border-ink-foreground focus:outline-none";

export function ContactSection() {
  const [f, setF] = useState({ name: "", email: "", business: "", message: "" });
  const body = `Name: ${f.name}\nEmail: ${f.email}\nBusiness type: ${f.business}\n\n${f.message}`;
  const send = (e: FormEvent, via: "email" | "whatsapp") => {
    e.preventDefault();
    const form = (e.currentTarget as HTMLElement).closest("form") as HTMLFormElement;
    if (!form.reportValidity()) return;
    if (via === "email") window.location.href = `mailto:${contact.email}?subject=${encodeURIComponent(`New project — ${f.name}`)}&body=${encodeURIComponent(body)}`;
    else window.open(whatsappLink(body), "_blank", "noopener");
  };
  return (
    <section id="contact" className="bg-ink text-ink-foreground">
      <div className="mx-auto grid max-w-[1440px] gap-16 px-6 py-28 md:grid-cols-12 md:px-10 md:py-40">
        <div className="md:col-span-6">
          <p className="eyebrow text-ink-muted">Contact</p>
          <h2 className="display mt-6 text-6xl md:text-8xl">Have a Project <span className="italic">in Mind?</span></h2>
          <p className="mt-6 max-w-md text-lg text-ink-muted">Let's create something exceptional together.</p>
          <div className="mt-12 flex flex-col gap-5">
            <a href={whatsappLink("Hi HM.websites, I'd like to discuss a project.")} target="_blank" rel="noreferrer" className="group flex items-center justify-between border-b border-ink-border pb-4">
              <span><span className="eyebrow block text-ink-muted">WhatsApp</span><span className="display text-3xl">{contact.phoneDisplay}</span></span>
              <ArrowUpRight className="size-6 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1" />
            </a>
            <a href={`mailto:${contact.email}`} className="group flex items-center justify-between border-b border-ink-border pb-4">
              <span><span className="eyebrow block text-ink-muted">Email</span><span className="display break-all text-3xl">{contact.email}</span></span>
              <ArrowUpRight className="size-6 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1" />
            </a>
            <div className="flex items-center justify-between border-b border-ink-border pb-4">
              <span><span className="eyebrow block text-ink-muted">Instagram</span><span className="display text-3xl text-ink-muted">Coming soon</span></span>
            </div>
          </div>
        </div>
        <form className="flex flex-col gap-8 md:col-span-5 md:col-start-8" onSubmit={(e) => send(e, "email")}>
          <input required className={field} placeholder="Your name" aria-label="Your name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
          <input required type="email" className={field} placeholder="Email address" aria-label="Email address" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
          <input required className={field} placeholder="Business type (e.g. café, perfume brand)" aria-label="Business type" value={f.business} onChange={(e) => setF({ ...f, business: e.target.value })} />
          <textarea required rows={4} className={`${field} resize-none`} placeholder="Tell us about your project" aria-label="Project message" value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} />
          <div className="flex flex-wrap gap-4 pt-4">
            <button type="submit" className="eyebrow bg-ink-foreground px-8 py-4 text-ink transition-opacity hover:opacity-80">Send by Email</button>
            <button type="button" onClick={(e) => send(e, "whatsapp")} className="eyebrow border border-ink-foreground px-8 py-4 transition-colors hover:bg-ink-foreground hover:text-ink">Send on WhatsApp</button>
          </div>
          <p className="text-xs text-ink-muted">Your message opens in your email app or WhatsApp, ready to send.</p>
        </form>
      </div>
    </section>
  );
}
