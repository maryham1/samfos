"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";

import Image from "next/image";

import {
  Plus,
  Search,
  Filter,
  Megaphone,
  Eye,
  EyeOff,
  Pencil,
  Trash2,
  X,
  Upload,
  Loader2,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
} from "lucide-react";

import { ApiError } from "@/app/src/lib/api";
import { getCurrentAdmin } from "@/app/src/services/admin/admin.service";

import {
  getAdminAdvertisements,
  createAdvertisement,
  updateAdvertisement,
  updateAdvertisementStatus,
  deleteAdvertisement,
} from "@/app/src/services/admin/advertisement.service";

import type { Advertisement } from "@/app/src/types/advertisement";

import DataTable, { type TableColumn } from "@/app/_components/ui/DataTable";

import Button from "@/app/_components/ui/Button";

import {
  SelectInput,
  TextInput,
  FormField,
} from "@/app/_components/ui/FormFields";

// --------------------------------------------------
// TYPES
// --------------------------------------------------

const initialForm = {
  title: "",
  description: "",
  link: "",
  displayOrder: "0",
};

type AdvertisementFormState = typeof initialForm;

type ModalType = "create" | "edit" | null;

type AdvertisementFormErrors = Partial<
  Record<keyof AdvertisementFormState | "image", string>
>;

// --------------------------------------------------
// HELPER FUNCTIONS
// --------------------------------------------------

function formatDate(date: string) {
  return new Date(date).toLocaleDateString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getErrorMessage(error: unknown) {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error) return error.message;

  return "Something went wrong. Please try again.";
}

function isValidHttpUrl(value: string) {
  try {
    const url = new URL(value);

    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

// --------------------------------------------------
// MAIN ADVERTISEMENT PAGE
// --------------------------------------------------

export default function AdvertisementsPage() {
  // Advertisements
  const [advertisements, setAdvertisements] = useState<Advertisement[]>([]);
  const [loading, setLoading] = useState(true);

  // Feedback
  const [pageError, setPageError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [adminRole, setAdminRole] = useState("");

  // Search and filters
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  // Advertisement form
  const [modal, setModal] = useState<ModalType>(null);

  const [selectedAdvertisement, setSelectedAdvertisement] =
    useState<Advertisement | null>(null);

  const [form, setForm] = useState<AdvertisementFormState>(initialForm);

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState("");

  const [formError, setFormError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<AdvertisementFormErrors>({});

  const [saving, setSaving] = useState(false);

  // Delete
  const [deletingAdvertisement, setDeletingAdvertisement] =
    useState<Advertisement | null>(null);

  const [deleting, setDeleting] = useState(false);

  // Advertisement action loading
  const [actionAdvertisementId, setActionAdvertisementId] = useState<
    string | null
  >(null);

  const isSuperAdmin = adminRole === "SUPER_ADMIN";

  // --------------------------------------------------
  // LOAD ADVERTISEMENTS
  // --------------------------------------------------

  const loadAdvertisements = useCallback(async () => {
    setLoading(true);
    setPageError("");

    try {
      const [response, adminResponse] = await Promise.all([
        getAdminAdvertisements(),
        getCurrentAdmin(),
      ]);

      setAdvertisements(response.advertisements ?? []);
      setAdminRole(adminResponse.admin.role);
    } catch (error) {
      setPageError(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAdvertisements();
  }, [loadAdvertisements]);

  // --------------------------------------------------
  // FILTER ADVERTISEMENTS
  // --------------------------------------------------

  const filteredAdvertisements = useMemo(() => {
    return advertisements.filter((advertisement) => {
      const searchValue = search.trim().toLowerCase();

      const matchesSearch =
        !searchValue ||
        advertisement.title.toLowerCase().includes(searchValue) ||
        (advertisement.description ?? "").toLowerCase().includes(searchValue) ||
        advertisement.id.toLowerCase().includes(searchValue);

      const matchesStatus =
        statusFilter === "ALL" ||
        (statusFilter === "ACTIVE" && advertisement.isActive) ||
        (statusFilter === "INACTIVE" && !advertisement.isActive);

      return matchesSearch && matchesStatus;
    });
  }, [advertisements, search, statusFilter]);

  // --------------------------------------------------
  // STATISTICS
  // --------------------------------------------------

  const stats = useMemo(
    () => ({
      total: advertisements.length,
      active: advertisements.filter((item) => item.isActive).length,
      inactive: advertisements.filter((item) => !item.isActive).length,
    }),
    [advertisements],
  );

  // --------------------------------------------------
  // OPEN ADVERTISEMENT MODALS
  // --------------------------------------------------

  function openCreateModal() {
    setSelectedAdvertisement(null);
    setForm(initialForm);
    setImageFile(null);
    setImagePreview("");
    setFormError("");
    setFieldErrors({});
    setModal("create");
  }

  function openEditModal(advertisement: Advertisement) {
    setSelectedAdvertisement(advertisement);

    setForm({
      title: advertisement.title,
      description: advertisement.description ?? "",
      link: advertisement.link ?? "",
      displayOrder: String(advertisement.displayOrder),
    });

    setImageFile(null);
    setImagePreview(advertisement.imageUrl);
    setFormError("");
    setFieldErrors({});
    setModal("edit");
  }

  function closeAdvertisementModal() {
    if (saving) return;

    setModal(null);
    setSelectedAdvertisement(null);
    setForm(initialForm);
    setImageFile(null);
    setImagePreview("");
    setFormError("");
    setFieldErrors({});
  }

  // --------------------------------------------------
  // IMAGE HANDLING
  // --------------------------------------------------

  function handleImageChange(file?: File) {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setFieldErrors((prev) => ({
        ...prev,
        image: "Please select a valid image file.",
      }));

      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setFieldErrors((prev) => ({
        ...prev,
        image: "Image size must not exceed 5MB.",
      }));

      return;
    }

    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));

    setFieldErrors((prev) => ({
      ...prev,
      image: undefined,
    }));
  }

  // --------------------------------------------------
  // FORM VALIDATION
  // --------------------------------------------------

  function validateAdvertisementForm(): boolean {
    const errors: AdvertisementFormErrors = {};

    // Title
    if (!form.title.trim()) {
      errors.title = "Advertisement title is required.";
    } else if (form.title.trim().length < 3) {
      errors.title = "Title must be at least 3 characters.";
    }

    // Optional link
    if (form.link.trim() && !isValidHttpUrl(form.link.trim())) {
      errors.link = "Enter a valid URL starting with https:// or http://.";
    }

    // Optional description
    if (form.description.length > 1000) {
      errors.description = "Description cannot exceed 1000 characters.";
    }

    // Display order
    const displayOrder = Number(form.displayOrder);

    if (!form.displayOrder.trim()) {
      errors.displayOrder = "Display order is required.";
    } else if (!Number.isInteger(displayOrder) || displayOrder < 0) {
      errors.displayOrder =
        "Display order must be a whole number, zero or greater.";
    }

    // Image is required only when creating
    if (modal === "create" && !imageFile) {
      errors.image = "Please upload an advertisement image.";
    }

    setFieldErrors(errors);

    return Object.keys(errors).length === 0;
  }

  // --------------------------------------------------
  // CREATE / UPDATE ADVERTISEMENT
  // --------------------------------------------------

  async function handleAdvertisementSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setFormError("");

    if (!validateAdvertisementForm()) return;

    setSaving(true);

    try {
      const payload = {
        title: form.title.trim(),
        description: form.description.trim(),
        link: form.link.trim(),
        displayOrder: Number(form.displayOrder),
      };

      if (modal === "create") {
        await createAdvertisement({
          ...payload,
          image: imageFile!,
        });

        setSuccessMessage("Advertisement created successfully.");
      } else if (selectedAdvertisement) {
        await updateAdvertisement(selectedAdvertisement.id, {
          ...payload,
          ...(imageFile ? { image: imageFile } : {}),
        });

        setSuccessMessage("Advertisement updated successfully.");
      }

      setModal(null);
      setSelectedAdvertisement(null);
      setForm(initialForm);
      setImageFile(null);
      setImagePreview("");
      setFieldErrors({});

      await loadAdvertisements();
    } catch (error) {
      setFormError(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  }

  // --------------------------------------------------
  // ACTIVATE / DEACTIVATE ADVERTISEMENT
  // --------------------------------------------------

  async function handleStatusToggle(advertisement: Advertisement) {
    setActionAdvertisementId(advertisement.id);
    setPageError("");
    setSuccessMessage("");

    try {
      await updateAdvertisementStatus(
        advertisement.id,
        !advertisement.isActive,
      );

      setSuccessMessage(
        advertisement.isActive
          ? "Advertisement deactivated successfully."
          : "Advertisement activated successfully.",
      );

      await loadAdvertisements();
    } catch (error) {
      setPageError(getErrorMessage(error));
    } finally {
      setActionAdvertisementId(null);
    }
  }

  // --------------------------------------------------
  // DELETE ADVERTISEMENT
  // --------------------------------------------------

  async function handleDelete() {
    if (!deletingAdvertisement || !isSuperAdmin) return;

    setDeleting(true);
    setPageError("");

    try {
      await deleteAdvertisement(deletingAdvertisement.id);

      setDeletingAdvertisement(null);
      setSuccessMessage("Advertisement deleted successfully.");

      await loadAdvertisements();
    } catch (error) {
      setPageError(getErrorMessage(error));
    } finally {
      setDeleting(false);
    }
  }

  // --------------------------------------------------
  // TABLE COLUMNS
  // --------------------------------------------------

  const advertisementColumns: TableColumn<Advertisement>[] = [
    {
      header: "Advertisement",
      className: "min-w-64",
      render: (advertisement) => (
        <div className="flex items-center gap-3">
          <div className="relative h-14 w-20 shrink-0 overflow-hidden rounded-lg bg-gray-100">
            {advertisement.imageUrl && (
              <Image
                src={advertisement.imageUrl}
                alt={advertisement.title}
                fill
                unoptimized
                sizes="80px"
                className="object-cover"
              />
            )}
          </div>

          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-[#151F30]">
              {advertisement.title}
            </p>

            {advertisement.description && (
              <p className="mt-1 line-clamp-2 max-w-xs text-xs text-gray-500">
                {advertisement.description}
              </p>
            )}

            <p className="mt-1 text-xs text-gray-400">
              Added {formatDate(advertisement.createdAt)}
            </p>
          </div>
        </div>
      ),
    },
    {
      header: "Display Order",
      render: (advertisement) => (
        <span className="text-sm font-medium text-gray-700">
          {advertisement.displayOrder}
        </span>
      ),
    },
    {
      header: "Redirect Link",
      className: "min-w-40",
      render: (advertisement) =>
        advertisement.link ? (
          <a
            href={advertisement.link}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex max-w-48 items-center gap-1 truncate text-sm text-[#3459E6] hover:underline"
          >
            Visit link
            <ExternalLink size={13} />
          </a>
        ) : (
          <span className="text-sm text-gray-400">No link</span>
        ),
    },
    {
      header: "Status",
      render: (advertisement) => (
        <StatusBadge
          label={advertisement.isActive ? "Active" : "Inactive"}
          type={advertisement.isActive ? "success" : "warning"}
        />
      ),
    },
    {
      header: "Actions",
      headerClassName: "text-right",
      className: "text-right",
      render: (advertisement) => (
        <div className="flex items-center justify-end gap-1">
          <ActionButton
            title="Edit advertisement"
            onClick={() => openEditModal(advertisement)}
          >
            <Pencil size={16} />
          </ActionButton>

          <ActionButton
            title={advertisement.isActive ? "Deactivate" : "Activate"}
            disabled={actionAdvertisementId === advertisement.id}
            onClick={() => void handleStatusToggle(advertisement)}
          >
            {actionAdvertisementId === advertisement.id ? (
              <Loader2 size={16} className="animate-spin" />
            ) : advertisement.isActive ? (
              <EyeOff size={16} />
            ) : (
              <Eye size={16} />
            )}
          </ActionButton>

          {isSuperAdmin && (
            <ActionButton
              title="Delete advertisement"
              danger
              onClick={() => setDeletingAdvertisement(advertisement)}
            >
              <Trash2 size={16} />
            </ActionButton>
          )}
        </div>
      ),
    },
  ];

  // --------------------------------------------------
  // PAGE UI
  // --------------------------------------------------

  return (
    <div className="min-h-screen bg-[#F5F7FC] px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1500px] space-y-6">
        {/* PAGE HEADER */}

        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-[#151F30]">
              Advertisements
            </h1>

            <p className="mt-1 text-sm text-gray-500">
              Manage your website advertisements, images and display order.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              onClick={() => void loadAdvertisements()}
              disabled={loading}
            >
              <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
              Refresh
            </Button>

            <Button onClick={openCreateModal}>
              <Plus size={18} />
              Add Advertisement
            </Button>
          </div>
        </div>

        {/* FEEDBACK */}

        {pageError && (
          <FeedbackMessage
            message={pageError}
            type="error"
            onClose={() => setPageError("")}
          />
        )}

        {successMessage && (
          <FeedbackMessage
            message={successMessage}
            type="success"
            onClose={() => setSuccessMessage("")}
          />
        )}

        {/* STATISTICS */}

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-3">
          <StatCard
            title="Total Advertisements"
            value={stats.total}
            icon={<Megaphone size={21} />}
            loading={loading}
          />

          <StatCard
            title="Active Advertisements"
            value={stats.active}
            icon={<Eye size={21} />}
            loading={loading}
          />

          <StatCard
            title="Inactive Advertisements"
            value={stats.inactive}
            icon={<EyeOff size={21} />}
            loading={loading}
          />
        </div>

        {/* ADVERTISEMENT LIST */}

        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          {/* TABLE HEADER AND FILTERS */}

          <div className="flex flex-col gap-4 border-b border-gray-100 p-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="font-semibold text-[#151F30]">
                Advertisement List
              </h2>

              <p className="mt-1 text-xs text-gray-500">
                {filteredAdvertisements.length} advertisement(s) found
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              {/* SEARCH */}

              <div className="relative">
                <Search
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <TextInput
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search advertisements..."
                  className="pl-10 sm:w-64"
                />
              </div>

              {/* STATUS FILTER */}

              <div className="relative">
                <Filter
                  size={16}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <SelectInput
                  value={statusFilter}
                  onChange={(event) => setStatusFilter(event.target.value)}
                  className="appearance-none pl-9 pr-8 sm:w-44"
                >
                  <option value="ALL">All Statuses</option>
                  <option value="ACTIVE">Active</option>
                  <option value="INACTIVE">Inactive</option>
                </SelectInput>
              </div>
            </div>
          </div>

          {/* DESKTOP TABLE */}

          <div className="hidden lg:block">
            <DataTable
              columns={advertisementColumns}
              data={filteredAdvertisements}
              getRowKey={(advertisement) => advertisement.id}
              loading={loading}
              emptyMessage={
                advertisements.length === 0
                  ? "You have not added any advertisements yet."
                  : "No advertisements match your search or filters."
              }
            />
          </div>

          {/* MOBILE ADVERTISEMENT CARDS */}

          <div className="divide-y divide-gray-100 lg:hidden">
            {loading ? (
              <div className="flex min-h-64 items-center justify-center">
                <Loader2 size={30} className="animate-spin text-[#082B78]" />
              </div>
            ) : filteredAdvertisements.length === 0 ? (
              <div className="flex min-h-72 flex-col items-center justify-center px-5 text-center">
                <div className="mb-4 rounded-full bg-gray-100 p-4 text-gray-400">
                  <Megaphone size={28} />
                </div>

                <h3 className="font-semibold text-[#151F30]">
                  No advertisements found
                </h3>

                <p className="mt-1 max-w-sm text-sm text-gray-500">
                  {advertisements.length === 0
                    ? "You have not added any advertisements yet. Add your first advertisement to get started."
                    : "Try changing your search or filters."}
                </p>

                {advertisements.length === 0 && (
                  <Button onClick={openCreateModal} className="mt-4">
                    <Plus size={16} />
                    Add your first advertisement
                  </Button>
                )}
              </div>
            ) : (
              filteredAdvertisements.map((advertisement) => (
                <div key={advertisement.id} className="space-y-4 p-4">
                  <div className="flex gap-3">
                    <div className="relative h-20 w-28 shrink-0 overflow-hidden rounded-lg bg-gray-100">
                      {advertisement.imageUrl && (
                        <Image
                          src={advertisement.imageUrl}
                          alt={advertisement.title}
                          fill
                          unoptimized
                          sizes="112px"
                          className="object-cover"
                        />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3 className="truncate text-sm font-semibold text-[#151F30]">
                        {advertisement.title}
                      </h3>

                      {advertisement.description && (
                        <p className="mt-1 line-clamp-3 text-xs leading-5 text-gray-500">
                          {advertisement.description}
                        </p>
                      )}

                      <p className="mt-1 text-xs text-gray-500">
                        Display order: {advertisement.displayOrder}
                      </p>

                      <p className="mt-1 text-xs text-gray-400">
                        Added {formatDate(advertisement.createdAt)}
                      </p>

                      {advertisement.link && (
                        <a
                          href={advertisement.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-2 inline-flex items-center gap-1 text-xs text-[#3459E6] hover:underline"
                        >
                          View link
                          <ExternalLink size={12} />
                        </a>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <StatusBadge
                      label={advertisement.isActive ? "Active" : "Inactive"}
                      type={advertisement.isActive ? "success" : "warning"}
                    />
                  </div>

                  <div className="flex flex-wrap gap-2 border-t border-gray-100 pt-3">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => openEditModal(advertisement)}
                    >
                      <Pencil size={14} />
                      Edit
                    </Button>

                    <Button
                      variant="outline"
                      size="sm"
                      disabled={actionAdvertisementId === advertisement.id}
                      onClick={() => void handleStatusToggle(advertisement)}
                    >
                      {actionAdvertisementId === advertisement.id ? (
                        <Loader2 size={14} className="animate-spin" />
                      ) : advertisement.isActive ? (
                        <EyeOff size={14} />
                      ) : (
                        <Eye size={14} />
                      )}

                      {advertisement.isActive ? "Deactivate" : "Activate"}
                    </Button>

                    {isSuperAdmin && (
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => setDeletingAdvertisement(advertisement)}
                      >
                        <Trash2 size={14} />
                        Delete
                      </Button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* --------------------------------------------------
          ADD / EDIT ADVERTISEMENT MODAL
      -------------------------------------------------- */}

      {modal && (
        <Modal
          onClose={closeAdvertisementModal}
          title={
            modal === "create" ? "Add New Advertisement" : "Edit Advertisement"
          }
        >
          <form
            onSubmit={handleAdvertisementSubmit}
            noValidate
            className="space-y-5"
          >
            {formError && <FormError message={formError} />}

            {/* TITLE */}

            <FormField
              label="Advertisement Title"
              required
              error={fieldErrors.title}
            >
              <TextInput
                value={form.title}
                error={fieldErrors.title}
                onChange={(event) => {
                  setForm({
                    ...form,
                    title: event.target.value,
                  });

                  setFieldErrors((prev) => ({
                    ...prev,
                    title: undefined,
                  }));
                }}
                placeholder="Enter advertisement title"
              />
            </FormField>

            {/* DESCRIPTION */}

            <FormField
              label="Advertisement Description"
              hint="Optional. Briefly explain what this advertisement is about. Maximum 1000 characters."
              error={fieldErrors.description}
            >
              <textarea
                value={form.description}
                maxLength={1000}
                rows={4}
                onChange={(event) => {
                  setForm({
                    ...form,
                    description: event.target.value,
                  });

                  setFieldErrors((prev) => ({
                    ...prev,
                    description: undefined,
                  }));
                }}
                placeholder="Enter advertisement description..."
                className={`w-full resize-y rounded-lg border bg-white px-3 py-3 text-sm text-gray-700 outline-none transition placeholder:text-gray-400 focus:border-[#3459E6] focus:ring-2 focus:ring-blue-100 ${
                  fieldErrors.description ? "border-red-400" : "border-gray-200"
                }`}
              />

              <div className="mt-1 text-right text-xs text-gray-400">
                {form.description.length}/1000 characters
              </div>
            </FormField>

            {/* LINK AND DISPLAY ORDER */}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField
                label="Redirect Link"
                hint="Optional. Where users go when they click the advertisement."
                error={fieldErrors.link}
              >
                <TextInput
                  type="url"
                  value={form.link}
                  error={fieldErrors.link}
                  onChange={(event) => {
                    setForm({
                      ...form,
                      link: event.target.value,
                    });

                    setFieldErrors((prev) => ({
                      ...prev,
                      link: undefined,
                    }));
                  }}
                  placeholder="https://example.com"
                />
              </FormField>

              <FormField
                label="Display Order"
                required
                hint="Lower numbers appear first."
                error={fieldErrors.displayOrder}
              >
                <TextInput
                  type="number"
                  min="0"
                  step="1"
                  value={form.displayOrder}
                  error={fieldErrors.displayOrder}
                  onChange={(event) => {
                    setForm({
                      ...form,
                      displayOrder: event.target.value,
                    });

                    setFieldErrors((prev) => ({
                      ...prev,
                      displayOrder: undefined,
                    }));
                  }}
                  placeholder="0"
                />
              </FormField>
            </div>

            {/* IMAGE UPLOAD */}

            <FormField
              label={`Advertisement Image${modal === "create" ? " (Required)" : ""}`}
              hint="PNG, JPG or WEBP. Maximum file size: 5MB."
              error={fieldErrors.image}
            >
              <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-200 bg-gray-50 p-5 transition hover:border-[#3459E6] hover:bg-blue-50/30">
                {imagePreview ? (
                  <div className="relative h-44 w-full">
                    <Image
                      src={imagePreview}
                      alt="Advertisement preview"
                      fill
                      unoptimized
                      className="rounded-lg object-contain"
                    />
                  </div>
                ) : (
                  <>
                    <Upload size={25} className="mb-2 text-gray-400" />

                    <span className="text-sm font-medium text-gray-600">
                      Click to upload advertisement image
                    </span>

                    <span className="mt-1 text-xs text-gray-400">
                      PNG, JPG or WEBP · Maximum 5MB
                    </span>
                  </>
                )}

                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="hidden"
                  onChange={(event) =>
                    handleImageChange(event.target.files?.[0])
                  }
                />
              </label>

              {imageFile && (
                <p className="mt-2 text-xs text-gray-500">
                  Selected: {imageFile.name}
                </p>
              )}

              {modal === "edit" && !imageFile && (
                <p className="mt-2 text-xs text-gray-500">
                  Leave the image unchanged if you do not want to replace it.
                </p>
              )}
            </FormField>

            {/* FORM ACTIONS */}

            <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-4 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="outline"
                onClick={closeAdvertisementModal}
                disabled={saving}
              >
                Cancel
              </Button>

              <Button type="submit" loading={saving}>
                {modal === "create" ? "Add Advertisement" : "Save Changes"}
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {/* --------------------------------------------------
          DELETE CONFIRMATION MODAL
      -------------------------------------------------- */}

      {deletingAdvertisement && (
        <Modal
          title="Delete Advertisement"
          onClose={() => !deleting && setDeletingAdvertisement(null)}
        >
          <div className="space-y-5">
            <div className="flex items-start gap-3 rounded-lg bg-red-50 p-4 text-red-700">
              <AlertCircle size={21} className="mt-0.5 shrink-0" />

              <div>
                <p className="text-sm font-semibold">
                  Are you sure you want to delete this advertisement?
                </p>

                <p className="mt-1 text-sm">
                  "{deletingAdvertisement.title}" will be permanently deleted.
                  This action cannot be undone.
                </p>
              </div>
            </div>

            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <Button
                variant="outline"
                onClick={() => setDeletingAdvertisement(null)}
                disabled={deleting}
              >
                Cancel
              </Button>

              <Button
                variant="danger"
                loading={deleting}
                onClick={() => void handleDelete()}
              >
                Delete Advertisement
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

// --------------------------------------------------
// PAGE-SPECIFIC COMPONENTS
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

function StatusBadge({
  label,
  type,
}: {
  label: string;
  type: "success" | "warning" | "danger";
}) {
  const styles = {
    success: "bg-green-50 text-green-700",
    warning: "bg-amber-50 text-amber-700",
    danger: "bg-red-50 text-red-700",
  };

  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ${styles[type]}`}
    >
      {label}
    </span>
  );
}

function ActionButton({
  children,
  title,
  onClick,
  disabled = false,
  danger = false,
}: {
  children: ReactNode;
  title: string;
  onClick: () => void;
  disabled?: boolean;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      onClick={onClick}
      disabled={disabled}
      className={`rounded-lg p-2 transition disabled:opacity-40 ${
        danger
          ? "text-red-500 hover:bg-red-50"
          : "text-gray-500 hover:bg-gray-100 hover:text-[#082B78]"
      }`}
    >
      {children}
    </button>
  );
}

function FormError({ message }: { message: string }) {
  return (
    <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
      <AlertCircle size={17} className="mt-0.5 shrink-0" />
      {message}
    </div>
  );
}

function FeedbackMessage({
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

function Modal({
  title,
  children,
  onClose,
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/50 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="my-auto w-full max-w-xl overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
          <h2 className="font-semibold text-[#151F30]">{title}</h2>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
            aria-label="Close modal"
          >
            <X size={19} />
          </button>
        </div>

        <div className="max-h-[80vh] overflow-y-auto p-5">{children}</div>
      </div>
    </div>
  );
}
