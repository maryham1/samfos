"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Headphones, Mail, Phone } from "lucide-react";

import { AnimatePresence, motion } from "motion/react";
import { projects, services, strengths } from "../constants/static-data";
import ScrollReveal from "../_components/ScrollReveal";
import FloatingContact from "../_components/FloatingContact";

// export const metadata = {
//   title: "Home",
// };

const heroBackgrounds = [
  {
    src: "/herosection-images/heroSection-bg.png",
    alt: "Samfos Engineering electrical installation",
  },
  {
    src: "/herosection-images/mechanical.png",
    alt: "Samfos Engineering mechanical engineering systems",
  },
  {
    src: "/herosection-images/air-conditioning.png",
    alt: "Samfos Engineering air conditioning installation",
  },
  {
    src: "/herosection-images/solar-and-power.png",
    alt: "Samfos Engineering solar and power installation",
  },
];

export default function Home() {
  return (
    <>
      <Hero />

      {/* Bottom Strengths */}
      <div className="w-full bg-[#082B78]">
        <ScrollReveal>
          <div className="mx-auto grid max-w-7xl grid-cols-2 px-6 md:grid-cols-4 lg:grid-cols-4 md:px-8 lg:px-12">
            {strengths.map((item, index) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.title}
                  className={`flex flex-col gap-4 px-4 py-5 lg:px-6 ${
                    index !== 0
                      ? "border-t border-white/15 sm:border-t-0 sm:border-l"
                      : ""
                  }`}
                >
                  {/* Icon */}
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#008FE8]/60">
                    <Icon size={22} className="text-white" />
                  </div>

                  {/* Text */}
                  <div>
                    <h3 className="text-sm font-semibold text-white">
                      {item.title}
                    </h3>

                    <p className="mt-1 text-xs leading-5 text-white/65">
                      {item.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </ScrollReveal>
      </div>

      {/* About section */}
      <About />

      {/* Services */}
      <Services />

      {/* Our work */}
      <OurWork />

      {/* Engineering CTA */}
      <EngineeringCTA />

      <FloatingContact />
    </>
  );
}

export function Hero() {
  const [activeBackground, setActiveBackground] = useState(0);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setActiveBackground((current) => (current + 1) % heroBackgrounds.length);
    }, 5000);

    return () => window.clearInterval(interval);
  }, []);

  return (
    <section id="home" className="relative overflow-hidden bg-[#061426]">
      {/* Automatically rotating background images */}
      <div className="absolute inset-0">
        <AnimatePresence mode="sync">
          <motion.div
            key={heroBackgrounds[activeBackground].src}
            initial={{ opacity: 0, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{
              opacity: { duration: 1.2, ease: "easeInOut" },
              scale: { duration: 6, ease: "linear" },
            }}
            className="absolute inset-0"
          >
            <Image
              src={heroBackgrounds[activeBackground].src}
              alt={heroBackgrounds[activeBackground].alt}
              fill
              priority={activeBackground === 0}
              sizes="100vw"
              className="object-cover object-center"
            />
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Dark overlay */}
      <div className="absolute inset-0 bg-[#061426]/80" />

      {/* Content */}
      <div className="relative z-10 mx-auto mt-15 flex flex-col justify-center gap-10 px-6 py-10 md:px-8 lg:px-12">
        {/* Small heading */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.7,
            delay: 0.2,
            ease: "easeOut",
          }}
          className="space-y-4"
        >
          <p className="text-xs font-semibold uppercase tracking-wide text-[#00B9E8]">
            Welcome to Samfos Engineering
          </p>

          {/* Main heading */}
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.8,
              delay: 0.35,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="text-2xl font-bold leading-[1.1] tracking-tight text-white md:text-4xl lg:text-5xl"
          >
            Engineering Solutions.
            <br />
            <span className="text-[#008FE8]">Powering</span> Your{" "}
            <span className="text-[#008FE8]">Progress.</span>
          </motion.h1>

          {/* Description */}
          <motion.p
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.8,
              delay: 0.5,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="max-w-[620px] text-base leading-7 text-white/85 lg:text-md"
          >
            We deliver dependable mechanical, electrical, air conditioning and
            solar solutions that ensure safety, efficiency and long-term
            performance.
          </motion.p>
        </motion.div>

        {/* CTA Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.8,
            delay: 0.7,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="flex flex-col gap-4 sm:flex-row"
        >
          <button className="group inline-flex items-center justify-center gap-3 rounded-md bg-[#082B78] px-7 py-3.5 text-sm font-semibold text-white transition-all duration-300 hover:bg-[#0054C7]">
            <Link href="/services">Our Services</Link>

            <ArrowRight
              size={18}
              className="transition-transform duration-300 group-hover:translate-x-1"
            />
          </button>

          <button className="group inline-flex items-center justify-center gap-3 rounded-md bg-white px-7 py-3.5 text-sm font-semibold text-[#082B78] transition-all duration-300 hover:bg-gray-100">
            <Link href="/products">Shop our products</Link>

            <ArrowRight
              size={18}
              className="transition-transform duration-300 group-hover:translate-x-1"
            />
          </button>
        </motion.div>
      </div>
    </section>
  );
}

export function About() {
  return (
    <section id="about" className="bg-white px-6 py-10 md:px-8 lg:px-12">
      <ScrollReveal>
        <div className="mx-auto grid max-w-7xl items-center gap-12 md:grid-cols-2 lg:grid-cols-2 lg:gap-0">
          {/* Left content */}
          <ScrollReveal>
            <div className="max-w-xl space-y-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#008FE8]">
                About Us
              </p>

              {/* Heading */}
              <h2 className="text-2xl font-bold leading-tight tracking-tight text-gray-950 md:text-3xl lg:text-[40px]">
                Engineering Excellence.
                <br />
                Built On <span className="text-[#0057B8]">Trust.</span>
              </h2>

              {/* Description */}
              <div className="text-[15px] leading-7 text-gray-600 md:w-[350px] lg:w-[500px]">
                <p>
                  Samfos Engineering is a reputable group of Mechanical &
                  Electrical Engineers delivering high-quality engineering
                  solutions across a wide range of industries.
                </p>

                <p>
                  Our commitment to safety, innovation, and customer
                  satisfaction sets us apart.
                </p>
              </div>

              {/* CTA */}
              <button className="group inline-flex items-center gap-3 rounded-md bg-[#082B78] px-6 py-3.5 text-sm font-semibold text-white transition-all duration-300 hover:bg-[#061f59]">
                <Link href="/about">Learn More About Us</Link>

                <ArrowRight
                  size={17}
                  className="transition-transform duration-300 group-hover:translate-x-1"
                />
              </button>
            </div>
          </ScrollReveal>

          {/* Right image */}
          <ScrollReveal>
            <div className="grid grid-cols-2 gap-4">
              {/* Main Image */}
              <div className="relative h-[250px] overflow-hidden rounded-xl md:h-[350px]">
                <Image
                  src="/samfos-projects/mechanical.png"
                  alt="Samfos Engineering mechanical installation"
                  fill
                  className="object-cover transition-transform duration-500 hover:scale-105"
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
          </ScrollReveal>
        </div>
      </ScrollReveal>
    </section>
  );
}

export function Services() {
  return (
    <section id="services" className="bg-[#f2f7ff] px-6 py-10 md:px-8 lg:px-12">
      <ScrollReveal>
        <div className="mx-auto max-w-7xl space-y-4">
          {/* Section Header */}
          <div className="mx-auto max-w-2xl space-y-2 text-center">
            <p className="text-xs font-semibold uppercase tracking-wide text-[#008FE8]">
              Our Services
            </p>

            <h2 className="text-2xl font-bold tracking-tight text-gray-950 sm:text-4xl">
              What We Do
            </h2>

            <div className="mx-auto mt-2 h-[3px] w-12 bg-[#00A9E0]" />
          </div>

          {/* Services Grid */}
          <ScrollReveal>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {services.map((service) => {
                const Icon = service.icon;

                return (
                  <div
                    key={service.title}
                    className="group flex flex-col rounded-xl border border-gray-200 bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[#0057B8]/20 hover:shadow-lg"
                  >
                    {/* Icon */}
                    <div className="flex h-12 w-12 items-center justify-center rounded-md bg-[#082B78] text-white transition-colors duration-300 group-hover:bg-[#0057B8]">
                      <Icon size={24} strokeWidth={1.8} />
                    </div>

                    {/* Content */}
                    <h3 className="mt-6 text-lg font-semibold text-gray-950">
                      {service.title}
                    </h3>

                    <p className="mt-3 flex-1 text-sm leading-6 text-gray-600">
                      {service.description}
                    </p>

                    {/* Link */}
                    <Link
                      href={service.href}
                      className="group/link mt-6 inline-flex w-fit items-center gap-2 text-sm font-semibold text-[#0057B8]"
                    >
                      Explore Services
                      <ArrowRight
                        size={16}
                        className="transition-transform duration-300 group-hover/link:translate-x-1"
                      />
                    </Link>
                  </div>
                );
              })}
            </div>
          </ScrollReveal>
        </div>
      </ScrollReveal>
    </section>
  );
}

export function OurWork() {
  return (
    <section id="work" className="bg-[#f2f7ff] px-6 py-10 md:px-8 lg:px-12">
      <ScrollReveal>
        <div className="mx-auto max-w-7xl space-y-4">
          {/* Section Header */}
          <div className="space-y-2 text-center">
            <p className="text-xs font-semibold uppercase tracking-wide text-[#008FE8]">
              Our Work
            </p>

            <h2 className="text-2xl font-bold tracking-tight text-gray-950 sm:text-3xl">
              Some Of Our Completed Projects
            </h2>

            <div className="mx-auto mt-42h-[3px] w-12 bg-[#00A9E0]" />
          </div>

          {/* Projects */}
          <ScrollReveal>
            <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
              {projects.map((project) => (
                <article
                  key={project.title}
                  className="group overflow-hidden rounded-xl border border-gray-200 bg-white transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
                >
                  {/* Image */}
                  <div className="relative aspect-[4/3] overflow-hidden">
                    <Image
                      src={project.image}
                      alt={project.title}
                      fill
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 20vw"
                    />
                  </div>

                  {/* Content */}
                  <div className="p-5">
                    <h3 className="text-base font-semibold text-gray-950">
                      {project.title}
                    </h3>

                    <p className="mt-2 text-sm leading-6 text-gray-600">
                      {project.description}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </ScrollReveal>

          {/* View More */}
          <ScrollReveal>
            <div className="flex justify-center">
              <button className="group inline-flex items-center gap-3 rounded-md border border-[#0057B8] px-6 py-3 text-sm font-semibold text-[#0057B8] transition-all duration-300 hover:bg-[#0057B8] hover:text-white">
                <Link href="/projects">View More Projects</Link>

                <ArrowRight
                  size={17}
                  className="transition-transform duration-300 group-hover:translate-x-1"
                />
              </button>
            </div>
          </ScrollReveal>
        </div>
      </ScrollReveal>
    </section>
  );
}

export function EngineeringCTA() {
  return (
    <section className="bg-white px-6 py-10 md:px-8 lg:px-12">
      <ScrollReveal>
        <div>
          <div className="rounded-xl bg-[#082B78] px-10 py-10 text-white">
            <div className="flex flex-col gap-8 md:flex-row lg:items-center lg:justify-between">
              {/* Left */}
              <div className="flex items-center gap-5">
                {/* Icon */}
                <div className="hidden h-14 w-14 shrink-0 items-center justify-center rounded-full border border-white/30 bg-white/10 sm:flex">
                  <Headphones size={28} strokeWidth={1.5} />
                </div>

                {/* Text */}
                <div className="w-auto md:w-[160px] lg:w-[300px]">
                  <h2 className="text-lg font-bold md:text-xl">
                    Need Engineering Solutions?
                  </h2>

                  <p className="mt-2 max-w-md text-sm leading-6 text-white/75">
                    Let&apos;s discuss how we can help you with reliable and
                    efficient engineering solutions.
                  </p>
                </div>
              </div>

              {/* Contact Details */}
              <div className="flex items-center gap-3">
                <Phone size={28} strokeWidth={1.8} />

                <div>
                  <p className="text-xs text-white/60">Call Us</p>

                  <a
                    href="tel:09035539038"
                    className="text-sm font-medium hover:text-[#00A9E0]"
                  >
                    0903 553 9038
                  </a>

                  <a
                    href="tel:08051445579"
                    className="block text-sm font-medium hover:text-[#00A9E0]"
                  >
                    0805 144 5579
                  </a>
                </div>
              </div>

              {/* Email */}
              <div className="flex items-center gap-3">
                <Mail size={28} strokeWidth={1.8} />

                <div>
                  <p className="text-xs text-white/60">Email Us</p>

                  <a
                    href="mailto:samfosengineering@gmail.com"
                    className="text-sm font-medium hover:text-[#00A9E0]"
                  >
                    samfosengr@gmail.com
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </ScrollReveal>
    </section>
  );
}
