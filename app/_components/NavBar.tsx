"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, ShoppingCart } from "lucide-react";

import NavLinks from "./NavLinks";
import { useCart } from "../src/context/CartContext";

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();

  const { itemCount, isHydrated } = useCart();

  // Show shopping actions only within the products section.
  const showShoppingActions =
    pathname === "/products" ||
    pathname.startsWith("/products/") ||
    pathname === "/cart" ||
    pathname === "/checkout";

  return (
    <nav className="fixed left-0 top-0 z-50 w-full bg-white shadow-sm">
      <div className="flex items-center justify-between px-4 py-3 md:px-6 lg:px-10">
        {/* Logo */}
        <Link href="/">
          <Image
            src="/logo.png"
            alt="Samfos Engineering"
            width={150}
            height={55}
            priority
            className="h-auto w-[55px] object-contain"
          />
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden lg:block">
          <NavLinks isOpen={isOpen} setIsOpen={setIsOpen} />
        </div>

        {/* Desktop Actions */}
        <div className="hidden items-center gap-5 lg:flex">
          {showShoppingActions && (
            <>
              <CartLink itemCount={itemCount} isHydrated={isHydrated} />
            </>
          )}

          <Link
            href="/contact"
            className="rounded-md bg-[#082B78] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#0057B8]"
          >
            Contact Us
          </Link>
        </div>

        {/* Mobile Actions */}
        <div className="flex items-center gap-4 lg:hidden">
          {showShoppingActions && (
            <>
              <CartLink itemCount={itemCount} isHydrated={isHydrated} />
            </>
          )}

          <button
            type="button"
            onClick={() => setIsOpen((prev) => !prev)}
            className="text-[#082B78]"
            aria-label="Toggle navigation"
            aria-expanded={isOpen}
          >
            {isOpen ? <X size={27} /> : <Menu size={27} />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation */}
      <div className="lg:hidden">
        <NavLinks isOpen={isOpen} setIsOpen={setIsOpen} />
      </div>
    </nav>
  );
}

function CartLink({
  itemCount,
  isHydrated,
}: {
  itemCount: number;
  isHydrated: boolean;
}) {
  return (
    <Link
      href="/cart"
      aria-label={`Shopping cart, ${itemCount} items`}
      className="relative inline-flex items-center text-[#082B78] transition hover:text-[#008FE8]"
    >
      <ShoppingCart size={22} />

      {isHydrated && itemCount > 0 && (
        <span className="absolute -right-2.5 -top-2.5 flex h-[19px] min-w-[19px] items-center justify-center rounded-full bg-[#0057B8] px-1 text-[10px] font-bold text-white">
          {itemCount > 99 ? "99+" : itemCount}
        </span>
      )}
    </Link>
  );
}
