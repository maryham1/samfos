"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  Megaphone,
  ShoppingCart,
  CreditCard,
  Settings,
  UserCog,
  X,
} from "lucide-react";

import type { AdminRole } from "@/app/src/types/admin";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  adminRole?: AdminRole;
}

export default function Sidebar({ isOpen, onClose, adminRole }: SidebarProps) {
  const pathname = usePathname();

  // All roles can access the main dashboard navigation.
  const navigationItems = [
    {
      label: "Dashboard",
      href: "/admin",
      icon: LayoutDashboard,
    },
    {
      label: "Products",
      href: "/admin/products",
      icon: Package,
    },
    {
      label: "Advertisements",
      href: "/admin/advertisements",
      icon: Megaphone,
    },
    {
      label: "Orders",
      href: "/admin/orders",
      icon: ShoppingCart,
    },

    // {
    //   label: "Payments",
    //   href: "/admin/payments",
    //   icon: CreditCard,
    // },
    // {
    //   label: "Settings",
    //   href: "/admin/settings",
    //   icon: Settings,
    // },

    // Only ADMIN and SUPER_ADMIN can manage admin accounts.
    ...(adminRole === "SUPER_ADMIN" || adminRole === "ADMIN"
      ? [
          {
            label: "Manage Admins",
            href: "/admin/admins",
            icon: UserCog,
          },
        ]
      : []),
  ];

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/50 md:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col bg-[#151F30] text-white transition-transform duration-300 ease-in-out md:sticky md:top-0 md:z-30 md:h-screen md:min-h-screen md:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Logo and mobile close button */}
        <div className="flex h-[76px] shrink-0 items-center justify-between border-b border-white/10 px-5">
          <Image
            src="/logo.png"
            alt="Samfos Engineering"
            width={180}
            height={65}
            priority
            className="h-auto max-h-[55px] w-[170px] object-contain brightness-0 invert"
          />

          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            className="rounded-lg p-2 text-slate-300 transition hover:bg-white/10 hover:text-white md:hidden"
          >
            <X size={21} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-5">
          {navigationItems.map((item) => {
            const Icon = item.icon;

            const isActive =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname === item.href ||
                  pathname.startsWith(`${item.href}/`);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={`flex items-center gap-4 rounded-lg px-3 py-3 text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? "bg-[#3459E6] text-white shadow-md shadow-blue-950/20"
                    : "text-slate-200 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon size={20} strokeWidth={2} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="shrink-0 px-5 pb-7">
          <div className="border-t border-white/10 pt-5 text-xs leading-5 text-slate-400">
            <p>SAMFOS Admin</p>
            <p>v1.0.0</p>
          </div>
        </div>
      </aside>
    </>
  );
}
