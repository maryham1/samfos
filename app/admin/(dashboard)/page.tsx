"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import {
  ArrowRight,
  Package,
  Megaphone,
  ShoppingCart,
  Users,
  Plus,
} from "lucide-react";

import { getAdminProducts } from "@/app/src/services/admin/product.service";
import type { AdminRole } from "@/app/src/types/admin";
import { getDashboardStats } from "@/app/src/services/admin/dashboard.service";

interface AdminDashboardPageProps {
  adminRole?: AdminRole;
}

interface OverviewStats {
  products: number;
  advertisements: number;
  orders: number;
}

interface RecentOrder {
  orderId: string;
  orderNumber: string;
  customerName: string;
  totalAmount: string;
  paymentStatus: string;
  orderStatus: string;
  numberOfItems: number;
  createdAt: string;
}

const initialStats: OverviewStats = {
  products: 0,
  advertisements: 0,
  orders: 0,
};

export default function AdminDashboardPage({
  adminRole,
}: AdminDashboardPageProps) {
  const [stats, setStats] = useState<OverviewStats>(initialStats);
  const [recentOrders, setRecentOrders] = useState<RecentOrder[]>([]);
  const [statsLoading, setStatsLoading] = useState(true);
  const [statsError, setStatsError] = useState("");

  const canManageAdmins = adminRole === "SUPER_ADMIN" || adminRole === "ADMIN";

  // --------------------------------------------------
  // LOAD DASHBOARD STATISTICS
  // --------------------------------------------------

  useEffect(() => {
    let isMounted = true;

    const loadDashboardStats = async () => {
      try {
        setStatsLoading(true);
        setStatsError("");

        // Fetch dashboard statistics and products together.
        const [dashboardResponse, productsResponse] = await Promise.all([
          getDashboardStats(),
          getAdminProducts(),
        ]);

        if (!isMounted) return;

        setStats({
          // Use the same product list used by the Products page.
          products: productsResponse.products.length,

          advertisements: dashboardResponse.dashboard.advertisements.total,

          orders: dashboardResponse.dashboard.orders.total,
        });

        setRecentOrders(dashboardResponse.dashboard.recentOrders || []);
      } catch (error) {
        console.error("Unable to load dashboard statistics:", error);

        if (isMounted) {
          setStatsError("Unable to load dashboard statistics.");
        }
      } finally {
        if (isMounted) {
          setStatsLoading(false);
        }
      }
    };

    void loadDashboardStats();

    return () => {
      isMounted = false;
    };
  }, []);

  // --------------------------------------------------
  // OVERVIEW CARDS
  // --------------------------------------------------

  const overviewCards = [
    {
      title: "Total Products",
      value: stats.products,
      description: "Products listed in your store",
      icon: Package,
      color: "bg-blue-50 text-blue-600",
    },
    {
      title: "Total Advertisements",
      value: stats.advertisements,
      description: "Advertisements created",
      icon: Megaphone,
      color: "bg-purple-50 text-purple-600",
    },
    {
      title: "Total Orders",
      value: stats.orders,
      description: "Customer orders received",
      icon: ShoppingCart,
      color: "bg-amber-50 text-amber-600",
    },
  ];

  // --------------------------------------------------
  // HELPERS
  // --------------------------------------------------

  const formatAmount = (amount: string) => {
    const value = Number(amount);

    if (Number.isNaN(value)) return amount;

    return `₦${value.toLocaleString("en-NG", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("en-NG", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const getStatusStyle = (status: string) => {
    switch (status.toUpperCase()) {
      case "DELIVERED":
        return "bg-green-50 text-green-700";

      case "PROCESSING":
        return "bg-blue-50 text-blue-700";

      case "PENDING_PAYMENT":
        return "bg-amber-50 text-amber-700";

      case "CANCELLED":
        return "bg-red-50 text-red-700";

      default:
        return "bg-gray-100 text-gray-600";
    }
  };

  const formatStatus = (status: string) => {
    return status.replaceAll("_", " ");
  };

  // --------------------------------------------------
  // RENDER
  // --------------------------------------------------

  return (
    <div className="min-h-full bg-[#F5F7FC] px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1600px] space-y-7">
        {/* Page heading */}
        <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#3459E6]">
              SAMFOS ENGINEERING
            </p>

            <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#101D3B] sm:text-3xl">
              Dashboard Overview
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              Here's an overview of your store activities and performance.
            </p>
          </div>

          <Link
            href="/admin/products"
            className="inline-flex w-fit items-center justify-center gap-2 rounded-lg bg-[#3459E6] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#2848C7]"
          >
            <Plus size={18} />
            Add Product
          </Link>
        </section>

        {/* Business Summary */}
        <section>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold text-[#101D3B]">
              Business Summary
            </h2>

            <span className="text-xs text-gray-400">Overview</span>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {overviewCards.map((card) => {
              const Icon = card.icon;

              return (
                <div
                  key={card.title}
                  className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-xl ${card.color}`}
                    >
                      <Icon size={22} />
                    </div>
                  </div>

                  <p className="mt-5 text-sm font-medium text-gray-500">
                    {card.title}
                  </p>

                  <h3 className="mt-1 text-3xl font-bold text-[#101D3B]">
                    {statsLoading ? (
                      <span className="text-gray-300">...</span>
                    ) : (
                      card.value.toLocaleString()
                    )}
                  </h3>

                  <p className="mt-2 text-xs text-gray-400">
                    {card.description}
                  </p>
                </div>
              );
            })}
          </div>

          {statsError && (
            <p className="mt-3 text-sm text-red-500">{statsError}</p>
          )}
        </section>

        {/* Recent Orders */}
        <section>
          <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-gray-100 p-5">
              <div>
                <h2 className="font-bold text-[#101D3B]">Recent Orders</h2>

                <p className="mt-1 text-xs text-gray-400">
                  Latest orders from your customers.
                </p>
              </div>

              <Link
                href="/admin/orders"
                className="flex items-center gap-1 text-sm font-semibold text-[#3459E6] hover:underline"
              >
                View All
                <ArrowRight size={15} />
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[650px] text-left">
                <thead className="bg-[#F8F9FC]">
                  <tr className="text-xs font-semibold text-gray-500">
                    <th className="px-5 py-4">Order ID</th>
                    <th className="px-5 py-4">Customer</th>
                    <th className="px-5 py-4">Amount</th>
                    <th className="px-5 py-4">Items</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Date</th>
                  </tr>
                </thead>

                <tbody>
                  {statsLoading ? (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-5 py-12 text-center text-sm text-gray-400"
                      >
                        Loading recent orders...
                      </td>
                    </tr>
                  ) : recentOrders.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-5 py-12 text-center">
                        <ShoppingCart
                          size={25}
                          className="mx-auto text-gray-300"
                        />

                        <p className="mt-3 text-sm font-semibold text-[#101D3B]">
                          No orders available
                        </p>

                        <p className="mt-1 text-xs text-gray-400">
                          Recent customer orders will appear here.
                        </p>
                      </td>
                    </tr>
                  ) : (
                    recentOrders.map((order) => (
                      <tr
                        key={order.orderId}
                        className="border-t border-gray-100 text-sm"
                      >
                        <td className="px-5 py-4 font-semibold text-[#101D3B]">
                          {order.orderNumber}
                        </td>

                        <td className="px-5 py-4 text-gray-600">
                          {order.customerName}
                        </td>

                        <td className="px-5 py-4 font-medium text-[#101D3B]">
                          {formatAmount(order.totalAmount)}
                        </td>

                        <td className="px-5 py-4 text-gray-600">
                          {order.numberOfItems}
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(
                              order.orderStatus,
                            )}`}
                          >
                            {formatStatus(order.orderStatus)}
                          </span>
                        </td>

                        <td className="px-5 py-4 text-gray-500">
                          {formatDate(order.createdAt)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Products and Advertisements */}
        <section className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {/* Products */}
          <Link
            href="/admin/products"
            className="group rounded-xl border border-gray-100 bg-white p-5 shadow-sm transition hover:shadow-md"
          >
            <div className="flex items-center justify-between">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <Package size={23} />
              </div>

              <ArrowRight
                size={19}
                className="text-gray-400 transition group-hover:translate-x-1 group-hover:text-[#3459E6]"
              />
            </div>

            <h3 className="mt-5 font-bold text-[#101D3B]">
              Product Management
            </h3>

            <p className="mt-2 text-sm leading-6 text-gray-500">
              Add new products, update existing product information and manage
              your store catalogue.
            </p>
          </Link>

          {/* Advertisements */}
          <Link
            href="/admin/advertisements"
            className="group rounded-xl border border-gray-100 bg-white p-5 shadow-sm transition hover:shadow-md"
          >
            <div className="flex items-center justify-between">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
                <Megaphone size={23} />
              </div>

              <ArrowRight
                size={19}
                className="text-gray-400 transition group-hover:translate-x-1 group-hover:text-[#3459E6]"
              />
            </div>

            <h3 className="mt-5 font-bold text-[#101D3B]">
              Advertisement Management
            </h3>

            <p className="mt-2 text-sm leading-6 text-gray-500">
              Create and manage the advertisements displayed on your store.
            </p>
          </Link>
        </section>

        {/* Admin Management */}
        {canManageAdmins && (
          <section className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                  <Users size={23} />
                </div>

                <div>
                  <h2 className="font-bold text-[#101D3B]">
                    Admin & Staff Management
                  </h2>

                  <p className="mt-1 text-sm leading-6 text-gray-500">
                    Manage administrator accounts and create staff accounts for
                    your team.
                  </p>
                </div>
              </div>

              <Link
                href="/admin/admins"
                className="inline-flex w-fit shrink-0 items-center gap-2 rounded-lg bg-[#082B78] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#061F59]"
              >
                Manage Admins
                <ArrowRight size={16} />
              </Link>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
