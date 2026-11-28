"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import Image from "next/image";

import { loginAdmin } from "@/app/src/services/admin/admin.service";
import { ApiError } from "@/app/src/lib/api";

interface FormErrors {
  email?: string;
  password?: string;
  general?: string;
}

export default function AdminLoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const [errors, setErrors] = useState<FormErrors>({});

  const validateForm = () => {
    const newErrors: FormErrors = {};

    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      newErrors.email = "Email address is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      newErrors.email = "Please enter a valid email address.";
    }

    if (!password) {
      newErrors.password = "Password is required.";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setErrors({});

    if (!validateForm()) return;

    try {
      setLoading(true);

      const response = await loginAdmin({
        email: email.trim().toLowerCase(),
        password,
      });

      if (!response.admin) {
        throw new Error("Unable to retrieve your admin account.");
      }

      // Backend sets the HTTP-only authentication cookie.
      router.replace("/admin");
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Unable to sign in. Please try again.";

      if (err instanceof ApiError && err.status === 401) {
        setErrors({
          password: "Invalid email address or password.",
        });
      } else {
        setErrors({
          general: message,
        });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F5F7FC] px-5 py-10">
      <div className="grid w-full grid-cols-1 overflow-hidden rounded-xl bg-white shadow-md lg:grid-cols-2">
        {/* LEFT PANEL */}
        <section className="relative hidden flex-col justify-between overflow-hidden bg-[#00174E] p-12 text-white lg:flex">
          <div className="relative z-10">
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
                Manage your business from one place.
              </h2>

              <p className="mt-5 max-w-md text-sm leading-7 text-slate-300">
                Manage products, monitor orders, track inventory and oversee
                your Samfos e-commerce operations with ease.
              </p>
            </div>
          </div>
        </section>

        {/* RIGHT PANEL */}
        <section className="flex items-center justify-center px-6 py-12 sm:px-12 lg:px-14">
          <div className="w-full max-w-md">
            {/* MOBILE BRAND */}
            <div className="mb-8 flex items-center gap-3 lg:hidden">
              <Image
                src="/logo.png"
                alt="Samfos Engineering"
                width={150}
                height={55}
                priority
                className="h-auto max-h-[55px] w-[55px] object-contain md:w-[100px]"
              />
            </div>

            {/* HEADING */}
            <div className="mb-9">
              <div className="mb-5 flex h-13 w-13 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <LockKeyhole size={25} />
              </div>

              <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
                Admin Portal
              </p>

              <h2 className="mt-3 text-xl font-bold tracking-tight text-[#101D3B]">
                Welcome back
              </h2>

              <p className="mt-3 text-sm leading-6 text-gray-500">
                Sign in with your administrator credentials to access your
                dashboard.
              </p>
            </div>

            <form onSubmit={handleSubmit} noValidate className="space-y-6">
              {/* EMAIL */}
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
                    className={`absolute left-4 top-1/2 -translate-y-1/2 ${
                      errors.email ? "text-red-400" : "text-gray-400"
                    }`}
                  />

                  <input
                    id="email"
                    type="email"
                    autoComplete="username"
                    placeholder="admin@samfos.com"
                    value={email}
                    onChange={(event) => {
                      setEmail(event.target.value);

                      setErrors((previous) => ({
                        ...previous,
                        email: undefined,
                        general: undefined,
                      }));
                    }}
                    disabled={loading}
                    aria-invalid={!!errors.email}
                    aria-describedby={errors.email ? "email-error" : undefined}
                    className={`h-13 w-full rounded-xl border bg-gray-50 pl-12 pr-4 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:bg-white focus:ring-4 disabled:opacity-60 ${
                      errors.email
                        ? "border-red-400 focus:border-red-500 focus:ring-red-500/10"
                        : "border-gray-200 focus:border-blue-500 focus:ring-blue-500/10"
                    }`}
                  />
                </div>

                {errors.email && (
                  <p
                    id="email-error"
                    role="alert"
                    className="mt-2 text-xs font-medium text-red-500"
                  >
                    {errors.email}
                  </p>
                )}
              </div>

              {/* PASSWORD */}
              <div>
                <div className="mb-2 flex items-center justify-between gap-3">
                  <label
                    htmlFor="password"
                    className="block text-sm font-semibold text-gray-700"
                  >
                    Password
                  </label>

                  <Link
                    href="/admin/forgot-password"
                    className="text-xs font-semibold text-blue-600 transition hover:text-blue-800"
                  >
                    Forgot Password?
                  </Link>
                </div>

                <div className="relative">
                  <LockKeyhole
                    size={19}
                    className={`absolute left-4 top-1/2 -translate-y-1/2 ${
                      errors.password ? "text-red-400" : "text-gray-400"
                    }`}
                  />

                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(event) => {
                      setPassword(event.target.value);

                      setErrors((previous) => ({
                        ...previous,
                        password: undefined,
                        general: undefined,
                      }));
                    }}
                    disabled={loading}
                    aria-invalid={!!errors.password}
                    aria-describedby={
                      errors.password ? "password-error" : undefined
                    }
                    className={`h-13 w-full rounded-xl border bg-gray-50 pl-12 pr-12 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:bg-white focus:ring-4 disabled:opacity-60 ${
                      errors.password
                        ? "border-red-400 focus:border-red-500 focus:ring-red-500/10"
                        : "border-gray-200 focus:border-blue-500 focus:ring-blue-500/10"
                    }`}
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((previous) => !previous)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 transition hover:text-gray-700"
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                  </button>
                </div>

                {errors.password && (
                  <p
                    id="password-error"
                    role="alert"
                    className="mt-2 text-xs font-medium text-red-500"
                  >
                    {errors.password}
                  </p>
                )}
              </div>

              {/* GENERAL ERROR */}
              {errors.general && (
                <p role="alert" className="text-sm font-medium text-red-500">
                  {errors.general}
                </p>
              )}

              {/* SUBMIT */}
              <button
                type="submit"
                disabled={loading}
                className="flex h-13 w-full items-center justify-center gap-3 rounded-xl bg-[#2563EB] px-5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {loading ? (
                  <>
                    <Loader2 size={19} className="animate-spin" />
                    Signing in...
                  </>
                ) : (
                  "Sign in"
                )}
              </button>
            </form>
          </div>
        </section>
      </div>
    </main>
  );
}
