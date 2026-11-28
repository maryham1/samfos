"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";

import {
  Search,
  Plus,
  Users,
  ShieldCheck,
  X,
  Loader2,
  RefreshCw,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2,
  Pencil,
  Trash2,
  UserCog,
} from "lucide-react";

import { ApiError } from "@/app/src/lib/api";

import {
  getAdmins,
  getCurrentAdmin,
  registerAdmin,
  updateAdmin,
  deleteAdmin,
} from "@/app/src/services/admin/admin.service";

import type {
  Admin,
  AdminRole,
  AdminRegisterPayload,
} from "@/app/src/types/admin";

import {
  FormField,
  TextInput,
  SelectInput,
} from "@/app/_components/ui/FormFields";

// --------------------------------------------------
// TYPES
// --------------------------------------------------

interface AdminFormState {
  name: string;
  email: string;
  password: string;
  role: "ADMIN" | "STAFF";
}

type ModalType = "create" | "edit" | null;

// --------------------------------------------------
// HELPERS
// --------------------------------------------------

function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error) return error.message;

  return "Something went wrong. Please try again.";
}

function formatDate(date?: string) {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

const initialForm: AdminFormState = {
  name: "",
  email: "",
  password: "",
  role: "STAFF",
};

// --------------------------------------------------
// MAIN PAGE
// --------------------------------------------------

export default function ManageAdminsPage() {
  const [admins, setAdmins] = useState<Admin[]>([]);
  const [loading, setLoading] = useState(true);

  const [currentAdminRole, setCurrentAdminRole] = useState<AdminRole | null>(
    null,
  );

  const [search, setSearch] = useState("");

  // Create and edit modal
  const [modal, setModal] = useState<ModalType>(null);
  const [selectedAdmin, setSelectedAdmin] = useState<Admin | null>(null);
  const [form, setForm] = useState<AdminFormState>(initialForm);

  // Form states
  const [showPassword, setShowPassword] = useState(false);
  const [formErrors, setFormErrors] = useState<
    Partial<Record<keyof AdminFormState, string>>
  >({});
  const [submitError, setSubmitError] = useState("");
  const [saving, setSaving] = useState(false);

  // Delete states
  const [deletingAdmin, setDeletingAdmin] = useState<Admin | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Feedback
  const [successMessage, setSuccessMessage] = useState("");
  const [pageError, setPageError] = useState("");

  // --------------------------------------------------
  // PERMISSIONS
  // --------------------------------------------------

  const canAccessPage =
    currentAdminRole === "SUPER_ADMIN" || currentAdminRole === "ADMIN";

  // --------------------------------------------------
  // FETCH ADMINS
  // --------------------------------------------------

  const loadAdmins = useCallback(async () => {
    setLoading(true);
    setPageError("");

    try {
      const currentAdminResponse = await getCurrentAdmin();
      const role = currentAdminResponse.admin.role;

      setCurrentAdminRole(role);

      if (role !== "SUPER_ADMIN" && role !== "ADMIN") {
        setAdmins([]);
        setPageError("You do not have permission to access Manage Admins.");
        return;
      }

      const adminsResponse = await getAdmins();

      setAdmins(adminsResponse.admins ?? []);
    } catch (error) {
      setPageError(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAdmins();
  }, [loadAdmins]);

  // --------------------------------------------------
  // FILTER ADMINS
  // --------------------------------------------------

  const filteredAdmins = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return admins;

    return admins.filter(
      (admin) =>
        admin.name.toLowerCase().includes(query) ||
        admin.email.toLowerCase().includes(query) ||
        admin.role.toLowerCase().includes(query),
    );
  }, [admins, search]);

  // --------------------------------------------------
  // STATISTICS
  // --------------------------------------------------

  const stats = useMemo(
    () => ({
      total: admins.length,
      admin: admins.filter((admin) => admin.role === "ADMIN").length,
      staff: admins.filter((admin) => admin.role === "STAFF").length,
      superAdmins: admins.filter((admin) => admin.role === "SUPER_ADMIN")
        .length,
    }),
    [admins],
  );

  // --------------------------------------------------
  // FORM VALIDATION
  // --------------------------------------------------

  function validateForm() {
    const errors: typeof formErrors = {};

    if (!form.name.trim()) {
      errors.name = "Name is required.";
    } else if (form.name.trim().length < 2) {
      errors.name = "Name must contain at least 2 characters.";
    }

    if (!form.email.trim()) {
      errors.email = "Email address is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      errors.email = "Enter a valid email address.";
    }

    if (modal === "create") {
      if (!form.password) {
        errors.password = "Password is required.";
      } else if (form.password.length < 8) {
        errors.password = "Password must be at least 8 characters.";
      }
    }

    setFormErrors(errors);

    return Object.keys(errors).length === 0;
  }

  // --------------------------------------------------
  // CREATE ADMIN
  // --------------------------------------------------

  async function handleCreateAdmin() {
    const payload: AdminRegisterPayload = {
      name: form.name.trim(),
      email: form.email.trim().toLowerCase(),
      password: form.password,
      role: form.role,
    };

    const response = await registerAdmin(payload);

    setAdmins((previous) => [
      response.admin,
      ...previous.filter((admin) => admin.id !== response.admin.id),
    ]);

    setSuccessMessage(
      response.message || "Admin account created successfully.",
    );
  }

  // --------------------------------------------------
  // UPDATE ADMIN
  // --------------------------------------------------

  async function handleUpdateAdmin() {
    if (!selectedAdmin) return;

    if (selectedAdmin.role === "SUPER_ADMIN") {
      setSubmitError("Super Admin accounts cannot be edited.");
      return;
    }

    const response = await updateAdmin(selectedAdmin.id, {
      name: form.name.trim(),
      email: form.email.trim().toLowerCase(),
      role: form.role,
    });

    setAdmins((previous) =>
      previous.map((admin) =>
        admin.id === selectedAdmin.id ? response.admin : admin,
      ),
    );

    setSuccessMessage(
      response.message || "Admin account updated successfully.",
    );
  }

  // --------------------------------------------------
  // SUBMIT FORM
  // --------------------------------------------------

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setSubmitError("");
    setSuccessMessage("");

    if (!validateForm()) return;

    setSaving(true);

    try {
      if (modal === "create") {
        await handleCreateAdmin();
      } else if (modal === "edit") {
        await handleUpdateAdmin();
      }

      closeModal();
      await loadAdmins();
    } catch (error) {
      setSubmitError(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  }

  // --------------------------------------------------
  // DELETE ADMIN
  // --------------------------------------------------

  async function handleDeleteAdmin() {
    if (!deletingAdmin) return;

    if (deletingAdmin.role === "SUPER_ADMIN") {
      setPageError("Super Admin accounts cannot be deleted.");
      setDeletingAdmin(null);
      return;
    }

    setDeleting(true);
    setPageError("");
    setSuccessMessage("");

    try {
      const response = await deleteAdmin(deletingAdmin.id);

      setAdmins((previous) =>
        previous.filter((admin) => admin.id !== deletingAdmin.id),
      );

      setSuccessMessage(
        response.message || "Admin account deleted successfully.",
      );

      setDeletingAdmin(null);
    } catch (error) {
      setPageError(getErrorMessage(error));
    } finally {
      setDeleting(false);
    }
  }

  // --------------------------------------------------
  // OPEN CREATE MODAL
  // --------------------------------------------------

  function openCreateModal() {
    setSelectedAdmin(null);
    setForm(initialForm);
    setFormErrors({});
    setSubmitError("");
    setShowPassword(false);
    setModal("create");
  }

  // --------------------------------------------------
  // OPEN EDIT MODAL
  // --------------------------------------------------

  function openEditModal(admin: Admin) {
    if (admin.role === "SUPER_ADMIN") return;

    setSelectedAdmin(admin);

    setForm({
      name: admin.name,
      email: admin.email,
      password: "",
      role: admin.role as "ADMIN" | "STAFF",
    });

    setFormErrors({});
    setSubmitError("");
    setShowPassword(false);
    setModal("edit");
  }

  // --------------------------------------------------
  // CLOSE MODAL
  // --------------------------------------------------

  function closeModal() {
    if (saving) return;

    setModal(null);
    setSelectedAdmin(null);
    setForm(initialForm);
    setFormErrors({});
    setSubmitError("");
    setShowPassword(false);
  }

  // --------------------------------------------------
  // PAGE UI
  // --------------------------------------------------

  return (
    <div className="min-h-screen bg-[#F5F7FC] px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1400px] space-y-6">
        {/* HEADER */}

        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-[#151F30]">Manage Admins</h1>

            <p className="mt-1 text-sm text-gray-500">
              Create and manage administrator accounts for Samfos Engineering.
            </p>
          </div>

          {canAccessPage && (
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#3459E6] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#2848c7]"
            >
              <Plus size={18} />
              Add New Admin
            </button>
          )}
        </div>

        {/* FEEDBACK */}

        {pageError && (
          <Feedback
            message={pageError}
            type="error"
            onClose={() => setPageError("")}
          />
        )}

        {successMessage && (
          <Feedback
            message={successMessage}
            type="success"
            onClose={() => setSuccessMessage("")}
          />
        )}

        {/* ACCESS CHECK */}

        {!loading && currentAdminRole && !canAccessPage ? (
          <div className="rounded-xl border border-red-200 bg-white p-8 text-center">
            <ShieldCheck size={36} className="mx-auto text-red-500" />
            <h2 className="mt-3 font-semibold text-gray-800">
              Access Restricted
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Only Admin and Super Admin accounts can access this page.
            </p>
          </div>
        ) : (
          <>
            {/* STATISTICS */}

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard
                title="Total Accounts"
                value={stats.total}
                icon={<Users size={21} />}
                loading={loading}
              />

              <StatCard
                title="Admin Accounts"
                value={stats.admin}
                icon={<ShieldCheck size={21} />}
                loading={loading}
              />

              <StatCard
                title="Staff Accounts"
                value={stats.staff}
                icon={<UserCog size={21} />}
                loading={loading}
              />

              <StatCard
                title="Super Admins"
                value={stats.superAdmins}
                icon={<ShieldCheck size={21} />}
                loading={loading}
              />
            </div>

            {/* ADMIN TABLE */}

            <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
              <div className="flex flex-col justify-between gap-4 border-b border-gray-100 p-5 sm:flex-row sm:items-center">
                <div>
                  <h2 className="font-semibold text-[#151F30]">
                    Administrator Accounts
                  </h2>

                  <p className="mt-1 text-xs text-gray-500">
                    {filteredAdmins.length} account(s) found
                  </p>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row">
                  <div className="relative">
                    <Search
                      size={17}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                    />

                    <TextInput
                      value={search}
                      onChange={(event) => setSearch(event.target.value)}
                      placeholder="Search by name, email or role..."
                      className="pl-10 sm:w-72"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => void loadAdmins()}
                    disabled={loading}
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
                  >
                    <RefreshCw
                      size={15}
                      className={loading ? "animate-spin" : ""}
                    />
                    Refresh
                  </button>
                </div>
              </div>

              {/* TABLE */}

              <div className="overflow-x-auto">
                <table className="w-full min-w-[900px] text-left">
                  <thead className="bg-gray-50">
                    <tr>
                      <TableHeading>Administrator</TableHeading>
                      <TableHeading>Email Address</TableHeading>
                      <TableHeading>Role</TableHeading>
                      <TableHeading>Date Added</TableHeading>
                      <TableHeading>Status</TableHeading>
                      <TableHeading>Actions</TableHeading>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-gray-100">
                    {loading ? (
                      <tr>
                        <td colSpan={6} className="py-16 text-center">
                          <Loader2
                            size={28}
                            className="mx-auto animate-spin text-[#3459E6]"
                          />

                          <p className="mt-3 text-sm text-gray-500">
                            Loading administrator accounts...
                          </p>
                        </td>
                      </tr>
                    ) : pageError ? (
                      <tr>
                        <td
                          colSpan={6}
                          className="px-5 py-16 text-center text-sm text-gray-500"
                        >
                          Unable to load administrator accounts.
                          <button
                            type="button"
                            onClick={() => void loadAdmins()}
                            className="ml-1 font-semibold text-[#3459E6]"
                          >
                            Try again
                          </button>
                        </td>
                      </tr>
                    ) : filteredAdmins.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-5 py-16 text-center">
                          <Users size={30} className="mx-auto text-gray-300" />

                          <p className="mt-3 font-medium text-gray-600">
                            No administrator accounts found.
                          </p>

                          <p className="mt-1 text-sm text-gray-400">
                            {search
                              ? "Try another search term."
                              : "Create an account to get started."}
                          </p>
                        </td>
                      </tr>
                    ) : (
                      filteredAdmins.map((admin) => {
                        // Only SUPER_ADMIN accounts are protected.
                        // ADMIN and STAFF accounts have Edit and Delete buttons.

                        const canManage = admin.role !== "SUPER_ADMIN";

                        return (
                          <tr
                            key={admin.id}
                            className="transition hover:bg-gray-50"
                          >
                            <td className="px-5 py-4">
                              <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-50 text-sm font-bold text-[#3459E6]">
                                  {admin.name.charAt(0).toUpperCase()}
                                </div>

                                <div>
                                  <p className="text-sm font-semibold text-[#151F30]">
                                    {admin.name}
                                  </p>

                                  <p className="mt-1 text-xs text-gray-400">
                                    ID: {admin.id.slice(0, 8)}
                                  </p>
                                </div>
                              </div>
                            </td>

                            <td className="px-5 py-4">
                              <span className="text-sm text-gray-600">
                                {admin.email}
                              </span>
                            </td>

                            <td className="px-5 py-4">
                              <RoleBadge role={admin.role} />
                            </td>

                            <td className="px-5 py-4">
                              <span className="text-sm text-gray-500">
                                {formatDate(admin.createdAt)}
                              </span>
                            </td>

                            <td className="px-5 py-4">
                              <span className="inline-flex items-center gap-1.5 rounded-full bg-green-50 px-2.5 py-1 text-xs font-medium text-green-700">
                                <span className="h-1.5 w-1.5 rounded-full bg-green-500" />
                                Account created
                              </span>
                            </td>

                            <td className="px-5 py-4">
                              {canManage ? (
                                <div className="flex items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() => openEditModal(admin)}
                                    title="Edit account"
                                    className="inline-flex items-center gap-1.5 rounded-lg border border-blue-100 px-3 py-2 text-xs font-semibold text-blue-700 transition hover:bg-blue-50"
                                  >
                                    <Pencil size={14} />
                                    Edit
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => setDeletingAdmin(admin)}
                                    title="Delete account"
                                    className="inline-flex items-center gap-1.5 rounded-lg border border-red-100 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50"
                                  >
                                    <Trash2 size={14} />
                                    Delete
                                  </button>
                                </div>
                              ) : (
                                <span className="text-xs text-gray-400">
                                  Protected account
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>

      {/* CREATE / EDIT MODAL */}

      {modal && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/50 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeModal();
          }}
        >
          <div className="my-auto w-full max-w-xl overflow-hidden rounded-2xl bg-white shadow-2xl">
            {/* MODAL HEADER */}

            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
              <div>
                <h2 className="font-semibold text-[#151F30]">
                  {modal === "create"
                    ? "Create Admin Account"
                    : "Edit Admin Account"}
                </h2>

                <p className="mt-1 text-xs text-gray-500">
                  {modal === "create"
                    ? "Add a new administrator to the Samfos dashboard."
                    : "Update this administrator's account information."}
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700 disabled:opacity-50"
                aria-label="Close modal"
              >
                <X size={19} />
              </button>
            </div>

            {/* MODAL FORM */}

            <form onSubmit={handleSubmit} noValidate className="space-y-5 p-5">
              {submitError && (
                <Feedback
                  message={submitError}
                  type="error"
                  onClose={() => setSubmitError("")}
                />
              )}

              <FormField label="Full Name" required error={formErrors.name}>
                <TextInput
                  value={form.name}
                  onChange={(event) => {
                    setForm({ ...form, name: event.target.value });
                    setFormErrors({ ...formErrors, name: undefined });
                  }}
                  placeholder="Enter administrator's full name"
                  autoComplete="name"
                  error={formErrors.name}
                />
              </FormField>

              <FormField
                label="Email Address"
                required
                error={formErrors.email}
              >
                <TextInput
                  type="email"
                  value={form.email}
                  onChange={(event) => {
                    setForm({ ...form, email: event.target.value });
                    setFormErrors({ ...formErrors, email: undefined });
                  }}
                  placeholder="admin@example.com"
                  autoComplete="email"
                  error={formErrors.email}
                />
              </FormField>

              {modal === "create" && (
                <FormField
                  label="Password"
                  required
                  hint="Use at least 8 characters."
                  error={formErrors.password}
                >
                  <div className="relative">
                    <TextInput
                      type={showPassword ? "text" : "password"}
                      value={form.password}
                      onChange={(event) => {
                        setForm({ ...form, password: event.target.value });
                        setFormErrors({
                          ...formErrors,
                          password: undefined,
                        });
                      }}
                      placeholder="Create a password"
                      autoComplete="new-password"
                      className="pr-11"
                      error={formErrors.password}
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword((previous) => !previous)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </FormField>
              )}

              <FormField
                label="Account Role"
                required
                hint="Choose the level of access this account should have."
              >
                <SelectInput
                  value={form.role}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      role: event.target.value as "ADMIN" | "STAFF",
                    })
                  }
                >
                  <option value="STAFF">Staff</option>
                  <option value="ADMIN">Admin</option>
                </SelectInput>
              </FormField>

              {/* ACTIONS */}

              <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-4 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#3459E6] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#2848c7] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving && <Loader2 size={16} className="animate-spin" />}

                  {saving
                    ? modal === "create"
                      ? "Creating Account..."
                      : "Saving Changes..."
                    : modal === "create"
                      ? "Create Account"
                      : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}

      {deletingAdmin && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
              <Trash2 size={22} />
            </div>

            <h2 className="mt-4 text-lg font-bold text-[#151F30]">
              Delete Admin Account?
            </h2>

            <p className="mt-2 text-sm leading-6 text-gray-500">
              Are you sure you want to permanently delete{" "}
              <strong className="text-gray-800">{deletingAdmin.name}</strong>
              's account? This action cannot be undone.
            </p>

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setDeletingAdmin(null)}
                disabled={deleting}
                className="rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={() => void handleDeleteAdmin()}
                disabled={deleting}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {deleting && <Loader2 size={16} className="animate-spin" />}

                {deleting ? "Deleting..." : "Delete Account"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// --------------------------------------------------
// PAGE COMPONENTS
// --------------------------------------------------

function StatCard({
  title,
  value,
  icon,
  loading,
}: {
  title: string;
  value: number;
  icon: ReactNode;
  loading: boolean;
}) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-gray-500">{title}</p>

        <div className="rounded-lg bg-blue-50 p-2.5 text-[#082B78]">{icon}</div>
      </div>

      <p className="mt-4 text-2xl font-bold text-[#151F30]">
        {loading ? "—" : value}
      </p>
    </div>
  );
}

function TableHeading({ children }: { children: ReactNode }) {
  return (
    <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500">
      {children}
    </th>
  );
}

function RoleBadge({ role }: { role: AdminRole }) {
  const styles: Record<AdminRole, string> = {
    SUPER_ADMIN: "bg-purple-50 text-purple-700",
    ADMIN: "bg-blue-50 text-blue-700",
    STAFF: "bg-gray-100 text-gray-600",
  };

  const labels: Record<AdminRole, string> = {
    SUPER_ADMIN: "Super Admin",
    ADMIN: "Admin",
    STAFF: "Staff",
  };

  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${styles[role]}`}
    >
      {labels[role]}
    </span>
  );
}

function Feedback({
  message,
  type,
  onClose,
}: {
  message: string;
  type: "success" | "error";
  onClose: () => void;
}) {
  const isSuccess = type === "success";

  return (
    <div
      className={`flex items-center gap-3 rounded-lg border p-4 text-sm ${
        isSuccess
          ? "border-green-200 bg-green-50 text-green-700"
          : "border-red-200 bg-red-50 text-red-700"
      }`}
    >
      {isSuccess ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}

      <span className="flex-1">{message}</span>

      <button type="button" onClick={onClose} aria-label="Dismiss message">
        <X size={17} />
      </button>
    </div>
  );
}
