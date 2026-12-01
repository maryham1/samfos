"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useCart } from "@/app/src/context/CartContext";
import { verifyPayment } from "@/app/src/services/public/order.service";

interface ConfirmedOrder {
  orderNumber: string;
  customerName: string;
  totalAmount: number;
  paymentStatus: string;
  orderStatus: string;
  trackingToken: string;
}

type PaymentState = "verifying" | "success" | "processing" | "failed";

function PaymentCallbackContent() {
  const { clearCart } = useCart();

  const [status, setStatus] = useState<PaymentState>("verifying");
  const [message, setMessage] = useState("Verifying your payment...");
  const [order, setOrder] = useState<ConfirmedOrder | null>(null);
  const [reference, setReference] = useState("");

  const verify = useCallback(
    async (paymentReference: string) => {
      setStatus("verifying");
      setMessage("Verifying your payment...");

      try {
        const response = await verifyPayment(paymentReference);

        if (response.processing) {
          setStatus("processing");
          setMessage(
            "Your payment is being processed. Please check again shortly.",
          );
          return;
        }

        if (response.success && response.order?.paymentStatus === "SUCCESS") {
          const confirmedOrder: ConfirmedOrder = {
            orderNumber: response.order.orderNumber,
            customerName: response.order.customerName,
            totalAmount: Number(response.order.totalAmount),
            paymentStatus: response.order.paymentStatus,
            orderStatus: response.order.orderStatus,
            trackingToken: response.order.trackingToken,
          };

          setOrder(confirmedOrder);
          setStatus("success");
          setMessage("Your payment was successful.");

          sessionStorage.setItem(
            "samfos-completed-order",
            JSON.stringify(confirmedOrder),
          );

          sessionStorage.removeItem("samfos-payment-reference");

          // Clear only after the backend confirms successful payment.
          clearCart();
          return;
        }

        setStatus("failed");
        setMessage("We could not confirm your payment.");
      } catch (error) {
        console.error("Payment verification error:", error);
        setStatus("failed");
        setMessage(
          error instanceof Error
            ? error.message
            : "Unable to verify your payment. Please try again.",
        );
      }
    },
    [clearCart],
  );

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);

    const paymentReference = params.get("reference") || params.get("trxref");

    if (!paymentReference) {
      setStatus("failed");
      setMessage("No payment reference was found.");
      return;
    }

    setReference(paymentReference);
    void verify(paymentReference);
  }, [verify]);

  return (
    <main className="flex min-h-[70vh] items-center justify-center bg-[#F5F7FC] px-4 py-12">
      <section className="w-full max-w-xl rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm">
        {status === "verifying" && (
          <div className="mx-auto mb-5 h-12 w-12 animate-spin rounded-full border-4 border-gray-200 border-t-[#082B78]" />
        )}

        {status === "success" && (
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-3xl text-green-700">
            ✓
          </div>
        )}

        {status === "processing" && (
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-blue-100 text-3xl text-[#082B78]">
            ...
          </div>
        )}

        {status === "failed" && (
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-red-100 text-3xl text-red-600">
            !
          </div>
        )}

        <h1 className="text-2xl font-bold text-[#082B78]">
          {status === "success"
            ? "Payment Successful"
            : status === "processing"
              ? "Payment Processing"
              : status === "failed"
                ? "Payment Not Confirmed"
                : "Confirming Payment"}
        </h1>

        <p className="mt-3 text-gray-600">{message}</p>

        {status === "success" && order && (
          <div className="mt-7 rounded-xl bg-gray-50 p-5 text-left">
            <div className="flex justify-between gap-4 border-b border-gray-200 pb-3">
              <span className="text-sm text-gray-500">Order Number</span>
              <span className="text-right text-sm font-semibold text-[#082B78]">
                {order.orderNumber}
              </span>
            </div>

            <div className="flex justify-between gap-4 border-b border-gray-200 py-3">
              <span className="text-sm text-gray-500">Customer</span>
              <span className="text-right text-sm font-medium text-gray-800">
                {order.customerName}
              </span>
            </div>

            <div className="flex justify-between gap-4 border-b border-gray-200 py-3">
              <span className="text-sm text-gray-500">Amount Paid</span>
              <span className="text-right text-sm font-semibold text-[#082B78]">
                {new Intl.NumberFormat("en-NG", {
                  style: "currency",
                  currency: "NGN",
                }).format(order.totalAmount)}
              </span>
            </div>

            <div className="flex justify-between gap-4 pt-3">
              <span className="text-sm text-gray-500">Payment Status</span>
              <span className="text-sm font-semibold text-green-700">
                Confirmed
              </span>
            </div>
          </div>
        )}

        {status === "success" && order && (
          <div className="mt-7 space-y-3">
            <Link
              href={`/track-order?orderNumber=${encodeURIComponent(
                order.orderNumber,
              )}&trackingToken=${encodeURIComponent(order.trackingToken)}`}
              className="block w-full rounded-lg bg-[#082B78] px-5 py-3 font-semibold text-white hover:bg-blue-900"
            >
              Track Your Order
            </Link>

            <Link
              href="/products"
              className="block w-full rounded-lg border border-gray-300 px-5 py-3 font-semibold text-gray-700 hover:bg-gray-50"
            >
              Continue Shopping
            </Link>
          </div>
        )}

        {status === "processing" && (
          <button
            type="button"
            onClick={() => void verify(reference)}
            className="mt-7 w-full rounded-lg bg-[#082B78] px-5 py-3 font-semibold text-white hover:bg-blue-900"
          >
            Check Payment Again
          </button>
        )}

        {status === "failed" && (
          <div className="mt-7 space-y-3">
            {reference && (
              <button
                type="button"
                onClick={() => void verify(reference)}
                className="w-full rounded-lg bg-[#082B78] px-5 py-3 font-semibold text-white hover:bg-blue-900"
              >
                Retry Verification
              </button>
            )}

            <Link
              href="/cart"
              className="block w-full rounded-lg border border-gray-300 px-5 py-3 font-semibold text-gray-700 hover:bg-gray-50"
            >
              Return to Cart
            </Link>
          </div>
        )}

        {status === "verifying" && (
          <p className="mt-6 text-xs text-gray-500">
            Please do not close this page while we verify your payment.
          </p>
        )}
      </section>
    </main>
  );
}

export default function PaymentCallbackPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-[70vh] items-center justify-center">
          <p className="text-gray-500">Loading payment confirmation...</p>
        </main>
      }
    >
      <PaymentCallbackContent />
    </Suspense>
  );
}
