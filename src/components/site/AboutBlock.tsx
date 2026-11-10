import { Reveal } from "./Reveal";
export function AboutBlock() {
  return (
    <section className="mx-auto max-w-[1440px] px-6 py-28 md:px-10 md:py-40">
      <div className="grid gap-12 md:grid-cols-12">
        <p className="eyebrow text-muted-foreground md:col-span-3">About</p>
        <div className="md:col-span-9">
          <Reveal><h2 className="display text-6xl md:text-[8rem]">Design That Makes <span className="italic">Brands Stand Out.</span></h2></Reveal>
          <Reveal delay={150}>
            <p className="mt-12 max-w-2xl text-xl leading-relaxed text-muted-foreground md:ml-auto md:text-2xl">
              At HM.websites, we create modern, visually distinctive websites that help businesses establish their digital presence and connect with their audience.
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
