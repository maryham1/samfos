"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import Image from "next/image";

import { useCart } from "@/app/src/context/CartContext";

import type {
  CardPaymentDetails,
  CreateOrderPayload,
} from "@/app/src/types/order";

import {
  createOrder,
  initializePayment,
  verifyPayment,
} from "@/app/src/services/public/order.service";

interface CheckoutForm {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  deliveryAddress: string;
  city: string;
  state: string;
  deliveryNote: string;
}

type CheckoutFieldErrors = Partial<Record<keyof CheckoutForm, string>>;

interface CompletedOrder {
  orderNumber: string;
  customerName: string;
  totalAmount: number;
  trackingToken: string;
}

type PaymentStage = "idle" | "verifying" | "processing" | "success";

const initialForm: CheckoutForm = {
  customerName: "",
  customerEmail: "",
  customerPhone: "",
  deliveryAddress: "",
  city: "",
  state: "",
  deliveryNote: "",
};

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 2,
  }).format(amount);

export default function CheckoutPage() {
  const { items, subtotal, isHydrated, clearCart } = useCart();

  const [form, setForm] = useState<CheckoutForm>(initialForm);

  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<CheckoutFieldErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);

  const [paymentStage, setPaymentStage] = useState<PaymentStage>("idle");

  const [completedOrder, setCompletedOrder] = useState<CompletedOrder | null>(
    null,
  );

  const [paymentReference, setPaymentReference] = useState("");

  const deliveryFee = 0;
  const total = subtotal + deliveryFee;

  const updateField = (field: keyof CheckoutForm, value: string) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));

    setFieldErrors((current) => ({
      ...current,
      [field]: undefined,
    }));
  };

  // ==========================================================
  // FORM VALIDATION
  // ==========================================================

  const validateForm = (): CheckoutFieldErrors => {
    const errors: CheckoutFieldErrors = {};

    if (form.customerName.trim().length < 2) {
      errors.customerName =
        "Please enter your full name (at least 2 characters).";
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.customerEmail.trim())) {
      errors.customerEmail = "Please enter a valid email address.";
    }

    if (!/^\+?[0-9\s()-]{7,20}$/.test(form.customerPhone.trim())) {
      errors.customerPhone = "Please enter a valid phone number.";
    }

    if (form.deliveryAddress.trim().length < 5) {
      errors.deliveryAddress =
        "Please enter a valid delivery address (at least 5 characters).";
    }

    if (form.city.trim().length < 2) {
      errors.city = "Please enter your city.";
    }

    if (form.state.trim().length < 2) {
      errors.state = "Please enter your state.";
    }

    return errors;
  };

  // ==========================================================
  // CONFIRM PAYMENT THROUGH BACKEND
  // ==========================================================

  const confirmPayment = useCallback(
    async (reference: string) => {
      if (isVerifying) return;

      setIsVerifying(true);
      setPaymentStage("verifying");
      setError("");

      try {
        const response = await verifyPayment(reference);

        // ----------------------------------------------------
        // PAYMENT SUCCESSFUL
        // ----------------------------------------------------

        if (
          response.success &&
          response.paymentStatus === "SUCCESS" &&
          response.order
        ) {
          const confirmedOrder: CompletedOrder = {
            orderNumber: response.order.orderNumber,
            customerName: response.order.customerName,
            totalAmount: Number(response.order.totalAmount),
            trackingToken: response.order.trackingToken,
          };

          setCompletedOrder(confirmedOrder);
          setPaymentStage("success");

          sessionStorage.setItem(
            "samfos-completed-order",
            JSON.stringify(confirmedOrder),
          );

          sessionStorage.removeItem("samfos-payment-reference");
          sessionStorage.removeItem("samfos-pending-order");

          // Only clear the cart after backend confirmation.
          clearCart();

          return;
        }

        // ----------------------------------------------------
        // PAYMENT PROCESSING
        // ----------------------------------------------------

        if (response.processing || response.paymentStatus === "PROCESSING") {
          setPaymentStage("processing");
          setPaymentReference(reference);

          setError(
            "Your payment is being processed. Please check again shortly.",
          );

          return;
        }

        // ----------------------------------------------------
        // PAYMENT STILL PENDING
        // ----------------------------------------------------

        if (response.paymentStatus === "PENDING" || response.success) {
          setPaymentStage("processing");
          setPaymentReference(reference);

          setError(
            "Payment confirmation is pending. Please check again shortly.",
          );

          return;
        }

        throw new Error(
          response.message || "We could not confirm your payment yet.",
        );
      } catch (err) {
        console.error("Payment verification error:", err);

        setPaymentReference(reference);
        setPaymentStage("processing");

        setError(
          err instanceof Error
            ? err.message
            : "Payment confirmation is pending. Please check again.",
        );
      } finally {
        setIsVerifying(false);
      }
    },
    [clearCart, isVerifying],
  );

  // ==========================================================
  // CHECKOUT SUBMISSION - CARD PAYMENT ONLY
  // ==========================================================

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    const validationErrors = validateForm();
    setFieldErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    if (!items.length) {
      setError("Your cart is empty.");
      return;
    }

    const unavailableItem = items.find(
      ({ product, quantity }) =>
        product.availability !== "IN_STOCK" || product.stockQuantity < quantity,
    );

    if (unavailableItem) {
      setError(
        `${unavailableItem.product.name} does not have enough stock. Please update your cart.`,
      );

      return;
    }

    setIsSubmitting(true);

    try {
      const payload: CreateOrderPayload = {
        customerName: form.customerName.trim(),
        customerEmail: form.customerEmail.trim().toLowerCase(),
        customerPhone: form.customerPhone.trim(),
        deliveryAddress: form.deliveryAddress.trim(),
        city: form.city.trim(),
        state: form.state.trim(),
        deliveryNote: form.deliveryNote.trim(),

        items: items.map(({ product, quantity }) => ({
          productId: product.productId,
          quantity,
        })),
      };

      // ------------------------------------------------------
      // 1. CREATE ORDER
      // ------------------------------------------------------

      const orderResponse = await createOrder(payload);

      if (!orderResponse.success || !orderResponse.order?.orderId) {
        throw new Error("Unable to create your order.");
      }

      sessionStorage.setItem(
        "samfos-pending-order",
        JSON.stringify({
          orderNumber: orderResponse.order.orderNumber,
          trackingToken: orderResponse.trackingToken,
          customerEmail: orderResponse.order.customerEmail,
        }),
      );

      // ------------------------------------------------------
      // 2. INITIALIZE CARD PAYMENT
      // ------------------------------------------------------

      const paymentResponse = await initializePayment(
        orderResponse.order.orderId,
        "CARD",
      );

      if (!paymentResponse.success || !paymentResponse.payment?.reference) {
        throw new Error(
          paymentResponse.message || "Unable to initialize card payment.",
        );
      }

      const payment = paymentResponse.payment;
      const reference = payment.reference;

      sessionStorage.setItem("samfos-payment-reference", reference);

      setPaymentReference(reference);

      const cardPayment = payment as CardPaymentDetails;

      if (!cardPayment.accessCode) {
        throw new Error("Unable to initialize card payment.");
      }

      // ------------------------------------------------------
      // 3. OPEN PAYSTACK CARD PAYMENT
      // ------------------------------------------------------

      const { default: Paystack } = await import("@paystack/inline-js");

      const popup = new Paystack();

      popup.resumeTransaction(cardPayment.accessCode, {
        onSuccess: (transaction) => {
          const confirmedReference = transaction.reference || reference;

          // Never trust the frontend callback alone.
          // Confirm the transaction through our backend.
          void confirmPayment(confirmedReference);

          setIsSubmitting(false);
        },

        onCancel: () => {
          setError(
            "Payment was cancelled. Your order has not been confirmed. You can try again.",
          );

          setIsSubmitting(false);
        },

        onError: (paymentError: { message?: string }) => {
          console.error("Paystack checkout error:", paymentError);

          setError(
            paymentError.message ||
              "Unable to load the secure payment window. Please try again.",
          );

          setIsSubmitting(false);
        },
      });
    } catch (err) {
      console.error("Checkout error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again.",
      );

      setIsSubmitting(false);
    }
  };

  // ==========================================================
  // LOADING
  // ==========================================================

  if (!isHydrated) {
    return (
      <main className="mx-auto max-w-6xl px-4 py-20">
        <p className="text-center text-gray-500">Loading your checkout...</p>
      </main>
    );
  }

  // ==========================================================
  // SUCCESSFUL PAYMENT SCREEN
  // ==========================================================

  if (paymentStage === "success" && completedOrder) {
    return (
      <main className="mt-15 flex min-h-screen items-center justify-center bg-[#F5F7FC] px-4 py-12">
        <section className="w-full max-w-xl rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-100 text-4xl font-bold text-green-700">
            ✓
          </div>

          <h1 className="mt-6 text-2xl font-bold text-[#082B78]">
            Payment Successful!
          </h1>

          <p className="mt-3 text-gray-600">
            Thank you for shopping with Samfos Engineering. Your payment has
            been verified successfully and your order is being processed.
          </p>

          <div className="mt-7 rounded-xl bg-gray-50 p-5 text-left">
            <div className="flex justify-between gap-4 border-b border-gray-200 pb-3">
              <span className="text-sm text-gray-500">Order Number</span>
              <span className="text-right text-sm font-semibold text-[#082B78]">
                {completedOrder.orderNumber}
              </span>
            </div>

            <div className="flex justify-between gap-4 border-b border-gray-200 py-3">
              <span className="text-sm text-gray-500">Customer</span>
              <span className="text-right text-sm font-medium text-gray-800">
                {completedOrder.customerName}
              </span>
            </div>

            <div className="flex justify-between gap-4 border-b border-gray-200 py-3">
              <span className="text-sm text-gray-500">Amount Paid</span>
              <span className="text-right text-sm font-semibold text-[#082B78]">
                {formatCurrency(completedOrder.totalAmount)}
              </span>
            </div>

            <div className="flex justify-between gap-4 pt-3">
              <span className="text-sm text-gray-500">Payment Status</span>
              <span className="text-sm font-semibold text-green-700">
                Successfully Paid
              </span>
            </div>
          </div>

          {/* <Link
            href={`/track-order/${encodeURIComponent(
              completedOrder.orderNumber,
            )}&trackingToken=${encodeURIComponent(
              completedOrder.trackingToken,
            )}`}
            className="mt-7 block w-full rounded-lg bg-[#082B78] px-5 py-4 font-semibold text-white transition hover:bg-blue-900"
          >
            Track Your Order
          </Link> */}

          <Link
            href="/products"
            className="mt-3 block w-full rounded-lg border border-gray-300 px-5 py-4 font-semibold text-gray-700 transition hover:bg-gray-50"
          >
            Continue Shopping
          </Link>
        </section>
      </main>
    );
  }

  // ==========================================================
  // CARD PAYMENT VERIFICATION / PROCESSING
  // ==========================================================

  if (paymentStage === "verifying" || paymentStage === "processing") {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-[#F5F7FC] px-4 py-12">
        <section className="w-full max-w-lg rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto mb-5 h-14 w-14 animate-spin rounded-full border-4 border-gray-200 border-t-[#082B78]" />

          <h1 className="text-2xl font-bold text-[#082B78]">
            {paymentStage === "verifying"
              ? "Verifying Your Payment"
              : "Payment Confirmation Pending"}
          </h1>

          <p className="mt-3 text-gray-600">
            {error ||
              "Please wait while we confirm your transaction with Paystack."}
          </p>

          {paymentStage === "processing" && paymentReference && (
            <button
              type="button"
              disabled={isVerifying}
              onClick={() => void confirmPayment(paymentReference)}
              className="mt-7 w-full rounded-lg bg-[#082B78] px-5 py-3 font-semibold text-white hover:bg-blue-900 disabled:opacity-60"
            >
              {isVerifying ? "Checking..." : "Check Payment Again"}
            </button>
          )}

          <p className="mt-5 text-xs text-gray-500">
            Please do not make another payment while this transaction is being
            checked.
          </p>
        </section>
      </main>
    );
  }

  // ==========================================================
  // EMPTY CART
  // ==========================================================

  if (!items.length) {
    return (
      <main className="mx-auto max-w-6xl px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-[#082B78]">
          Your cart is empty
        </h1>

        <p className="mt-3 text-gray-600">
          Add products to your cart before proceeding to checkout.
        </p>

        <Link
          href="/products"
          className="mt-6 inline-block rounded-lg bg-[#082B78] px-6 py-3 font-semibold text-white hover:bg-blue-900"
        >
          Browse Products
        </Link>
      </main>
    );
  }

  // ==========================================================
  // CHECKOUT FORM
  // ==========================================================

  return (
    <main className="min-h-screen bg-[#F5F7FC] px-4 py-10">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8">
          <Link
            href="/cart"
            className="text-sm font-medium text-[#0057B8] hover:underline"
          >
            ← Back to cart
          </Link>

          <h1 className="mt-4 text-3xl font-bold text-[#082B78]">Checkout</h1>

          <p className="mt-2 text-gray-600">
            Enter your delivery information to continue to secure card payment.
          </p>
        </div>

        <form
          noValidate
          onSubmit={handleSubmit}
          className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_380px]"
        >
          <section className="space-y-6">
            {/* CUSTOMER INFORMATION */}

            <div className="rounded-xl border border-gray-200 bg-white p-6">
              <h2 className="mb-5 text-xl font-semibold text-[#082B78]">
                Customer Information
              </h2>

              <div className="grid gap-5 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Full Name *
                  </label>

                  <input
                    type="text"
                    autoComplete="name"
                    value={form.customerName}
                    onChange={(e) =>
                      updateField("customerName", e.target.value)
                    }
                    placeholder="Enter your full name"
                    aria-invalid={Boolean(fieldErrors.customerName)}
                    aria-describedby={
                      fieldErrors.customerName
                        ? "customerName-error"
                        : undefined
                    }
                    className={`w-full rounded-lg border px-4 py-3 text-gray-900 placeholder:text-gray-500 placeholder:opacity-100 outline-none focus:border-[#0057B8] ${
                      fieldErrors.customerName
                        ? "border-red-500"
                        : "border-gray-300"
                    }`}
                  />

                  {fieldErrors.customerName && (
                    <p
                      id="customerName-error"
                      role="alert"
                      className="mt-1.5 text-sm text-red-600"
                    >
                      {fieldErrors.customerName}
                    </p>
                  )}
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Email Address *
                  </label>

                  <input
                    type="email"
                    autoComplete="email"
                    value={form.customerEmail}
                    onChange={(e) =>
                      updateField("customerEmail", e.target.value)
                    }
                    placeholder="example@email.com"
                    aria-invalid={Boolean(fieldErrors.customerEmail)}
                    aria-describedby={
                      fieldErrors.customerEmail
                        ? "customerEmail-error"
                        : undefined
                    }
                    className={`w-full rounded-lg border px-4 py-3 text-gray-900 placeholder:text-gray-500 placeholder:opacity-100 outline-none focus:border-[#0057B8] ${
                      fieldErrors.customerEmail
                        ? "border-red-500"
                        : "border-gray-300"
                    }`}
                  />

                  {fieldErrors.customerEmail && (
                    <p
                      id="customerEmail-error"
                      role="alert"
                      className="mt-1.5 text-sm text-red-600"
                    >
                      {fieldErrors.customerEmail}
                    </p>
                  )}
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Phone Number *
                  </label>

                  <input
                    type="tel"
                    autoComplete="tel"
                    value={form.customerPhone}
                    onChange={(e) =>
                      updateField("customerPhone", e.target.value)
                    }
                    placeholder="+234..."
                    aria-invalid={Boolean(fieldErrors.customerPhone)}
                    aria-describedby={
                      fieldErrors.customerPhone
                        ? "customerPhone-error"
                        : undefined
                    }
                    className={`w-full rounded-lg border px-4 py-3 text-gray-900 placeholder:text-gray-500 placeholder:opacity-100 outline-none focus:border-[#0057B8] ${
                      fieldErrors.customerPhone
                        ? "border-red-500"
                        : "border-gray-300"
                    }`}
                  />

                  {fieldErrors.customerPhone && (
                    <p
                      id="customerPhone-error"
                      role="alert"
                      className="mt-1.5 text-sm text-red-600"
                    >
                      {fieldErrors.customerPhone}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* DELIVERY INFORMATION */}

            <div className="rounded-xl border border-gray-200 bg-white p-6">
              <h2 className="mb-5 text-xl font-semibold text-[#082B78]">
                Delivery Information
              </h2>

              <div className="space-y-5">
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Delivery Address *
                  </label>

                  <textarea
                    rows={3}
                    autoComplete="street-address"
                    value={form.deliveryAddress}
                    onChange={(e) =>
                      updateField("deliveryAddress", e.target.value)
                    }
                    placeholder="House number, street name, area..."
                    aria-invalid={Boolean(fieldErrors.deliveryAddress)}
                    aria-describedby={
                      fieldErrors.deliveryAddress
                        ? "deliveryAddress-error"
                        : undefined
                    }
                    className={`w-full resize-none rounded-lg border px-4 py-3 text-gray-900 placeholder:text-gray-500 placeholder:opacity-100 outline-none focus:border-[#0057B8] ${
                      fieldErrors.deliveryAddress
                        ? "border-red-500"
                        : "border-gray-300"
                    }`}
                  />

                  {fieldErrors.deliveryAddress && (
                    <p
                      id="deliveryAddress-error"
                      role="alert"
                      className="mt-1.5 text-sm text-red-600"
                    >
                      {fieldErrors.deliveryAddress}
                    </p>
                  )}
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700">
                      City *
                    </label>

                    <input
                      type="text"
                      autoComplete="address-level2"
                      value={form.city}
                      onChange={(e) => updateField("city", e.target.value)}
                      placeholder="City"
                      aria-invalid={Boolean(fieldErrors.city)}
                      aria-describedby={
                        fieldErrors.city ? "city-error" : undefined
                      }
                      className={`w-full rounded-lg border px-4 py-3 text-gray-900 placeholder:text-gray-500 placeholder:opacity-100 outline-none focus:border-[#0057B8] ${
                        fieldErrors.city ? "border-red-500" : "border-gray-300"
                      }`}
                    />

                    {fieldErrors.city && (
                      <p
                        id="city-error"
                        role="alert"
                        className="mt-1.5 text-sm text-red-600"
                      >
                        {fieldErrors.city}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700">
                      State *
                    </label>

                    <input
                      type="text"
                      autoComplete="address-level1"
                      value={form.state}
                      onChange={(e) => updateField("state", e.target.value)}
                      placeholder="State"
                      aria-invalid={Boolean(fieldErrors.state)}
                      aria-describedby={
                        fieldErrors.state ? "state-error" : undefined
                      }
                      className={`w-full rounded-lg border px-4 py-3 text-gray-900 placeholder:text-gray-500 placeholder:opacity-100 outline-none focus:border-[#0057B8] ${
                        fieldErrors.state ? "border-red-500" : "border-gray-300"
                      }`}
                    />

                    {fieldErrors.state && (
                      <p
                        id="state-error"
                        role="alert"
                        className="mt-1.5 text-sm text-red-600"
                      >
                        {fieldErrors.state}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Delivery Note (Optional)
                  </label>

                  <textarea
                    rows={2}
                    value={form.deliveryNote}
                    onChange={(e) =>
                      updateField("deliveryNote", e.target.value)
                    }
                    placeholder="Any additional delivery instructions?"
                    className="w-full resize-none rounded-lg border border-gray-300 px-4 py-3 text-gray-900 placeholder:text-gray-500 placeholder:opacity-100 outline-none focus:border-[#0057B8]"
                  />
                </div>
              </div>
            </div>

            {/* GENERAL ERROR MESSAGE */}

            {error && (
              <div
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
              >
                {error}
              </div>
            )}
          </section>

          {/* ORDER SUMMARY */}

          <aside className="h-fit rounded-xl border border-gray-200 bg-white p-6">
            <h2 className="mb-5 text-xl font-semibold text-[#082B78]">
              Order Summary
            </h2>

            <div className="max-h-[360px] space-y-4 overflow-y-auto">
              {items.map(({ product, quantity }) => (
                <div
                  key={product.productId}
                  className="flex gap-3 border-b border-gray-100 pb-4"
                >
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-gray-100">
                    <Image
                      src={product.productImage}
                      alt={product.name}
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 text-sm font-medium text-gray-800">
                      {product.name}
                    </p>

                    <p className="mt-1 text-xs text-gray-500">
                      Qty: {quantity}
                    </p>

                    <p className="mt-1 text-sm font-semibold text-[#082B78]">
                      {formatCurrency(Number(product.price) * quantity)}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-5 space-y-3 border-b border-gray-200 pb-5 text-sm">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal</span>
                <span>{formatCurrency(subtotal)}</span>
              </div>

              <div className="flex justify-between text-gray-600">
                <span>Delivery Fee</span>
                <span>
                  {deliveryFee === 0 ? "Free" : formatCurrency(deliveryFee)}
                </span>
              </div>
            </div>

            <div className="flex justify-between py-5 text-lg font-bold text-[#082B78]">
              <span>Total</span>
              <span>{formatCurrency(total)}</span>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-lg bg-[#082B78] px-5 py-4 font-semibold text-white transition hover:bg-blue-900 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? "Preparing Payment..." : "Continue to Payment"}
            </button>

            <p className="mt-3 text-center text-xs text-gray-500">
              Card payments are securely processed by Paystack.
            </p>
          </aside>
        </form>
      </div>
    </main>
  );
}
