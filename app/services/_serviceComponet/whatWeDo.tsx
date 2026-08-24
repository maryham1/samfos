"use client";

import Image from "next/image";
import { useState } from "react";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { servicess } from "@/app/constants/static-data";

export default function WhatWeDo() {
  return (
    <section className="bg-white  py-10 px-6 md:px-8 lg:px-12" id="services">
      <div className="mx-auto max-w-7xl space-y-10">
        {/* Section Heading */}
        <div className="mx-auto max-w-3xl text-center space-y-1">
          <h1 className="text-sm font-semibold uppercase tracking-[0.15em] text-[#0057B8]">
            What We Do
          </h1>

          <h2 className=" text-xl font-bold tracking-tight text-gray-950 md:text-3xl">
            Engineering Solutions Across Multiple Disciplines
          </h2>

          <p className=" text-sm md:text-base  text-gray-600 ">
            From design and installation to maintenance and support, we provide
            reliable solutions that power homes, businesses and industries.
          </p>
        </div>

        {/* Service Cards */}
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4 ">
          {servicess.map((service) => (
            <ServiceCard key={service.title} service={service} />
          ))}
        </div>
      </div>
    </section>
  );
}

function ServiceCard({ service }: { service: (typeof servicess)[number] }) {
  const [isExpanded, setIsExpanded] = useState(false);

  const Icon = service.icon;

  return (
    <article className="group flex h-full flex-col p-6 gap-4 overflow-hidden rounded-xl border border-gray-200 bg-white transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
      {/* Image */}
      <div className="flex h-12 w-12 items-center justify-center rounded-md bg-[#082B78] text-white transition-colors duration-300 group-hover:bg-[#0057B8]">
        <Icon size={24} strokeWidth={1.8} />
      </div>
      {/* Content */}
      <div className="flex  flex-col ">
        <h3 className="text-md font-bold text-[#082B78]">{service.title}</h3>

        <p className=" text-sm leading-6 text-gray-600">
          {service.description}
        </p>

        {/* Sub-services - ONLY SHOW WHEN EXPANDED */}
        {isExpanded && (
          <ul className="mt-5 space-y-3">
            {service.subServices.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2 text-sm text-gray-600"
              >
                <CheckCircle2
                  size={15}
                  className="mt-0.5 shrink-0 text-[#0057B8]"
                />

                <span>{item}</span>
              </li>
            ))}
          </ul>
        )}

        {/* Learn More / Show Less */}
        <button
          type="button"
          onClick={() => setIsExpanded((prev) => !prev)}
          className="group/button mt-auto inline-flex w-fit items-center gap-2 pt-4 text-sm font-semibold text-[#0057B8]"
        >
          {isExpanded ? "Show Less" : "Learn More"}

          <ArrowRight
            size={16}
            className={`transition-transform duration-300 ${
              isExpanded ? "-rotate-90" : "group-hover/button:translate-x-1"
            }`}
          />
        </button>
      </div>
    </article>
  );
}
