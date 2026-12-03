"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BatteryCharging,
  BriefcaseBusiness,
  Building2,
  HardHat,
  Settings,
  Snowflake,
  Sun,
  Zap,
  type LucideIcon,
} from "lucide-react";

import type { Project, ProjectIconName } from "@/app/src/types/website-content";
import { getPublicProjects } from "@/app/src/services/public/website-content.service";

const projectIconMap: Record<ProjectIconName, LucideIcon> = {
  Sun,
  Zap,
  Snowflake,
  Settings,
  Building2,
  BatteryCharging,
};

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function loadProjects() {
      try {
        setLoading(true);
        setError("");

        const data = await getPublicProjects();

        if (isMounted) {
          setProjects(data);
        }
      } catch {
        if (isMounted) {
          setError("Unable to load projects. Please try again later.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    void loadProjects();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <>
      <ProjectsHero />
      <ProjectsGrid projects={projects} loading={loading} error={error} />
      <EngineeringCTA />
    </>
  );
}

function ProjectsHero() {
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

          <p className="max-w-2xl text-base leading-7 text-white/80 md:leading-8">
            Explore some of our completed mechanical, electrical, air
            conditioning and solar projects, delivered with precision, safety
            and attention to detail.
          </p>
        </div>
      </div>
    </section>
  );
}

function ProjectsGrid({
  projects,
  loading,
  error,
}: {
  projects: Project[];
  loading: boolean;
  error: string;
}) {
  return (
    <section className="bg-white px-6 py-10 md:px-8 lg:px-12">
      <div className="mx-auto max-w-7xl space-y-10">
        <div className="mx-auto max-w-2xl space-y-2 text-center">
          <h2 className="text-xl font-bold tracking-tight text-gray-950 md:text-3xl">
            Projects That Power Progress
          </h2>

          <p className="text-base text-gray-600">
            We take pride in every project we deliver, ensuring the highest
            standards of quality, safety and efficiency from start to finish.
          </p>
        </div>

        {loading ? (
          <ProjectsSkeleton />
        ) : error ? (
          <div className="rounded-xl border border-red-100 bg-red-50 px-6 py-12 text-center">
            <p className="text-sm font-medium text-red-600">{error}</p>
          </div>
        ) : projects.length === 0 ? (
          <div className="rounded-xl border border-gray-200 bg-gray-50 px-6 py-16 text-center">
            <BriefcaseBusiness
              size={35}
              className="mx-auto mb-4 text-gray-400"
            />

            <h3 className="text-lg font-semibold text-gray-800">
              No projects available yet
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              We're working on showcasing our projects here. Please check back
              soon.
            </p>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {projects.map((project) => {
              const Icon = projectIconMap[project.icon];

              return (
                <article
                  key={project.projectId}
                  className="group flex h-full flex-col overflow-hidden rounded-xl border border-gray-200 bg-white transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
                >
                  {/* Project Image */}
                  <div className="relative h-56 bg-gray-100">
                    <Image
                      src={project.imageUrl}
                      alt={project.title}
                      fill
                      unoptimized
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                      sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
                    />

                    {/* Project Icon */}
                    <div className="absolute bottom-1 left-5 flex h-12 w-12 translate-y-1/2 items-center justify-center rounded-lg bg-[#e8f1ff] text-[#082B78] shadow-md">
                      <Icon size={22} strokeWidth={1.8} />
                    </div>
                  </div>

                  {/* Project Details */}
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
        )}
      </div>
    </section>
  );
}

function ProjectsSkeleton() {
  return (
    <div
      className="grid gap-5 md:grid-cols-2 lg:grid-cols-3"
      aria-label="Loading projects"
      aria-busy="true"
    >
      {Array.from({ length: 6 }).map((_, index) => (
        <div
          key={index}
          className="overflow-hidden rounded-xl border border-gray-200 bg-white"
        >
          {/* Image Skeleton */}
          <div className="h-56 animate-pulse bg-gray-200" />

          {/* Content Skeleton */}
          <div className="space-y-4 px-5 pb-6 pt-9">
            <div className="h-5 w-2/3 animate-pulse rounded bg-gray-200" />

            <div className="space-y-2">
              <div className="h-3 w-full animate-pulse rounded bg-gray-100" />
              <div className="h-3 w-full animate-pulse rounded bg-gray-100" />
              <div className="h-3 w-4/5 animate-pulse rounded bg-gray-100" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function EngineeringCTA() {
  return (
    <section className="bg-white px-6 py-10 md:px-8 lg:px-12">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col gap-6 rounded-xl bg-[#082B78] px-8 py-10 text-white sm:px-8 lg:flex-row lg:items-center lg:justify-between lg:px-10 lg:py-9">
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
