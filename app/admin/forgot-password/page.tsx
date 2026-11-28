"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft,
  Loader2,
  Mail,
  ShieldCheck,
  CheckCircle2,
} from "lucide-react";

import { forgotPassword } from "@/app/src/services/admin/admin.service";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail) {
      setError("Please enter your email address.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    try {
      setLoading(true);

      const response = await forgotPassword({
        email: normalizedEmail,
      });

      setSuccess(response.message);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to process your request. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F5F7FC] px-5 py-10">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-xl bg-white shadow-md lg:grid-cols-2">
        {/* LEFT PANEL */}
        <section className="relative hidden flex-col justify-between overflow-hidden bg-[#00174E] p-12 text-white lg:flex">
          <div>
            <Image
              src="/logo.png"
              alt="Samfos Engineering"
              width={150}
              height={55}
              priority
              className="h-auto max-h-[55px] w-[100px] object-contain brightness-0 invert"
            />

            <div className="mt-28">
              <span className="inline-flex items-center gap-2 rounded-full border border-blue-300/20 bg-blue-400/10 px-4 py-2 text-xs text-blue-200">
                <ShieldCheck size={15} />
                Secure Administration
              </span>

              <h2 className="mt-7 max-w-md text-4xl font-bold leading-tight">
                Regain access to your account.
              </h2>

              <p className="mt-5 max-w-md text-sm leading-7 text-slate-300">
                We will send you a secure password-reset link so you can regain
                access to your Samfos Engineering admin account.
              </p>
            </div>
          </div>
        </section>

        {/* RIGHT PANEL */}
        <section className="flex items-center justify-center px-6 py-12 sm:px-12 lg:px-14">
          <div className="w-full max-w-md">
            <div className="mb-8 flex items-center lg:hidden">
              <Image
                src="/logo.png"
                alt="Samfos Engineering"
                width={150}
                height={55}
                priority
                className="h-auto max-h-[55px] w-[65px] object-contain"
              />
            </div>

            <div className="mb-8">
              <div className="mb-5 flex h-13 w-13 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <Mail size={25} />
              </div>

              <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
                Account Recovery
              </p>

              <h1 className="mt-3 text-2xl font-bold tracking-tight text-[#101D3B]">
                Forgot your password?
              </h1>

              <p className="mt-3 text-sm leading-6 text-gray-500">
                Enter the email address associated with your admin account. If
                an account exists, we will send you a link to reset your
                password.
              </p>
            </div>

            {success ? (
              <div
                role="status"
                className="rounded-xl border border-green-200 bg-green-50 p-5"
              >
                <div className="flex items-center gap-2 text-green-700">
                  <CheckCircle2 size={21} />
                  <p className="text-sm font-semibold">Request submitted</p>
                </div>

                <p className="mt-3 text-sm leading-6 text-green-800">
                  {success}
                </p>

                <p className="mt-3 text-xs leading-5 text-green-700">
                  If you receive an email, check your inbox and spam folder. The
                  reset link expires after 15 minutes.
                </p>

                <button
                  type="button"
                  onClick={() => {
                    setSuccess("");
                    setEmail("");
                  }}
                  className="mt-5 text-sm font-semibold text-green-800 underline underline-offset-4"
                >
                  Try another email
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-6">
                <div>
                  <label
                    htmlFor="email"
                    className="mb-2 block text-sm font-semibold text-gray-700"
                  >
                    Email address
                  </label>

                  <div className="relative">
                    <Mail
                      size={19}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                    />

                    <input
                      id="email"
                      type="email"
                      autoComplete="email"
                      placeholder="admin@samfos.com"
                      value={email}
                      onChange={(event) => {
                        setEmail(event.target.value);
                        setError("");
                      }}
                      disabled={loading}
                      className={`h-13 w-full rounded-xl border bg-gray-50 pl-12 pr-4 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:bg-white focus:ring-4 disabled:opacity-60 ${
                        error
                          ? "border-red-400 focus:border-red-500 focus:ring-red-500/10"
                          : "border-gray-200 focus:border-blue-500 focus:ring-blue-500/10"
                      }`}
                    />
                  </div>

                  {error && (
                    <p role="alert" className="mt-2 text-xs text-red-500">
                      {error}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="flex h-13 w-full items-center justify-center gap-3 rounded-xl bg-[#2563EB] px-5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {loading ? (
                    <>
                      <Loader2 size={19} className="animate-spin" />
                      Sending request...
                    </>
                  ) : (
                    "Send reset link"
                  )}
                </button>
              </form>
            )}

            <Link
              href="/admin/login"
              className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-gray-600 transition hover:text-blue-600"
            >
              <ArrowLeft size={17} />
              Back to login
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
