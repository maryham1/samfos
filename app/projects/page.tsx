import { BriefcaseBusiness } from "lucide-react";

export const metadata = {
  title: "Projects",
};
export default function ProjectsPage() {
  return (
    <>
      <ProjectsHero />
    </>
  );
}

export function ProjectsHero() {
  return (
    <section className="relative overflow-hidden bg-[#082B78] text-white">
      <div className="pointer-events-none absolute inset-0">
        <div
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage: `
              linear-gradient(rgba(255,255,255,0.8) 1px, transparent 1px),
              linear-gradient(90deg, rgba(255,255,255,0.8) 1px, transparent 1px)
            `,
            backgroundSize: "35px 35px",
          }}
        />
      </div>

      {/* Content */}
      <div className="relative  flex  gap-4 flex-col    mx-auto max-w-7xl mt-15 py-10 px-6 md:px-8 lg:px-12">
        <div className="max-w-3xl flex flex-col gap-4 ">
          {/* Label */}
          <div className=" flex items-center gap-3">
            <div className="flex h-7 w-7 items-center justify-center rounded-md border border-white/15 bg-white/10">
              {/* <Building2 size={17} className="text-[#00C2F2]" /> */}
              <BriefcaseBusiness size={17} className="text-[#00C2F2]" />
            </div>

            <span className="text-sm font-semibold uppercase tracking-[0.18em] text-[#00C2F2]">
              Our work
            </span>
          </div>
          <h1 className="text-2xl font-bold leading-[1.08] tracking-tight md:text-4xl lg:text-5xl">
            Projects That Make
            <br />
            <span className="text-[#00A9E0]">An Impact.</span>
          </h1>

          {/* Description */}
          <p className=" max-w-2xl text-base leading-7 text-white/80 md:text-md md:leading-8">
            Explore some of our completed mechanical, electrical, air
            conditioning and solar projects, delivered with precision, safety
            and attention to detail.
          </p>
        </div>
      </div>
    </section>
  );
}
