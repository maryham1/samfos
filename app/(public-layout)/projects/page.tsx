import { BriefcaseBusiness } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, HardHat } from "lucide-react";

import { projectss } from "../../constants/static-data";

export const metadata = {
  title: "Projects",
};
export default function ProjectsPage() {
  return (
    <>
      <ProjectsHero />
      <ProjectsGrid />
      <EngineeringCTA />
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

export function ProjectsGrid() {
  return (
    <section className="bg-white py-10 px-6 md:px-8 lg:px-12">
      <div className="mx-auto max-w-7xl space-y-10">
        {/* Section Heading */}
        <div className="mx-auto  max-w-2xl text-center space-y-2">
          <h2 className="text-xl font-bold tracking-tight text-gray-950 md:text-3xl">
            Projects That Power Progress
          </h2>

          {/* <div className="mx-auto h-[2px] w-12 bg-[#00A9E0]" /> */}

          <p className="text-base l text-gray-600">
            We take pride in every project we deliver, ensuring the highest
            standards of quality, safety and efficiency from start to finish.
          </p>
        </div>

        {/* Projects */}
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {projectss.map((project) => {
            const Icon = project.icon;

            return (
              <article
                key={project.title}
                className="group flex h-full flex-col overflow-hidden rounded-xl border border-gray-200 bg-white transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
              >
                {/* Image */}
                <div className="relative h-56 ">
                  <Image
                    src={project.image}
                    alt={project.title}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                    sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
                  />

                  {/* Icon */}
                  <div className="absolute bottom-0 left-5 flex h-12 w-12 translate-y-1/2 items-center justify-center rounded-lg bg-[#e8f1ff] text-[#082B78] shadow-md">
                    <Icon size={22} strokeWidth={1.8} />
                  </div>
                </div>

                {/* Content */}
                <div className="flex flex-1 flex-col px-5 pb-6 pt-9">
                  <h3 className="text-lg font-bold text-[#082B78]">
                    {project.title}
                  </h3>

                  <p className="mt-3 text-sm leading-6 text-gray-600">
                    {project.description}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function EngineeringCTA() {
  return (
    <section className="px-6 py-10 md:px-8 lg:px-12 bg-white">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col gap-6 rounded-xl bg-[#082B78] px-10 py-10 text-white sm:px-8 lg:flex-row lg:items-center lg:justify-between lg:px-10 lg:py-9">
          {/* Left */}
          <div className="flex items-center gap-5">
            <div className="hidden h-16 w-16 shrink-0 items-center justify-center rounded-full bg-white/10 sm:flex">
              <HardHat size={34} strokeWidth={1.5} className="text-[#00A9E0]" />
            </div>

            <div>
              <h2 className="text-xl font-bold sm:text-2xl">
                Let&apos;s Build Something Great Together
              </h2>

              <p className="mt-2 max-w-xl text-sm leading-6 text-white/80 sm:text-base">
                Have a project in mind? Get in touch with us today for reliable
                and efficient engineering solutions.
              </p>
            </div>
          </div>

          {/* CTA */}
          <Link
            href="/contact"
            className="group inline-flex w-fit shrink-0 items-center gap-2 rounded-md bg-white px-6 py-3 text-sm font-semibold text-[#082B78] transition-all duration-300 hover:bg-[#00A9E0] hover:text-white"
          >
            Get In Touch
            <ArrowRight
              size={17}
              className="transition-transform duration-300 group-hover:translate-x-1"
            />
          </Link>
        </div>
      </div>
    </section>
  );
}
