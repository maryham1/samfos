"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Search,
  SlidersHorizontal,
  PackageOpen,
  RefreshCw,
} from "lucide-react";

import { getPublicProducts } from "@/app/src/services/public/product.service";

import type { ProductCategory } from "@/app/src/types/product";
import AdvertisementBanner from "@/app/_components/products/AdvertisementBanner";
import ProductCard from "@/app/_components/products/ProductCard";

const categories: {
  label: string;
  value: ProductCategory | "ALL";
}[] = [
  { label: "All Categories", value: "ALL" },
  { label: "Solar", value: "SOLAR" },
  { label: "Electrical", value: "ELECTRICAL" },
  { label: "Plumbing", value: "PLUMBING" },
  { label: "HVAC", value: "HVAC" },
  { label: "Fire Fighting", value: "FIRE_FIGHTING" },
];

type SortOption = "recently-updated" | "price-low" | "price-high" | "name";

export default function ProductsPage() {
  const [selectedCategory, setSelectedCategory] = useState<
    ProductCategory | "ALL"
  >("ALL");

  const [searchTerm, setSearchTerm] = useState("");
  const [sortOption, setSortOption] = useState<SortOption>("recently-updated");

  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: ["public-products", selectedCategory],
    queryFn: () =>
      getPublicProducts(
        selectedCategory === "ALL" ? undefined : selectedCategory,
      ),
    staleTime: 60 * 1000,
  });

  const products = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase();

    const filtered = (data?.products ?? []).filter((product) => {
      return (
        product.name.toLowerCase().includes(normalizedSearch) ||
        product.description.toLowerCase().includes(normalizedSearch) ||
        product.category.toLowerCase().includes(normalizedSearch)
      );
    });

    return [...filtered].sort((a, b) => {
      switch (sortOption) {
        case "price-low":
          return Number(a.price) - Number(b.price);

        case "price-high":
          return Number(b.price) - Number(a.price);

        case "name":
          return a.name.localeCompare(b.name);

        case "recently-updated":
        default:
          return (
            new Date(b.updatedAt ?? b.createdAt).getTime() -
            new Date(a.updatedAt ?? a.createdAt).getTime()
          );
      }
    });
  }, [data?.products, searchTerm, sortOption]);

  return (
    <div className="min-h-screen bg-[#F5F7FC] pt-[15px]">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 md:py-10 lg:px-10">
        {/* Advertisement */}
        <AdvertisementBanner />

        {/* Page heading and categories */}
        <section className="mt-10">
          <div className="mb-6">
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-gray-950 sm:text-3xl">
              Our Products Categories
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-600">
              Explore our range of high-quality electrical, mechanical and
              engineering products.
            </p>
          </div>

          {/* Category buttons */}
          <div className="mb-6 overflow-x-auto pb-2">
            <div className="flex min-w-max items-center gap-2">
              {categories.map((category) => {
                const isActive = selectedCategory === category.value;

                return (
                  <button
                    key={category.value}
                    type="button"
                    onClick={() => setSelectedCategory(category.value)}
                    aria-pressed={isActive}
                    className={`whitespace-nowrap rounded-lg border px-5 py-2.5 text-sm font-medium transition-all duration-200 ${
                      isActive
                        ? "border-[#082B78] bg-[#082B78] text-white shadow-sm"
                        : "border-gray-200 bg-white text-gray-600 hover:border-[#082B78] hover:text-[#082B78]"
                    }`}
                  >
                    {category.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Search and sorting */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_auto] lg:items-center">
            {/* Search */}
            <div className="relative w-full">
              <Search
                size={19}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="search"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="Search products..."
                aria-label="Search products"
                className="w-full rounded-lg border border-gray-200 bg-white py-3 pl-11 pr-4 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-[#082B78] focus:ring-2 focus:ring-blue-100"
              />
            </div>

            {/* Sorting */}
            <div className="flex items-center gap-2">
              <SlidersHorizontal size={17} className="shrink-0 text-gray-500" />

              <label
                htmlFor="product-sort"
                className="whitespace-nowrap text-xs font-medium text-gray-600"
              >
                Sort by:
              </label>

              <select
                id="product-sort"
                value={sortOption}
                onChange={(event) =>
                  setSortOption(event.target.value as SortOption)
                }
                className="min-w-0 flex-1 rounded-lg border border-gray-200 bg-white px-3 py-3 text-xs text-gray-700 outline-none transition focus:border-[#082B78] sm:text-sm"
              >
                <option value="recently-updated">Recently Updated</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="name">Name: A to Z</option>
              </select>
            </div>
          </div>
        </section>

        {/* Products section */}
        <section className="mt-8 pb-3">
          {isFetching && !isLoading && (
            <div className="mb-4 text-right text-xs text-gray-400">
              Updating products...
            </div>
          )}

          {/* Loading state */}
          {isLoading && (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {Array.from({ length: 8 }).map((_, index) => (
                <div
                  key={index}
                  className="overflow-hidden rounded-xl border border-gray-100 bg-white"
                >
                  <div className="aspect-[4/3] animate-pulse bg-gray-100" />

                  <div className="space-y-3 p-4">
                    <div className="h-3 w-1/3 animate-pulse rounded bg-gray-100" />
                    <div className="h-4 w-3/4 animate-pulse rounded bg-gray-100" />
                    <div className="h-4 w-1/2 animate-pulse rounded bg-gray-100" />
                    <div className="h-10 animate-pulse rounded bg-gray-100" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Error state */}
          {isError && (
            <div className="rounded-xl border border-red-100 bg-white px-5 py-12 text-center">
              <p className="font-semibold text-gray-900">
                Unable to load products
              </p>

              <p className="mt-2 text-sm text-gray-500">
                {error instanceof Error
                  ? error.message
                  : "Something went wrong. Please try again."}
              </p>

              <button
                type="button"
                onClick={() => refetch()}
                className="mt-5 inline-flex items-center gap-2 rounded-md bg-[#082B78] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0057B8]"
              >
                <RefreshCw size={15} />
                Try Again
              </button>
            </div>
          )}

          {/* Product grid */}
          {!isLoading && !isError && products.length > 0 && (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
              {products.map((product) => (
                <ProductCard key={product.productId} product={product} />
              ))}
            </div>
          )}

          {/* Empty state */}
          {!isLoading && !isError && products.length === 0 && (
            <div className="rounded-xl border border-gray-100 bg-white px-5 py-16 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-blue-50 text-[#082B78]">
                <PackageOpen size={27} />
              </div>

              <h3 className="mt-5 text-base font-bold text-gray-900">
                No products found
              </h3>

              <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-gray-500">
                {searchTerm
                  ? `We couldn't find products matching "${searchTerm}". Try another search.`
                  : "There are currently no products in this category. Please check back later."}
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
