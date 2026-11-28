"use client";

import { useState, type FormEvent } from "react";
import {
  Eye,
  EyeOff,
  LockKeyhole,
  Loader2,
  ShieldCheck,
  CheckCircle2,
  KeyRound,
} from "lucide-react";

import { changePassword } from "@/app/src/services/admin/admin.service";

export default function SettingsPage() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const passwordRequirements = [
    {
      label: "At least 8 characters",
      valid: newPassword.length >= 8 && newPassword.length <= 128,
    },
    {
      label: "One uppercase letter",
      valid: /[A-Z]/.test(newPassword),
    },
    {
      label: "One lowercase letter",
      valid: /[a-z]/.test(newPassword),
    },
    {
      label: "One number",
      valid: /[0-9]/.test(newPassword),
    },
    {
      label: "One special character",
      valid: /[^A-Za-z0-9]/.test(newPassword),
    },
  ];

  const passwordIsValid = passwordRequirements.every(
    (requirement) => requirement.valid,
  );

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!currentPassword) {
      setError("Please enter your current password.");
      return;
    }

    if (!passwordIsValid) {
      setError("Please ensure your new password meets all requirements.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Your new passwords do not match.");
      return;
    }

    if (currentPassword === newPassword) {
      setError(
        "Your new password must be different from your current password.",
      );
      return;
    }

    try {
      setLoading(true);

      const response = await changePassword({
        currentPassword,
        newPassword,
      });

      setSuccess(response.message);

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to change your password. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  const PasswordInput = ({
    id,
    label,
    value,
    onChange,
    visible,
    toggleVisibility,
    placeholder,
    autoComplete,
  }: {
    id: string;
    label: string;
    value: string;
    onChange: (value: string) => void;
    visible: boolean;
    toggleVisibility: () => void;
    placeholder: string;
    autoComplete: string;
  }) => (
    <div>
      <label
        htmlFor={id}
        className="mb-2 block text-sm font-semibold text-gray-700"
      >
        {label}
      </label>

      <div className="relative">
        <LockKeyhole
          size={18}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
        />

        <input
          id={id}
          type={visible ? "text" : "password"}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          disabled={loading}
          className="h-12 w-full rounded-xl border border-gray-200 bg-gray-50 pl-12 pr-12 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10 disabled:opacity-60"
        />

        <button
          type="button"
          onClick={toggleVisibility}
          aria-label={visible ? "Hide password" : "Show password"}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 transition hover:text-gray-700"
        >
          {visible ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
    </div>
  );

  return (
    <main className="min-h-screen bg-[#F5F7FC] p-5 sm:p-8">
      <div className="mx-auto max-w-4xl">
        {/* PAGE HEADER */}
        <div className="mb-8">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <KeyRound size={22} />
            </div>

            <div>
              <h1 className="text-xl font-bold text-[#101D3B]">Settings</h1>

              <p className="mt-1 text-sm text-gray-500">
                Manage your account security and password.
              </p>
            </div>
          </div>
        </div>

        {/* SECURITY CARD */}
        <section className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
          <div className="border-b border-gray-100 px-6 py-5 sm:px-8">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                <ShieldCheck size={21} />
              </div>

              <div>
                <h2 className="font-semibold text-[#101D3B]">
                  Change Password
                </h2>

                <p className="mt-1 text-xs text-gray-500">
                  Update your password to keep your account secure.
                </p>
              </div>
            </div>
          </div>

          <div className="p-6 sm:p-8">
            <form onSubmit={handleSubmit} noValidate className="space-y-6">
              <PasswordInput
                id="currentPassword"
                label="Current password"
                value={currentPassword}
                onChange={(value) => {
                  setCurrentPassword(value);
                  setError("");
                  setSuccess("");
                }}
                visible={showCurrentPassword}
                toggleVisibility={() =>
                  setShowCurrentPassword((previous) => !previous)
                }
                placeholder="Enter your current password"
                autoComplete="current-password"
              />

              <div className="grid gap-6 md:grid-cols-2">
                <PasswordInput
                  id="newPassword"
                  label="New password"
                  value={newPassword}
                  onChange={(value) => {
                    setNewPassword(value);
                    setError("");
                    setSuccess("");
                  }}
                  visible={showNewPassword}
                  toggleVisibility={() =>
                    setShowNewPassword((previous) => !previous)
                  }
                  placeholder="Enter new password"
                  autoComplete="new-password"
                />

                <PasswordInput
                  id="confirmPassword"
                  label="Confirm new password"
                  value={confirmPassword}
                  onChange={(value) => {
                    setConfirmPassword(value);
                    setError("");
                    setSuccess("");
                  }}
                  visible={showConfirmPassword}
                  toggleVisibility={() =>
                    setShowConfirmPassword((previous) => !previous)
                  }
                  placeholder="Confirm new password"
                  autoComplete="new-password"
                />
              </div>

              {/* PASSWORD REQUIREMENTS */}
              <div className="rounded-xl bg-gray-50 p-4">
                <p className="mb-3 text-xs font-semibold text-gray-700">
                  Password requirements
                </p>

                <div className="grid gap-2 sm:grid-cols-2">
                  {passwordRequirements.map((requirement) => (
                    <div
                      key={requirement.label}
                      className="flex items-center gap-2"
                    >
                      <CheckCircle2
                        size={15}
                        className={
                          requirement.valid ? "text-green-600" : "text-gray-300"
                        }
                      />

                      <span
                        className={`text-xs ${
                          requirement.valid ? "text-green-700" : "text-gray-500"
                        }`}
                      >
                        {requirement.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* FEEDBACK */}
              {error && (
                <p
                  role="alert"
                  className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600"
                >
                  {error}
                </p>
              )}

              {success && (
                <p
                  role="status"
                  className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700"
                >
                  {success}
                </p>
              )}

              {/* SUBMIT */}
              <div className="flex justify-end border-t border-gray-100 pt-5">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex h-12 items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-6 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {loading ? (
                    <>
                      <Loader2 size={18} className="animate-spin" />
                      Updating...
                    </>
                  ) : (
                    "Update Password"
                  )}
                </button>
              </div>
            </form>
          </div>
        </section>
      </div>
    </main>
  );
}
