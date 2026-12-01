"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ShoppingBag,
  ShoppingCart,
  Plus,
  Minus,
  Trash2,
  ArrowLeft,
  PackageOpen,
  ShieldCheck,
} from "lucide-react";

import { useCart } from "@/app/src/context/CartContext";

const formatPrice = (amount: number) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 2,
  }).format(amount);

export default function CartPage() {
  const {
    items,
    itemCount,
    subtotal,
    isHydrated,
    removeFromCart,
    updateQuantity,
    clearCart,
  } = useCart();

  if (!isHydrated) {
    return (
      <main className="min-h-screen bg-[#F5F7FC] px-4 pb-16 pt-28">
        <div className="mx-auto max-w-7xl animate-pulse">
          <div className="h-8 w-48 rounded bg-gray-200" />
          <div className="mt-8 h-64 rounded-xl bg-gray-200" />
        </div>
      </main>
    );
  }

  const hasUnavailableItems = items.some(
    ({ product, quantity }) =>
      product.availability !== "IN_STOCK" || product.stockQuantity < quantity,
  );

  return (
    <main className="min-h-screen bg-[#F5F7FC] px-4 pb-16 pt-28 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl">
        {/* Page heading */}
        <div className="mb-8">
          <Link
            href="/products"
            className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-[#082B78]"
          >
            <ArrowLeft size={16} />
            Continue Shopping
          </Link>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-gray-950 sm:text-3xl">
                Shopping Cart
              </h1>

              <p className="mt-2 text-sm text-gray-500">
                Review your selected products before proceeding to checkout.
              </p>
            </div>

            {items.length > 0 && (
              <span className="rounded-full bg-blue-50 px-4 py-2 text-xs font-semibold text-[#082B78]">
                {itemCount} {itemCount === 1 ? "Item" : "Items"}
              </span>
            )}
          </div>
        </div>

        {/* Empty cart */}
        {items.length === 0 ? (
          <div className="rounded-xl border border-gray-100 bg-white px-5 py-20 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-blue-50 text-[#082B78]">
              <ShoppingBag size={30} />
            </div>

            <h2 className="mt-6 text-lg font-bold text-gray-900">
              Your cart is empty
            </h2>

            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-gray-500">
              You haven't added any products to your cart yet. Explore our
              products and find what you need.
            </p>

            <Link
              href="/products"
              className="mt-7 inline-flex items-center gap-2 rounded-lg bg-[#082B78] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#0057B8]"
            >
              <ShoppingCart size={17} />
              Browse Products
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[1fr_350px]">
            {/* Cart items */}
            <section className="overflow-hidden rounded-xl border border-gray-100 bg-white">
              <div className="flex items-center justify-between border-b border-gray-100 px-5 py-5 sm:px-6">
                <h2 className="font-bold text-gray-900">
                  Cart Items ({items.length})
                </h2>

                <button
                  type="button"
                  onClick={clearCart}
                  className="inline-flex items-center gap-2 text-xs font-semibold text-red-500 transition hover:text-red-700"
                >
                  <Trash2 size={15} />
                  Clear Cart
                </button>
              </div>

              <div className="divide-y divide-gray-100">
                {items.map(({ product, quantity }) => {
                  const isAvailable =
                    product.availability === "IN_STOCK" &&
                    product.stockQuantity > 0;

                  const hasStock =
                    isAvailable && quantity <= product.stockQuantity;

                  return (
                    <div
                      key={product.productId}
                      className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:p-6"
                    >
                      {/* Product image */}
                      <Link
                        href={`/products/${product.productId}`}
                        className="relative h-28 w-full shrink-0 overflow-hidden rounded-lg bg-[#F5F7FC] sm:h-28 sm:w-28"
                      >
                        <Image
                          src={product.productImage}
                          alt={product.name}
                          fill
                          sizes="112px"
                          className="object-cover"
                        />
                      </Link>

                      {/* Product information */}
                      <div className="min-w-0 flex-1">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-[#0057B8]">
                          {product.category.replaceAll("_", " ")}
                        </p>

                        <Link
                          href={`/products/${product.productId}`}
                          className="mt-1 block font-semibold text-gray-900 transition hover:text-[#0057B8]"
                        >
                          {product.name}
                        </Link>

                        <p className="mt-2 text-sm font-bold text-[#082B78]">
                          {formatPrice(Number(product.price))}
                        </p>

                        {/* <p
                          className={`mt-2 text-xs font-medium ${
                            hasStock ? "text-green-600" : "text-red-500"
                          }`}
                        >
                          {!isAvailable
                            ? "Currently unavailable"
                            : !hasStock
                              ? `Only ${product.stockQuantity} available`
                              : `${product.stockQuantity} available`}
                        </p> */}
                      </div>

                      {/* Quantity controls and total */}
                      <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                        <div className="flex items-center overflow-hidden rounded-lg border border-gray-200">
                          <button
                            type="button"
                            aria-label={`Decrease quantity of ${product.name}`}
                            disabled={quantity <= 1}
                            onClick={() =>
                              updateQuantity(product.productId, quantity - 1)
                            }
                            className="flex h-9 w-9 items-center justify-center text-gray-600 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <Minus size={14} />
                          </button>

                          <span className="flex h-9 min-w-10 items-center justify-center border-x border-gray-200 px-2 text-sm font-semibold text-gray-800">
                            {quantity}
                          </span>

                          <button
                            type="button"
                            aria-label={`Increase quantity of ${product.name}`}
                            disabled={
                              !isAvailable || quantity >= product.stockQuantity
                            }
                            onClick={() =>
                              updateQuantity(product.productId, quantity + 1)
                            }
                            className="flex h-9 w-9 items-center justify-center text-gray-600 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <Plus size={14} />
                          </button>
                        </div>

                        <div className="text-right">
                          <p className="text-sm font-bold text-gray-900">
                            {formatPrice(Number(product.price) * quantity)}
                          </p>

                          <button
                            type="button"
                            onClick={() => removeFromCart(product.productId)}
                            className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-red-500 transition hover:text-red-700"
                          >
                            <Trash2 size={13} />
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* <div className="border-t border-gray-100 px-5 py-4 sm:px-6">
                <Link
                  href="/products"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#082B78] transition hover:text-[#0057B8]"
                >
                  <ArrowLeft size={16} />
                  Continue Shopping
                </Link>
              </div> */}
            </section>

            {/* Order summary */}
            <aside className="rounded-xl border border-gray-100 bg-white p-5 sm:p-6 lg:sticky lg:top-28">
              <h2 className="text-lg font-bold text-gray-900">Order Summary</h2>

              <div className="mt-6 space-y-4">
                <div className="flex items-center justify-between text-sm text-gray-600">
                  <span>Items ({itemCount})</span>
                  <span>{formatPrice(subtotal)}</span>
                </div>

                <div className="flex items-center justify-between text-sm text-gray-600">
                  <span>Subtotal</span>
                  <span className="font-medium text-gray-900">
                    {formatPrice(subtotal)}
                  </span>
                </div>

                <div className="flex items-center justify-between text-sm text-gray-600">
                  <span>Delivery</span>
                  <span className="text-xs text-gray-400">
                    Calculated at checkout
                  </span>
                </div>

                <div className="border-t border-gray-100 pt-4">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-gray-900">
                      Estimated Total
                    </span>

                    <span className="text-lg font-bold text-[#082B78]">
                      {formatPrice(subtotal)}
                    </span>
                  </div>

                  <p className="mt-2 text-[11px] leading-5 text-gray-400">
                    Delivery charges, if applicable, will be added during
                    checkout.
                  </p>
                </div>
              </div>

              {hasUnavailableItems && (
                <div className="mt-5 rounded-lg border border-red-100 bg-red-50 p-3 text-xs leading-5 text-red-600">
                  Some products are unavailable or exceed the current stock.
                  Remove them or adjust their quantities before checkout.
                </div>
              )}

              <Link
                href="/checkout"
                aria-disabled={hasUnavailableItems}
                onClick={(event) => {
                  if (hasUnavailableItems) {
                    event.preventDefault();
                  }
                }}
                className={`mt-6 flex w-full items-center justify-center rounded-lg px-5 py-3.5 text-sm font-semibold text-white transition ${
                  hasUnavailableItems
                    ? "cursor-not-allowed bg-gray-400"
                    : "bg-[#082B78] hover:bg-[#0057B8]"
                }`}
              >
                Proceed to Checkout
              </Link>

              <div className="mt-5 flex items-center justify-center gap-2 text-xs text-gray-500">
                <ShieldCheck size={16} className="text-green-600" />
                Secure checkout
              </div>

              {/* <p className="mt-3 text-center text-[11px] text-gray-400">
                No account required. You can checkout as a guest.
              </p> */}
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}
