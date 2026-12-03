"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

import { getPublicAboutImages } from "@/app/src/services/public/website-content.service";
import type { SiteImage } from "@/app/src/types/website-content";

interface DisplayImage {
  src: string;
  alt: string;
}

const fallbackImages: DisplayImage[] = [
  {
    src: "/samfos-projects/mechanical.png",
    alt: "Samfos Engineering mechanical installation",
  },
  {
    src: "/samfos-projects/project4.jpg",
    alt: "Samfos Engineering solar installation",
  },
  {
    src: "/samfos-projects/project5.jpg",
    alt: "Samfos Engineering electrical installation",
  },
];

function AboutImagesSkeleton() {
  return (
    <div
      className="grid grid-cols-2 gap-4"
      aria-label="Loading About images"
      aria-busy="true"
    >
      <div className="h-[250px] animate-pulse rounded-xl bg-gray-200 md:h-[350px]" />

      <div className="flex flex-col gap-4">
        <div className="h-[115px] animate-pulse rounded-xl bg-gray-200 md:h-[165px]" />
        <div className="h-[115px] animate-pulse rounded-xl bg-gray-200 md:h-[165px]" />
      </div>
    </div>
  );
}

function AboutImageGallery({ images }: { images: DisplayImage[] }) {
  // One image
  if (images.length === 1) {
    return (
      <div className="relative h-[280px] overflow-hidden rounded-xl md:h-[400px]">
        <Image
          src={images[0].src}
          alt={images[0].alt}
          fill
          unoptimized
          sizes="(max-width: 768px) 100vw, 50vw"
          className="object-cover transition-transform duration-500 hover:scale-105"
        />
      </div>
    );
  }

  // Two images
  if (images.length === 2) {
    return (
      <div className="grid grid-cols-2 gap-4">
        {images.map((image, index) => (
          <div
            key={`${image.src}-${index}`}
            className="relative h-[250px] overflow-hidden rounded-xl md:h-[350px]"
          >
            <Image
              src={image.src}
              alt={image.alt}
              fill
              unoptimized
              sizes="(max-width: 768px) 50vw, 25vw"
              className="object-cover transition-transform duration-500 hover:scale-105"
            />
          </div>
        ))}
      </div>
    );
  }

  // Three images
  return (
    <div className="grid grid-cols-2 gap-4">
      <div className="relative h-[250px] overflow-hidden rounded-xl md:h-[350px]">
        <Image
          src={images[0].src}
          alt={images[0].alt}
          fill
          unoptimized
          sizes="(max-width: 768px) 50vw, 30vw"
          className="object-cover transition-transform duration-500 hover:scale-105"
        />
      </div>

      <div className="flex flex-col gap-4">
        {images.slice(1, 3).map((image, index) => (
          <div
            key={`${image.src}-${index}`}
            className="relative min-h-[115px] flex-1 overflow-hidden rounded-xl md:min-h-[165px]"
          >
            <Image
              src={image.src}
              alt={image.alt}
              fill
              unoptimized
              sizes="(max-width: 768px) 50vw, 20vw"
              className="object-cover transition-transform duration-500 hover:scale-105"
            />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function AboutDetails() {
  const [aboutImages, setAboutImages] =
    useState<DisplayImage[]>(fallbackImages);

  const [loading, setLoading] = useState(true);

  // Fetch About images from the backend, following the homepage approach.
  useEffect(() => {
    let isMounted = true;

    async function loadAboutImages() {
      try {
        const images: SiteImage[] = await getPublicAboutImages();

        if (!isMounted || !images.length) return;

        // Use the API response directly.
        // The public API should return only active About images.
        setAboutImages(
          images.slice(0, 3).map((image) => ({
            src: image.imageUrl,
            alt: image.alt || "Samfos Engineering",
          })),
        );
      } catch (error) {
        console.error("Failed to load About images:", error);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadAboutImages();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <section id="about" className="bg-white px-6 py-10 md:px-8 lg:px-12">
      <div className="mx-auto grid max-w-7xl items-center gap-12 md:grid-cols-2 lg:grid-cols-2 lg:gap-0">
        {/* Left content */}
        <div className="max-w-xl space-y-4">
          <h2 className="text-2xl font-bold leading-tight tracking-tight text-gray-950 md:text-3xl lg:text-[40px]">
            Engineering Excellence.
            <br />
            Built On <span className="text-[#0057B8]">Trust.</span>
          </h2>

          <div className="text-[15px] leading-7 text-gray-600 md:w-[350px] lg:w-[500px]">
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

        {/* Right images */}
        <div>
          {loading ? (
            <AboutImagesSkeleton />
          ) : (
            <AboutImageGallery images={aboutImages} />
          )}
        </div>
      </div>
    </section>
  );
}
