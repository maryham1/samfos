"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight, ArrowUpRight } from "lucide-react";

import { useQuery } from "@tanstack/react-query";
import { getPublicAdvertisements } from "@/app/src/services/public/product.service";

export default function AdvertisementBanner() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [failedImages, setFailedImages] = useState<string[]>([]);

  const { data, isLoading } = useQuery({
    queryKey: ["public-advertisements"],
    queryFn: getPublicAdvertisements,
    staleTime: 5 * 60 * 1000,
  });

  const advertisements = [...(data?.advertisements ?? [])]
    .filter((advertisement) => advertisement.isActive)
    .sort((a, b) => a.displayOrder - b.displayOrder);

  // Exclude advertisements whose images failed to load.
  const availableAdvertisements = advertisements.filter(
    (advertisement) => !failedImages.includes(advertisement.id),
  );

  // Keep the active index within the available advertisements.
  useEffect(() => {
    if (activeIndex >= availableAdvertisements.length) {
      setActiveIndex(0);
    }
  }, [activeIndex, availableAdvertisements.length]);

  const next = () => {
    if (availableAdvertisements.length <= 1) return;

    setActiveIndex((current) => (current + 1) % availableAdvertisements.length);
  };

  const previous = () => {
    if (availableAdvertisements.length <= 1) return;

    setActiveIndex((current) =>
      current === 0 ? availableAdvertisements.length - 1 : current - 1,
    );
  };

  // Automatically move to the next available advertisement.
  useEffect(() => {
    if (availableAdvertisements.length <= 1) return;

    const interval = window.setInterval(() => {
      setActiveIndex(
        (current) => (current + 1) % availableAdvertisements.length,
      );
    }, 5000);

    return () => window.clearInterval(interval);
  }, [availableAdvertisements.length]);

  // Skip advertisements with broken images.
  const handleImageError = (advertisementId: string) => {
    setFailedImages((current) =>
      current.includes(advertisementId)
        ? current
        : [...current, advertisementId],
    );
  };

  if (isLoading || availableAdvertisements.length === 0) {
    return null;
  }

  const advertisement = availableAdvertisements[activeIndex];

  const content = (
    <div className="group relative grid mt-12 min-h-[420px] grid-cols-1 overflow-hidden rounded-xl bg-[#082B78] sm:min-h-[320px] lg:min-h-[360px] lg:grid-cols-2">
      {/* LEFT: ADVERTISEMENT TEXT */}
      <div className="relative z-10 flex flex-col justify-center px-6 py-9 text-white sm:px-10 lg:px-12 lg:py-12">
        <h2 className="max-w-xl text-2xl font-bold leading-tight sm:text-3xl lg:text-4xl">
          {advertisement.title}
        </h2>

        {advertisement.description && (
          <p className="mt-4 max-w-lg text-sm leading-6 text-white/85 sm:text-base">
            {advertisement.description}
          </p>
        )}

        {advertisement.link && (
          <span className="mt-6 inline-flex w-fit items-center gap-2 rounded-md bg-white px-5 py-3 text-sm font-semibold text-[#082B78] transition hover:bg-blue-50">
            Explore offer
            <ArrowUpRight size={17} />
          </span>
        )}
      </div>

      {/* RIGHT: ADVERTISEMENT IMAGE */}
      <div className="relative flex min-h-[220px] items-center justify-center p-4 sm:min-h-[260px] lg:min-h-[360px] lg:p-6">
        <div className="relative h-[220px] w-full sm:h-[260px] lg:h-[320px]">
          <Image
            key={advertisement.id}
            src={advertisement.imageUrl}
            alt={advertisement.title}
            fill
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-contain transition duration-500 group-hover:scale-[1.02]"
            priority={activeIndex === 0}
            onError={() => handleImageError(advertisement.id)}
          />
        </div>
      </div>

      {/* DECORATIVE BACKGROUND */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#082B78]/10 via-[#082B78]/10 to-[#0B4595]/10" />
    </div>
  );

  return (
    <section className="relative">
      {advertisement.link ? (
        <Link
          href={advertisement.link}
          target={advertisement.link.startsWith("http") ? "_blank" : undefined}
          rel={
            advertisement.link.startsWith("http")
              ? "noopener noreferrer"
              : undefined
          }
          aria-label={`View ${advertisement.title}`}
          className="block"
        >
          {content}
        </Link>
      ) : (
        content
      )}

      {/* CAROUSEL CONTROLS */}
      {availableAdvertisements.length > 1 && (
        <>
          <div className="absolute bottom-4 right-4 z-20 flex items-center gap-2 sm:bottom-6 sm:right-6">
            <button
              type="button"
              onClick={previous}
              aria-label="Previous advertisement"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-[#082B78] transition hover:bg-white"
            >
              <ChevronLeft size={19} />
            </button>

            <button
              type="button"
              onClick={next}
              aria-label="Next advertisement"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-[#082B78] transition hover:bg-white"
            >
              <ChevronRight size={19} />
            </button>
          </div>

          <div className="absolute bottom-5 left-6 z-20 flex gap-1.5 sm:left-10 lg:left-12">
            {availableAdvertisements.map((item, index) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveIndex(index)}
                aria-label={`Show advertisement ${index + 1}`}
                className={`h-1.5 rounded-full transition-all ${
                  index === activeIndex ? "w-6 bg-white" : "w-2 bg-white/50"
                }`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
