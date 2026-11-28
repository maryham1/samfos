"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, ShieldAlert } from "lucide-react";

import Sidebar from "@/app/_components/dashboard/Sidebar";
import Topbar from "@/app/_components/dashboard/Topbar";

import { getCurrentAdmin } from "@/app/src/services/admin/admin.service";
import { ApiError } from "@/app/src/lib/api";
import type { Admin } from "@/app/src/types/admin";

export default function AdminDashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const router = useRouter();

  const [checkingAuth, setCheckingAuth] = useState(true);
  const [admin, setAdmin] = useState<Admin | null>(null);
  const [error, setError] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const verifySession = useCallback(async () => {
    setCheckingAuth(true);
    setError("");

    try {
      const response = await getCurrentAdmin();

      if (!response.admin) {
        throw new Error("Unable to verify administrator account.");
      }

      setAdmin(response.admin);
    } catch (err) {
      setAdmin(null);

      if (err instanceof ApiError && err.status === 401) {
        router.replace("/admin/login");
        return;
      }

      setError(
        err instanceof Error
          ? err.message
          : "Unable to verify your admin session.",
      );
    } finally {
      setCheckingAuth(false);
    }
  }, [router]);

  useEffect(() => {
    void verifySession();
  }, [verifySession]);

  // Loading state
  if (checkingAuth) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F5F7FC]">
        <div className="flex flex-col items-center gap-3">
          <Loader2 size={35} className="animate-spin text-[#082B78]" />

          <p className="text-sm font-medium text-gray-500">
            Verifying administrator session...
          </p>
        </div>
      </main>
    );
  }

  // Authentication error state
  if (!admin) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F5F7FC] px-5">
        <div className="w-full max-w-md rounded-xl border border-gray-100 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-500">
            <ShieldAlert size={28} />
          </div>

          <h2 className="text-xl font-bold text-[#101D3B]">
            Unable to access dashboard
          </h2>

          <p className="mt-2 text-sm leading-6 text-gray-500">
            {error || "Your administrator session could not be verified."}
          </p>

          <button
            type="button"
            onClick={() => void verifySession()}
            className="mt-6 rounded-lg bg-[#082B78] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#061F59]"
          >
            Try Again
          </button>

          <button
            type="button"
            onClick={() => router.replace("/admin/login")}
            className="mt-3 block w-full text-sm font-medium text-gray-500 transition hover:text-[#082B78]"
          >
            Back to Login
          </button>
        </div>
      </main>
    );
  }

  // Authenticated dashboard
  return (
    <div className="flex min-h-screen bg-[#F5F7FC]">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        adminRole={admin.role}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar admin={admin} onMenuClick={() => setSidebarOpen(true)} />

        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
}
