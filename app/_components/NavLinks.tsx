import { ChevronDown } from "lucide-react";
import Link from "next/link";
import { Dispatch, SetStateAction } from "react";

const navLinks = [
  { name: "Home", href: "/" },
  { name: "About Us", href: "/about" },
  { name: "Services", href: "/services", dropdown: true },
  { name: "Our Work", href: "/projects" },
  { name: "Products", href: "/products" },
];

type NavLinkProp = {
  isOpen: boolean;
  setIsOpen: Dispatch<SetStateAction<boolean>>;
};

export default function NavLinks({ isOpen, setIsOpen }: NavLinkProp) {
  return (
    <div
      className={`
  flex flex-col
  overflow-hidden
  border-t border-[#082B78]/50
  bg-white
  px-6
  transition-all duration-300 ease-in-out

  ${
    isOpen
      ? "max-h-[500px] py-5 opacity-100 translate-y-0"
      : "max-h-0 py-0 opacity-0 -translate-y-2"
  }

  lg:max-h-none
  lg:translate-y-0
  lg:overflow-visible
  lg:flex-row
  lg:items-center
  lg:gap-8
  lg:border-0
  lg:bg-transparent
  lg:p-0
  lg:opacity-100
`}
    >
      {navLinks.map((link) => (
        <Link
          key={link.name}
          href={link.href}
          onClick={() => setIsOpen(false)}
          className="py-2 text-sm font-medium text-gray-900 hover:text-[#0057B8]"
        >
          {link.name}
        </Link>
      ))}
      <button className=" rounded-md bg-[#082B78] px-6 py-3 text-sm font-semibold text-white lg:hidden">
        <Link href="/contact" className="cursor-pointer">
          Contact Us
        </Link>
      </button>
    </div>
  );
}
