"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  AlertCircle,
  CheckCircle2,
  Clock3,
  Loader2,
  MapPin,
  Package,
  RefreshCw,
  Truck,
  CreditCard,
  CalendarDays,
  ArrowLeft,
  PackageCheck,
} from "lucide-react";

import { ApiError } from "@/app/src/lib/api";

import {
  getOrderByTrackingToken,
  type TrackedOrder,
  type TrackedOrderStatus,
} from "@/app/src/services/public/order.service";

// ============================================================
// ORDER STATUS CONFIGURATION
// ============================================================

const orderStages: {
  status: TrackedOrderStatus;
  label: string;
  description: string;
}[] = [
  {
    status: "PAID",
    label: "Payment Confirmed",
    description: "Your payment has been verified.",
  },
  {
    status: "PROCESSING",
    label: "Processing",
    description: "Your order is being prepared.",
  },
  {
    status: "READY_FOR_DELIVERY",
    label: "Ready for Delivery",
    description: "Your order is ready to leave our facility.",
  },
  {
    status: "SHIPPED",
    label: "Shipped",
    description: "Your order has been dispatched.",
  },
  {
    status: "OUT_FOR_DELIVERY",
    label: "Out for Delivery",
    description: "Your order is on its way to you.",
  },
  {
    status: "DELIVERED",
    label: "Delivered",
    description: "Your order has been successfully delivered.",
  },
];

const statusLabels: Record<TrackedOrderStatus, string> = {
  PENDING_PAYMENT: "Pending Payment",
  PAID: "Payment Confirmed",
  PROCESSING: "Processing",
  READY_FOR_DELIVERY: "Ready for Delivery",
  SHIPPED: "Shipped",
  OUT_FOR_DELIVERY: "Out for Delivery",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
};

// ============================================================
// HELPERS
// ============================================================

function formatPrice(value: number | string) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 2,
  }).format(Number(value));
}

function formatDate(value: string) {
  return new Date(value).toLocaleString("en-NG", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function getErrorMessage(error: unknown) {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error) return error.message;

  return "Unable to retrieve your order. Please try again.";
}

function getCurrentStageIndex(status: TrackedOrderStatus) {
  if (status === "PENDING_PAYMENT") return -1;

  return orderStages.findIndex((stage) => stage.status === status);
}

// ============================================================
// STATUS BADGE
// ============================================================

function StatusBadge({ status }: { status: TrackedOrderStatus }) {
  const styles: Record<TrackedOrderStatus, string> = {
    PENDING_PAYMENT: "bg-amber-50 text-amber-700 border-amber-200",
    PAID: "bg-green-50 text-green-700 border-green-200",
    PROCESSING: "bg-blue-50 text-blue-700 border-blue-200",
    READY_FOR_DELIVERY: "bg-indigo-50 text-indigo-700 border-indigo-200",
    SHIPPED: "bg-purple-50 text-purple-700 border-purple-200",
    OUT_FOR_DELIVERY: "bg-cyan-50 text-cyan-700 border-cyan-200",
    DELIVERED: "bg-green-50 text-green-700 border-green-200",
    CANCELLED: "bg-red-50 text-red-700 border-red-200",
  };

  return (
    <span
      className={`inline-flex rounded-full border px-3 py-1.5 text-xs font-semibold ${styles[status]}`}
    >
      {statusLabels[status]}
    </span>
  );
}

// ============================================================
// MAIN TRACKING PAGE
// ============================================================

export default function TrackOrderPage({
  params,
}: {
  params: Promise<{ trackingToken: string }>;
}) {
  const [trackingToken, setTrackingToken] = useState("");

  const [order, setOrder] = useState<TrackedOrder | null>(null);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [error, setError] = useState("");

  // ----------------------------------------------------------
  // GET TRACKING TOKEN FROM URL
  // ----------------------------------------------------------

  useEffect(() => {
    let active = true;

    params.then((resolvedParams) => {
      if (active) {
        setTrackingToken(resolvedParams.trackingToken);
      }
    });

    return () => {
      active = false;
    };
  }, [params]);

  // ----------------------------------------------------------
  // FETCH ORDER
  // ----------------------------------------------------------

  const fetchOrder = useCallback(
    async (manualRefresh = false) => {
      if (!trackingToken) return;

      if (manualRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      try {
        const response = await getOrderByTrackingToken(trackingToken);

        if (!response.success || !response.order) {
          throw new Error("Unable to retrieve this order.");
        }

        setOrder(response.order);
      } catch (err) {
        console.error("Track order error:", err);

        setError(getErrorMessage(err));
        setOrder(null);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [trackingToken],
  );

  useEffect(() => {
    if (trackingToken) {
      void fetchOrder();
    }
  }, [trackingToken, fetchOrder]);

  // ----------------------------------------------------------
  // LOADING
  // ----------------------------------------------------------

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F5F7FC] px-4">
        <div className="text-center">
          <Loader2 className="mx-auto h-10 w-10 animate-spin text-[#082B78]" />

          <p className="mt-4 font-medium text-gray-600">
            Retrieving your order information...
          </p>
        </div>
      </main>
    );
  }

  // ----------------------------------------------------------
  // ERROR
  // ----------------------------------------------------------

  if (error || !order) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F5F7FC] px-4 py-12">
        <section className="w-full max-w-lg rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-50">
            <AlertCircle className="h-8 w-8 text-red-600" />
          </div>

          <h1 className="mt-5 text-2xl font-bold text-[#082B78]">
            Unable to Find Your Order
          </h1>

          <p className="mt-3 text-sm leading-6 text-gray-600">
            {error || "We could not retrieve this order."}
          </p>

          <p className="mt-3 text-xs leading-5 text-gray-500">
            Please open the tracking link from your Samfos Engineering order
            confirmation email. If the problem continues, contact our support
            team.
          </p>

          <Link
            href="/"
            className="mt-7 inline-flex items-center justify-center gap-2 rounded-lg bg-[#082B78] px-6 py-3 font-semibold text-white transition hover:bg-blue-900"
          >
            <ArrowLeft size={17} />
            Back to Home
          </Link>
        </section>
      </main>
    );
  }

  const currentStageIndex = getCurrentStageIndex(order.orderStatus);

  const isCancelled = order.orderStatus === "CANCELLED";

  // ----------------------------------------------------------
  // PAGE
  // ----------------------------------------------------------

  return (
    <main className="min-h-screen bg-[#F5F7FC] px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        {/* HEADER */}

        <div className="mb-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#0057B8] hover:underline"
          >
            <ArrowLeft size={16} />
            Back to Home
          </Link>

          <div className="mt-6 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#008FE8]">
                Samfos Engineering
              </p>

              <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#082B78] sm:text-4xl">
                Track Your Order
              </h1>

              <p className="mt-2 text-sm leading-6 text-gray-600">
                Follow the progress of your order from payment confirmation to
                delivery.
              </p>
            </div>

            <button
              type="button"
              onClick={() => void fetchOrder(true)}
              disabled={refreshing}
              className="inline-flex items-center justify-center gap-2 self-start rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60 sm:self-auto"
            >
              <RefreshCw
                size={16}
                className={refreshing ? "animate-spin" : ""}
              />
              {refreshing ? "Refreshing..." : "Refresh Status"}
            </button>
          </div>
        </div>

        {/* ORDER SUMMARY */}

        <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm text-gray-500">Order Number</p>

              <h2 className="mt-1 break-all text-xl font-bold text-[#082B78] sm:text-2xl">
                {order.orderNumber}
              </h2>

              <p className="mt-2 text-xs text-gray-500">
                <CalendarDays className="mr-1 inline h-3.5 w-3.5" />
                Placed {formatDate(order.createdAt)}
              </p>
            </div>

            <div className="sm:text-right">
              <p className="mb-2 text-sm text-gray-500">Current Status</p>
              <StatusBadge status={order.orderStatus} />
            </div>
          </div>

          <div className="mt-7 grid gap-4 border-t border-gray-100 pt-6 sm:grid-cols-2">
            <div className="flex items-start gap-3">
              <div className="rounded-lg bg-blue-50 p-3 text-[#082B78]">
                <CreditCard size={20} />
              </div>

              <div>
                <p className="text-xs text-gray-500">Payment Status</p>
                <p className="mt-1 font-semibold text-gray-900">
                  {order.paymentStatus.replaceAll("_", " ")}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="rounded-lg bg-blue-50 p-3 text-[#082B78]">
                <Package size={20} />
              </div>

              <div>
                <p className="text-xs text-gray-500">Order Total</p>
                <p className="mt-1 font-bold text-[#082B78]">
                  {formatPrice(order.totalAmount)}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* CANCELLED NOTICE */}

        {isCancelled && (
          <section className="mt-6 rounded-xl border border-red-200 bg-red-50 p-5">
            <div className="flex items-start gap-3">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />

              <div>
                <h3 className="font-semibold text-red-800">
                  This order has been cancelled
                </h3>

                <p className="mt-1 text-sm leading-6 text-red-700">
                  Your order is no longer being processed. Please contact Samfos
                  Engineering if you need further assistance.
                </p>
              </div>
            </div>
          </section>
        )}

        {/* PENDING PAYMENT NOTICE */}

        {order.orderStatus === "PENDING_PAYMENT" && (
          <section className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-5">
            <div className="flex items-start gap-3">
              <Clock3 className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />

              <div>
                <h3 className="font-semibold text-amber-900">
                  Awaiting Payment Confirmation
                </h3>

                <p className="mt-1 text-sm leading-6 text-amber-800">
                  We have received your order. Your order will move to
                  processing after your payment has been verified.
                </p>
              </div>
            </div>
          </section>
        )}

        {/* ORDER PROGRESS */}

        {!isCancelled && (
          <section className="mt-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="mb-8">
              <h2 className="text-xl font-bold text-[#082B78]">
                Delivery Progress
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                See how far your order has progressed.
              </p>
            </div>

            <div className="space-y-7">
              {orderStages.map((stage, index) => {
                const completed = currentStageIndex >= index;
                const current = currentStageIndex === index;

                return (
                  <div key={stage.status} className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 ${
                          completed
                            ? "border-[#082B78] bg-[#082B78] text-white"
                            : "border-gray-200 bg-white text-gray-400"
                        }`}
                      >
                        {completed ? (
                          <CheckCircle2 size={20} />
                        ) : (
                          <span className="text-sm font-semibold">
                            {index + 1}
                          </span>
                        )}
                      </div>

                      {index !== orderStages.length - 1 && (
                        <div
                          className={`mt-2 min-h-8 w-0.5 ${
                            completed ? "bg-[#082B78]" : "bg-gray-200"
                          }`}
                        />
                      )}
                    </div>

                    <div className="flex-1 pb-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3
                          className={`font-semibold ${
                            completed ? "text-[#082B78]" : "text-gray-500"
                          }`}
                        >
                          {stage.label}
                        </h3>

                        {current && (
                          <span className="rounded-full bg-blue-50 px-2.5 py-1 text-[10px] font-bold uppercase text-[#0057B8]">
                            Current
                          </span>
                        )}
                      </div>

                      <p className="mt-1 text-sm leading-5 text-gray-500">
                        {stage.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* DELIVERY ADDRESS */}

        <section className="mt-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-blue-50 p-3 text-[#082B78]">
              <MapPin size={21} />
            </div>

            <div>
              <h2 className="font-bold text-[#082B78]">Delivery Address</h2>
              <p className="text-xs text-gray-500">
                Where your order will be delivered
              </p>
            </div>
          </div>

          <div className="mt-5 rounded-xl bg-gray-50 p-4">
            <p className="font-semibold text-gray-900">{order.customerName}</p>

            <p className="mt-2 text-sm leading-6 text-gray-600">
              {order.deliveryAddress}
              <br />
              {order.city}, {order.state}
            </p>
          </div>
        </section>

        {/* ORDER ITEMS */}

        <section className="mt-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-blue-50 p-3 text-[#082B78]">
              <PackageCheck size={21} />
            </div>

            <div>
              <h2 className="font-bold text-[#082B78]">Order Items</h2>

              <p className="text-xs text-gray-500">
                {order.items.length} product(s) in this order
              </p>
            </div>
          </div>

          <div className="mt-6 divide-y divide-gray-100">
            {order.items.map((item, index) => (
              <div
                key={`${item.product.productId}-${index}`}
                className="flex flex-col gap-4 py-5 sm:flex-row sm:items-center"
              >
                <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg border border-gray-200 bg-gray-50">
                  {item.product.productImage ? (
                    <Image
                      src={item.product.productImage}
                      alt={item.product.name}
                      fill
                      sizes="80px"
                      className="object-contain p-2"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-gray-400">
                      <Package size={28} />
                    </div>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="font-semibold text-gray-900">
                    {item.product.name}
                  </h3>

                  <p className="mt-1 text-sm text-gray-500">
                    Quantity: {item.quantity}
                  </p>

                  <p className="mt-1 text-sm text-gray-500">
                    Unit price: {formatPrice(item.unitPrice)}
                  </p>
                </div>

                <p className="font-bold text-[#082B78] sm:text-right">
                  {formatPrice(item.subtotal)}
                </p>
              </div>
            ))}
          </div>

          {/* TOTALS */}

          <div className="mt-5 space-y-3 border-t border-gray-200 pt-5">
            <div className="flex justify-between gap-4 text-sm text-gray-600">
              <span>Subtotal</span>
              <span>{formatPrice(order.subtotal)}</span>
            </div>

            <div className="flex justify-between gap-4 text-sm text-gray-600">
              <span>Delivery Fee</span>
              <span>{formatPrice(order.deliveryFee)}</span>
            </div>

            <div className="flex justify-between gap-4 border-t border-gray-100 pt-4 text-lg font-bold text-[#082B78]">
              <span>Total</span>
              <span>{formatPrice(order.totalAmount)}</span>
            </div>
          </div>
        </section>

        {/* STATUS HISTORY */}

        <section className="mt-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
          <h2 className="text-xl font-bold text-[#082B78]">Order Activity</h2>

          <p className="mt-1 text-sm text-gray-500">
            A record of updates made to your order.
          </p>

          <div className="mt-6 space-y-6">
            {[...order.statusHistory].reverse().map((history, index) => (
              <div
                key={`${history.status}-${history.createdAt}-${index}`}
                className="flex gap-3"
              >
                <div className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-50 text-[#082B78]">
                  {history.status === "DELIVERED" ? (
                    <CheckCircle2 size={18} />
                  ) : history.status === "SHIPPED" ||
                    history.status === "OUT_FOR_DELIVERY" ? (
                    <Truck size={18} />
                  ) : (
                    <Clock3 size={18} />
                  )}
                </div>

                <div className="min-w-0 flex-1 border-b border-gray-100 pb-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-semibold text-gray-900">
                      {statusLabels[history.status]}
                    </p>

                    <p className="text-xs text-gray-400">
                      {formatDate(history.createdAt)}
                    </p>
                  </div>

                  {history.note && (
                    <p className="mt-1 text-sm leading-6 text-gray-600">
                      {history.note}
                    </p>
                  )}

                  {history.location && (
                    <p className="mt-2 text-xs text-gray-500">
                      <MapPin className="mr-1 inline h-3.5 w-3.5" />
                      {history.location}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* FOOTER */}

        <div className="mt-8 rounded-xl bg-[#082B78] p-6 text-center text-white">
          <h3 className="text-lg font-bold">Need Help With Your Order?</h3>

          <p className="mt-2 text-sm leading-6 text-blue-100">
            If you have questions about your order or delivery, please contact
            Samfos Engineering.
          </p>

          <Link
            href="/contact"
            className="mt-5 inline-flex items-center justify-center rounded-lg bg-white px-6 py-3 text-sm font-semibold text-[#082B78] transition hover:bg-blue-50"
          >
            Contact Us
          </Link>
        </div>
      </div>
    </main>
  );
}
