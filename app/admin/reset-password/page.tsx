"use client";

import { Suspense, useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  LockKeyhole,
  ShieldCheck,
  CheckCircle2,
} from "lucide-react";

import { resetPassword } from "@/app/src/services/admin/admin.service";

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const token = searchParams.get("token") || "";

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const passwordIsValid =
    password.length >= 8 &&
    password.length <= 128 &&
    /[A-Z]/.test(password) &&
    /[a-z]/.test(password) &&
    /[0-9]/.test(password) &&
    /[^A-Za-z0-9]/.test(password);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (!token) {
      setError("This password reset link is missing its token.");
      return;
    }

    if (!passwordIsValid) {
      setError(
        "Password must contain at least 8 characters, uppercase and lowercase letters, a number and a special character.",
      );
      return;
    }

    if (password !== confirmPassword) {
      setError("Your passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      const response = await resetPassword({
        token,
        password,
      });

      setSuccess(true);

      // Keep the success message visible before navigating.
      setTimeout(() => {
        router.replace("/admin/login");
      }, 2500);

      return response;
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to reset your password. Please try again.",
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
                Create a new password.
              </h2>

              <p className="mt-5 max-w-md text-sm leading-7 text-slate-300">
                Choose a strong password to keep your Samfos Engineering admin
                account secure.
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
                <KeyRound size={25} />
              </div>

              <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
                Account Recovery
              </p>

              <h1 className="mt-3 text-2xl font-bold tracking-tight text-[#101D3B]">
                Reset your password
              </h1>

              <p className="mt-3 text-sm leading-6 text-gray-500">
                Enter a new password for your admin account.
              </p>
            </div>

            {success ? (
              <div
                role="status"
                className="rounded-xl border border-green-200 bg-green-50 p-5"
              >
                <CheckCircle2 size={24} className="text-green-600" />

                <h2 className="mt-3 font-semibold text-green-800">
                  Password reset successful
                </h2>

                <p className="mt-2 text-sm leading-6 text-green-700">
                  Your password has been updated. Redirecting you to the login
                  page...
                </p>

                <Link
                  href="/admin/login"
                  className="mt-4 inline-block text-sm font-semibold text-green-800 underline underline-offset-4"
                >
                  Go to login
                </Link>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                {!token && (
                  <p
                    role="alert"
                    className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600"
                  >
                    The reset link is missing its token. Please request a new
                    password reset link.
                  </p>
                )}

                {/* NEW PASSWORD */}
                <div>
                  <label
                    htmlFor="password"
                    className="mb-2 block text-sm font-semibold text-gray-700"
                  >
                    New password
                  </label>

                  <div className="relative">
                    <LockKeyhole
                      size={19}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                    />

                    <input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="new-password"
                      placeholder="Enter new password"
                      value={password}
                      onChange={(event) => {
                        setPassword(event.target.value);
                        setError("");
                      }}
                      disabled={loading || !token}
                      className="h-13 w-full rounded-xl border border-gray-200 bg-gray-50 pl-12 pr-12 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10 disabled:opacity-60"
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword((previous) => !previous)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                    >
                      {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                    </button>
                  </div>

                  <p className="mt-2 text-xs leading-5 text-gray-500">
                    At least 8 characters, including uppercase, lowercase,
                    number and special character.
                  </p>
                </div>

                {/* CONFIRM PASSWORD */}
                <div>
                  <label
                    htmlFor="confirmPassword"
                    className="mb-2 block text-sm font-semibold text-gray-700"
                  >
                    Confirm new password
                  </label>

                  <div className="relative">
                    <LockKeyhole
                      size={19}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                    />

                    <input
                      id="confirmPassword"
                      type={showConfirmPassword ? "text" : "password"}
                      autoComplete="new-password"
                      placeholder="Confirm new password"
                      value={confirmPassword}
                      onChange={(event) => {
                        setConfirmPassword(event.target.value);
                        setError("");
                      }}
                      disabled={loading || !token}
                      className="h-13 w-full rounded-xl border border-gray-200 bg-gray-50 pl-12 pr-12 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10 disabled:opacity-60"
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setShowConfirmPassword((previous) => !previous)
                      }
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
                      aria-label={
                        showConfirmPassword ? "Hide password" : "Show password"
                      }
                    >
                      {showConfirmPassword ? (
                        <EyeOff size={19} />
                      ) : (
                        <Eye size={19} />
                      )}
                    </button>
                  </div>
                </div>

                {error && (
                  <p role="alert" className="text-sm text-red-500">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={loading || !token}
                  className="flex h-13 w-full items-center justify-center gap-3 rounded-xl bg-[#2563EB] px-5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {loading ? (
                    <>
                      <Loader2 size={19} className="animate-spin" />
                      Updating password...
                    </>
                  ) : (
                    "Reset password"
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

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[#F5F7FC]">
          <Loader2 className="animate-spin text-blue-600" size={28} />
        </main>
      }
    >
      <ResetPasswordForm />
    </Suspense>
  );
}
