import Link from "next/link";
import { ArrowRight, ChevronRight, Settings2 } from "lucide-react";

import WhatWeDo from "./_serviceComponet/whatWeDo";
import { approaches } from "@/app/constants/static-data";

export const metadata = {
  title: "Services",
};

export default function ServicesPage() {
  return (
    <>
      <ServicesHero />
      <WhatWeDo />
      <OurApproach />
    </>
  );
}

export function ServicesHero() {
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
              <Settings2 size={17} className="text-[#00C2F2]" />
            </div>

            <span className="text-sm font-semibold uppercase tracking-[0.18em] text-[#00C2F2]">
              Our Services
            </span>
          </div>
          <h1 className="text-2xl font-bold leading-[1.08] tracking-tight md:text-4xl lg:text-5xl">
            Engineering Solutions
            <br />
            <span className="text-[#00A9E0]">Built For Performance.</span>
          </h1>

          {/* Description */}
          <p className=" max-w-2xl text-base leading-7 text-white/80 md:text-md md:leading-8">
            We deliver end-to-end engineering solutions with precision,
            innovation and reliability. Our services are tailored to meet your
            unique needs.
          </p>

          {/* CTA */}
          <div className="">
            <Link
              href="#services"
              className="group inline-flex items-center justify-center gap-3 rounded-md bg-white px-6 py-3.5 text-sm font-semibold text-[#082B78] transition-all duration-300 hover:bg-[#00A9E0] hover:text-white"
            >
              Explore Our Services
              <ArrowRight
                size={17}
                className="transition-transform duration-300 group-hover:translate-x-1"
              />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export function OurApproach() {
  return (
    <section className="px-6 py-10 md:px-8 lg:px-12 bg-white">
      <div className="mx-auto max-w-7xl rounded-xl bg-[#f2f7ff] px-10 py-10  space-y-4">
        {/* Heading */}
        <div className="text-center ">
          <span className="text-xs font-semibold uppercase tracking-[0.15em] text-[#0057B8]">
            Our Approach
          </span>

          <h2 className="text-xl font-bold tracking-tight text-gray-950 md:text-3xl">
            Why Clients Choose Samfos Engineering
          </h2>

          <div className="mx-auto mt-2 h-[2px] w-10 bg-[#00A9E0]" />
        </div>

        {/* Approach Items */}
        <div className=" grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5">
          {approaches.map((approach, index) => {
            const Icon = approach.icon;

            return (
              <div
                key={approach.title}
                className={`px-5 py-4 text-center space-y-2 ${
                  index !== approaches.length - 1
                    ? "border-b border-[#d7e2f2] lg:border-b-0 lg:border-r"
                    : ""
                }`}
              >
                {/* Icon */}
                <div className="mx-auto flex h-14 w-14 items-center justify-center text-[#0057B8]">
                  <Icon size={38} strokeWidth={1.6} />
                </div>

                {/* Title */}
                <h3 className=" text-sm font-bold text-[#082B78]">
                  {approach.title}
                </h3>

                {/* Description */}
                <p className="mx-auto  max-w-[180px] text-xs leading-5 text-gray-600">
                  {approach.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
