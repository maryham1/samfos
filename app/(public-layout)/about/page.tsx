import { Building2, Settings2 } from "lucide-react";
import Image from "next/image";

import { CheckCircle2, Eye, Target, ShieldCheck } from "lucide-react";
import { principles } from "../../constants/static-data";

export const metadata = {
  title: "About",
};
export default function AboutPage() {
  return (
    <>
      <AboutHero />
      <AboutDetails />
      <MissionVisionValues />
    </>
  );
}

export function AboutHero() {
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
              <Building2 size={17} className="text-[#00C2F2]" />
            </div>

            <span className="text-sm font-semibold uppercase tracking-[0.18em] text-[#00C2F2]">
              About Us
            </span>
          </div>
          <h1 className="text-2xl font-bold leading-[1.08] tracking-tight md:text-4xl lg:text-5xl">
            Engineering Excellence.
            <br />
            <span className="text-[#00A9E0]">Built On Trust.</span>
          </h1>

          {/* Description */}
          <p className=" max-w-2xl text-base leading-7 text-white/80 md:text-md md:leading-8">
            Delivering innovative engineering solutions that power
            infrastructure, improve efficiency and build a better tomorrow.
          </p>
        </div>
      </div>
    </section>
  );
}

export function AboutDetails() {
  return (
    <section id="about" className="bg-white px-6 md:px-8 lg:px-12 py-10 ">
      <div className="mx-auto grid max-w-7xl items-center gap-12 md:grid-cols-2 lg:grid-cols-2 lg:gap-0">
        {/* left content */}
        <div className="max-w-xl space-y-4">
          <h2 className="text-2xl font-bold leading-tight tracking-tight text-gray-950 md:text-3xl lg:text-[40px]">
            Engineering Excellence.
            <br />
            Built On <span className="text-[#0057B8]">Trust.</span>
          </h2>

          {/* Description */}
          <div className="  text-[15px] leading-7 text-gray-600 md:w-[350px] lg:w-[500px]">
            <p>
              Samfos Engineering is a reputable group of Mechanical & Electrical
              Engineers delivering high-quality engineering solutions across a
              wide range of industries.
            </p>

            <p>
              Our commitment to safety, innovation, and customer satisfaction
              sets us apart.
            </p>
            <p>
              Since our inception, we have remained committed to providing safe,
              reliable, and cost-effective solutions that meet the unique needs
              of our clients.
            </p>
            <p>
              Our team of experienced engineers and technicians work with
              passion and integrity to ensure every project is completed to the
              highest standards.
            </p>
          </div>
        </div>

        {/* right image */}
        <div className="grid grid-cols-2 gap-4">
          {/* Main Image */}
          <div className="relative h-[250px] overflow-hidden rounded-xl md:h-[350px]">
            <Image
              src="/samfos-projects/mechanical.png"
              alt="Samfos Engineering mechanical installation"
              fill
              className="object-cover  transition-transform duration-500 hover:scale-105"
              // sizes="(max-width: 1024px) 50vw, 30vw"
            />
          </div>

          {/* Smaller Images */}
          <div className="flex flex-col gap-4">
            <div className="relative h-[115px] overflow-hidden rounded-xl md:h-[165px]">
              <Image
                src="/samfos-projects/project4.jpg"
                alt="Samfos Engineering solar installation"
                fill
                className="object-cover transition-transform duration-500 hover:scale-105"
              />
            </div>

            <div className="relative h-[115px] overflow-hidden rounded-xl md:h-[165px]">
              <Image
                src="/samfos-projects/project5.jpg"
                alt="Samfos Engineering electrical installation"
                fill
                className="object-cover transition-transform duration-500 hover:scale-105"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function MissionVisionValues() {
  return (
    <section className="bg-[#f2f7ff] px-6 py-10 md:px-8 lg:px-12 ">
      <div className="mx-auto max-w-7xl space-y-10">
        {/* Section Heading */}
        <div className="mx-auto  max-w-2xl text-center space-y-2">
          <p className="text-sm font-semibold uppercase  tracking-[0.15em] text-[#0057B8]">
            What Drives Us
          </p>

          <h2 className=" text-xl font-bold tracking-tight text-gray-950 md:text-3xl">
            Our Mission, Vision & Values
          </h2>

          {/* <div className="mx-auto mt-2 h-[2px] w-12 bg-[#00A9E0]" /> */}

          <p className=" text-base  text-gray-600">
            Our commitment to excellence is guided by a clear purpose, a strong
            vision and the principles that shape everything we do.
          </p>
        </div>

        {/* Cards */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {principles.map((principle) => {
            const Icon = principle.icon;

            return (
              <article
                key={principle.title}
                className="rounded-xl border space-y-2 border-gray-200 bg-white p-7 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
              >
                {/* Icon */}
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-[#e8f1ff] text-[#082B78]">
                  <Icon size={24} strokeWidth={1.8} />
                </div>

                {/* Title */}
                <h3 className=" text-xl font-bold text-[#082B78]">
                  {principle.title}
                </h3>

                {/* Mission / Vision */}
                {"description" in principle && (
                  <p className=" text-sm leading-7 text-gray-600">
                    {principle.description}
                  </p>
                )}

                {/* Values */}
                {"values" in principle && (
                  <ul className=" space-y-4">
                    {principle.values?.map((value) => (
                      <li key={value} className="flex items-center gap-3">
                        <CheckCircle2
                          size={18}
                          className="shrink-0 text-[#0057B8]"
                        />

                        <span className="text-sm font-medium text-gray-700">
                          {value}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
