"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import NavLinks from "./NavLinks";

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <nav className="fixed left-0 top-0 z-50 w-full bg-white shadow-sm">
      {/* Top Navbar */}
      <div className="flex items-center justify-between px-4 py-3 md:px-6  lg:px-10">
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

        {/* Desktop CTA */}
        <button className="hidden rounded-md bg-[#082B78] px-6 py-3 text-sm font-semibold text-white lg:block">
          <Link href="/contact" className="cursor-pointer">
            Contact Us
          </Link>
        </button>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          className="text-[#082B78] lg:hidden"
          aria-label="Toggle navigation"
        >
          {isOpen ? <X size={28} /> : <Menu size={28} />}
        </button>
      </div>

      {/* Mobile Navigation */}
      <div className="lg:hidden">
        <NavLinks isOpen={isOpen} setIsOpen={setIsOpen} />
      </div>
    </nav>
  );
}
