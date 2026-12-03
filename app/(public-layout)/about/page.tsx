import { Building2, CheckCircle2 } from "lucide-react";
import { principles } from "../../constants/static-data";
import AboutDetails from "./AboutDetails";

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

      <div className="relative mx-auto mt-15 flex max-w-7xl flex-col gap-4 px-6 py-10 md:px-8 lg:px-12">
        <div className="flex max-w-3xl flex-col gap-4">
          <div className="flex items-center gap-3">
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

          <p className="max-w-2xl text-base leading-7 text-white/80 md:text-md md:leading-8">
            Delivering innovative engineering solutions that power
            infrastructure, improve efficiency and build a better tomorrow.
          </p>
        </div>
      </div>
    </section>
  );
}

export function MissionVisionValues() {
  return (
    <section className="bg-[#f2f7ff] px-6 py-10 md:px-8 lg:px-12">
      <div className="mx-auto max-w-7xl space-y-10">
        <div className="mx-auto max-w-2xl space-y-2 text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.15em] text-[#0057B8]">
            What Drives Us
          </p>

          <h2 className="text-xl font-bold tracking-tight text-gray-950 md:text-3xl">
            Our Mission, Vision & Values
          </h2>

          <p className="text-base text-gray-600">
            Our commitment to excellence is guided by a clear purpose, a strong
            vision and the principles that shape everything we do.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {principles.map((principle) => {
            const Icon = principle.icon;

            return (
              <article
                key={principle.title}
                className="space-y-2 rounded-xl border border-gray-200 bg-white p-7 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-[#e8f1ff] text-[#082B78]">
                  <Icon size={24} strokeWidth={1.8} />
                </div>

                <h3 className="text-xl font-bold text-[#082B78]">
                  {principle.title}
                </h3>

                {"description" in principle && (
                  <p className="text-sm leading-7 text-gray-600">
                    {principle.description}
                  </p>
                )}

                {"values" in principle && (
                  <ul className="space-y-4">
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
