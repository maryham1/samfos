"use client";

import Link from "next/link";
import { ShoppingCart, Eye, CheckCircle2, XCircle } from "lucide-react";
import toast from "react-hot-toast";

import type { Product } from "@/app/src/types/product";
import { useCart } from "@/app/src/context/CartContext";

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const { addToCart } = useCart();

  const isAvailable =
    product.availability === "IN_STOCK" && product.stockQuantity > 0;

  const handleAddToCart = () => {
    const added = addToCart(product);

    if (added) {
      toast.success(`${product.name} added to cart`);
    } else {
      toast.error(
        product.stockQuantity < 1
          ? "This product is currently out of stock"
          : `Only ${product.stockQuantity} unit(s) available`,
      );
    }
  };

  const categoryLabel = product.category.replaceAll("_", " ");

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-gray-200 bg-white transition duration-300 hover:-translate-y-1 hover:border-[#082B78]/20 hover:shadow-lg">
      {/* Product image */}
      {/* <Link
        href={`/products/${product.productId}`}
        className="relative flex  aspect-[4/3] overflow-hidden bg-[#F5F7FA]"
      >
        <div>
            
        </div>
        <img
          src={product.productImage}
          alt={product.name}
          loading="lazy"
          className="h-full  object-contain p-5 transition duration-500 group-hover:scale-105"
        />

        <span className="absolute left-3 top-3 rounded-md bg-[#082B78] px-2.5 py-1 text-[9px] font-semibold uppercase tracking-wide text-white">
          {categoryLabel}
        </span>

        {!isAvailable && (
          <span className="absolute right-3 top-3 rounded-md bg-red-100 px-2.5 py-1 text-[9px] font-semibold text-red-700">
            Out of Stock
          </span>
        )}

        <span className="absolute bottom-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#082B78] opacity-0 shadow-sm transition group-hover:opacity-100">
          <Eye size={17} />
        </span>
      </Link> */}

      {/* Product image */}
      <Link
        href={`/products/${product.productId}`}
        className="relative block aspect-[4/3] overflow-hidden bg-[#F5F7FA]"
      >
        <img
          src={product.productImage}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />

        <span className="absolute left-3 top-3 rounded-md bg-[#082B78] px-2.5 py-1 text-[9px] font-semibold uppercase tracking-wide text-white">
          {categoryLabel}
        </span>

        {/* {!isAvailable && (
          <span className="absolute right-3 top-3 rounded-md bg-red-100 px-2.5 py-1 text-[9px] font-semibold text-red-700">
            Out of Stock
          </span>
        )} */}

        <span className="absolute bottom-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#082B78] opacity-0 shadow-sm transition group-hover:opacity-100">
          <Eye size={17} />
        </span>
      </Link>

      {/* Product information */}
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="mb-2 flex items-center gap-1.5">
          {isAvailable ? (
            <>
              <CheckCircle2 size={13} className="text-green-600" />
              <span className="text-[11px] font-medium text-green-700">
                In Stock
              </span>
            </>
          ) : (
            <>
              <XCircle size={13} className="text-red-500" />
              <span className="text-[11px] font-medium text-red-600">
                Out of stock
              </span>
            </>
          )}
        </div>

        <Link href={`/products/${product.productId}`}>
          <h3 className="line-clamp-2 min-h-12 text-sm font-semibold leading-6 text-gray-900 transition hover:text-[#0057B8] sm:text-base">
            {product.name}
          </h3>
        </Link>

        <p className="-mt-2 line-clamp-2 min-h-10 text-xs leading-5 text-gray-500">
          {product.description}
        </p>

        <div className="space-y-2 mt-4">
          <p className="text-lg font-bold text-[#082B78]">
            ₦
            {Number(product.price).toLocaleString("en-NG", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </p>

          <button
            type="button"
            onClick={handleAddToCart}
            disabled={!isAvailable}
            className="flex w-full items-center justify-center gap-2 rounded-md bg-[#082B78] px-4 py-3 text-xs font-semibold text-white transition hover:bg-[#0057B8] disabled:cursor-not-allowed disabled:bg-gray-300 disabled:text-gray-500 sm:text-sm"
          >
            <ShoppingCart size={16} />
            {isAvailable ? "Add to Cart" : "Out of Stock"}
          </button>
        </div>
      </div>
    </article>
  );
}
