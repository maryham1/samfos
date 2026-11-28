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
  Package,
  Eye,
  EyeOff,
  Pencil,
  Trash2,
  X,
  Upload,
  Loader2,
  RefreshCw,
  Boxes,
  CheckCircle2,
  AlertCircle,
  History,
} from "lucide-react";

import { ApiError } from "@/app/src/lib/api";
import { getCurrentAdmin } from "@/app/src/services/admin/admin.service";

import {
  getAdminProducts,
  createProduct,
  updateProduct,
  updateProductStock,
  updateProductPublishStatus,
  deleteProduct,
  getProductInventoryHistory,
} from "@/app/src/services/admin/product.service";

import type {
  Product,
  ProductCategory,
  InventoryHistoryResponse,
} from "@/app/src/types/product";

import DataTable, { type TableColumn } from "@/app/_components/ui/DataTable";
import Button from "@/app/_components/ui/Button";

import {
  SelectInput,
  TextInput,
  FormField,
  TextAreaInput,
} from "@/app/_components/ui/FormFields";

const categories: {
  value: ProductCategory;
  label: string;
}[] = [
  { value: "SOLAR", label: "Solar" },
  { value: "ELECTRICAL", label: "Electrical" },
  { value: "PLUMBING", label: "Plumbing" },
  { value: "HVAC", label: "HVAC" },
  { value: "FIRE_FIGHTING", label: "Fire Fighting" },
];

const initialForm = {
  name: "",
  price: "",
  description: "",
  category: "SOLAR" as ProductCategory,
  stockQuantity: "",
};

type ProductFormState = typeof initialForm;
type ModalType = "create" | "edit" | null;
type StockType = "RESTOCK" | "ADJUSTMENT";

type ProductFormErrors = Partial<
  Record<keyof ProductFormState | "productImage", string>
>;

// --------------------------------------------------
// HELPER FUNCTIONS
// --------------------------------------------------

function formatPrice(price: number | string) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 2,
  }).format(Number(price));
}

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

function categoryLabel(category: ProductCategory) {
  return categories.find((item) => item.value === category)?.label ?? category;
}

// --------------------------------------------------
// MAIN PRODUCTS PAGE
// --------------------------------------------------

export default function ProductsPage() {
  // Products
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  // Feedback
  const [pageError, setPageError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [adminRole, setAdminRole] = useState("");

  // Search and filters
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");

  // Product form
  const [modal, setModal] = useState<ModalType>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [form, setForm] = useState<ProductFormState>(initialForm);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState("");
  const [formError, setFormError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<ProductFormErrors>({});
  const [saving, setSaving] = useState(false);

  // Stock management
  const [stockProduct, setStockProduct] = useState<Product | null>(null);
  const [stockType, setStockType] = useState<StockType>("RESTOCK");
  const [stockQuantity, setStockQuantity] = useState("");
  const [stockReason, setStockReason] = useState("");
  const [stockError, setStockError] = useState("");
  const [savingStock, setSavingStock] = useState(false);

  // Inventory history
  const [historyProduct, setHistoryProduct] = useState<Product | null>(null);
  const [history, setHistory] = useState<InventoryHistoryResponse | null>(null);
  const [loadingHistory, setLoadingHistory] = useState(false);

  // Delete
  const [deletingProduct, setDeletingProduct] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Product action loading
  const [actionProductId, setActionProductId] = useState<string | null>(null);

  const isSuperAdmin = adminRole === "SUPER_ADMIN";

  // --------------------------------------------------
  // LOAD PRODUCTS
  // --------------------------------------------------

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setPageError("");

    try {
      const [response, adminResponse] = await Promise.all([
        getAdminProducts(),
        getCurrentAdmin(),
      ]);

      setProducts(response.products ?? []);
      setAdminRole(adminResponse.admin.role);
    } catch (error) {
      setPageError(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadProducts();
  }, [loadProducts]);

  // --------------------------------------------------
  // FILTER PRODUCTS
  // --------------------------------------------------

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const searchValue = search.trim().toLowerCase();

      const matchesSearch =
        !searchValue ||
        product.name.toLowerCase().includes(searchValue) ||
        product.productId.toLowerCase().includes(searchValue);

      const matchesCategory =
        categoryFilter === "ALL" || product.category === categoryFilter;

      const matchesStatus =
        statusFilter === "ALL" ||
        (statusFilter === "PUBLISHED" && product.published) ||
        (statusFilter === "UNPUBLISHED" && !product.published) ||
        (statusFilter === "IN_STOCK" && product.availability === "IN_STOCK") ||
        (statusFilter === "OUT_OF_STOCK" &&
          product.availability === "OUT_OF_STOCK");

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [products, search, categoryFilter, statusFilter]);

  // --------------------------------------------------
  // STATISTICS
  // --------------------------------------------------

  const stats = useMemo(
    () => ({
      total: products.length,
      published: products.filter((product) => product.published).length,
      unpublished: products.filter((product) => !product.published).length,
      outOfStock: products.filter(
        (product) => product.availability === "OUT_OF_STOCK",
      ).length,
    }),
    [products],
  );

  // --------------------------------------------------
  // OPEN PRODUCT MODALS
  // --------------------------------------------------

  function openCreateModal() {
    setSelectedProduct(null);
    setForm(initialForm);
    setImageFile(null);
    setImagePreview("");
    setFormError("");
    setFieldErrors({});
    setModal("create");
  }

  function openEditModal(product: Product) {
    setSelectedProduct(product);

    setForm({
      name: product.name,
      price: String(product.price),
      description: product.description,
      category: product.category,
      stockQuantity: String(product.stockQuantity),
    });

    setImageFile(null);
    setImagePreview(product.productImage);
    setFormError("");
    setFieldErrors({});
    setModal("edit");
  }

  function closeProductModal() {
    if (saving) return;

    setModal(null);
    setSelectedProduct(null);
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
        productImage: "Please select a valid image file.",
      }));
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setFieldErrors((prev) => ({
        ...prev,
        productImage: "Image size must not exceed 5MB.",
      }));
      return;
    }

    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));

    setFieldErrors((prev) => ({
      ...prev,
      productImage: undefined,
    }));
  }

  // --------------------------------------------------
  // PRODUCT FORM VALIDATION
  // --------------------------------------------------

  function validateProductForm(): boolean {
    const errors: ProductFormErrors = {};

    // Product name
    if (!form.name.trim()) {
      errors.name = "Product name is required.";
    } else if (form.name.trim().length < 3) {
      errors.name = "Product name must be at least 3 characters.";
    }

    // Price
    const price = Number(form.price);

    if (!form.price.trim()) {
      errors.price = "Product price is required.";
    } else if (!Number.isFinite(price) || price <= 0) {
      errors.price = "Enter a valid price greater than zero.";
    }

    // Category
    if (!form.category) {
      errors.category = "Please select a product category.";
    }

    // Description
    if (!form.description.trim()) {
      errors.description = "Product description is required.";
    } else if (form.description.trim().length < 10) {
      errors.description = "Description must be at least 10 characters.";
    }

    // Initial stock and image are required only when creating
    if (modal === "create") {
      const quantity = Number(form.stockQuantity);

      if (!form.stockQuantity.trim()) {
        errors.stockQuantity = "Initial stock quantity is required.";
      } else if (!Number.isInteger(quantity) || quantity < 0) {
        errors.stockQuantity = "Enter a whole number, zero or greater.";
      }

      if (!imageFile) {
        errors.productImage = "Please upload a product image.";
      }
    }

    setFieldErrors(errors);

    return Object.keys(errors).length === 0;
  }

  // --------------------------------------------------
  // CREATE / UPDATE PRODUCT
  // --------------------------------------------------

  async function handleProductSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");

    if (!validateProductForm()) return;

    const price = Number(form.price);

    setSaving(true);

    try {
      if (modal === "create") {
        await createProduct({
          name: form.name.trim(),
          price,
          description: form.description.trim(),
          category: form.category,
          stockQuantity: Number(form.stockQuantity),
          productImage: imageFile!,
        });

        setSuccessMessage("Product added successfully.");
      } else if (selectedProduct) {
        await updateProduct(selectedProduct.productId, {
          name: form.name.trim(),
          price,
          description: form.description.trim(),
          category: form.category,
          ...(imageFile ? { productImage: imageFile } : {}),
        });

        setSuccessMessage("Product updated successfully.");
      }

      setModal(null);
      setSelectedProduct(null);
      setForm(initialForm);
      setImageFile(null);
      setImagePreview("");
      setFieldErrors({});

      await loadProducts();
    } catch (error) {
      setFormError(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  }

  // --------------------------------------------------
  // PUBLISH / UNPUBLISH
  // --------------------------------------------------

  async function handlePublishToggle(product: Product) {
    setActionProductId(product.productId);
    setPageError("");
    setSuccessMessage("");

    try {
      await updateProductPublishStatus(product.productId, !product.published);

      setSuccessMessage(
        product.published
          ? "Product unpublished successfully."
          : "Product published successfully.",
      );

      await loadProducts();
    } catch (error) {
      setPageError(getErrorMessage(error));
    } finally {
      setActionProductId(null);
    }
  }

  // --------------------------------------------------
  // STOCK MANAGEMENT
  // --------------------------------------------------

  function openStockModal(product: Product) {
    setStockProduct(product);
    setStockType("RESTOCK");
    setStockQuantity("");
    setStockReason("");
    setStockError("");
  }

  async function handleStockSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStockError("");

    const quantity = Number(stockQuantity);

    if (
      stockQuantity.trim() === "" ||
      !Number.isInteger(quantity) ||
      quantity === 0
    ) {
      setStockError("Enter a valid non-zero whole number.");
      return;
    }

    if (stockType === "RESTOCK" && quantity < 1) {
      setStockError("Restock quantity must be greater than zero.");
      return;
    }

    setSavingStock(true);

    try {
      await updateProductStock(stockProduct!.productId, {
        type: stockType,
        quantity,
        reason: stockReason.trim() || undefined,
      });

      setStockProduct(null);
      setSuccessMessage("Product stock updated successfully.");

      await loadProducts();
    } catch (error) {
      setStockError(getErrorMessage(error));
    } finally {
      setSavingStock(false);
    }
  }

  // --------------------------------------------------
  // INVENTORY HISTORY
  // --------------------------------------------------

  async function openHistory(product: Product) {
    setHistoryProduct(product);
    setHistory(null);
    setLoadingHistory(true);

    try {
      const response = await getProductInventoryHistory(product.productId);
      setHistory(response);
    } catch (error) {
      setPageError(getErrorMessage(error));
      setHistoryProduct(null);
    } finally {
      setLoadingHistory(false);
    }
  }

  function closeHistory() {
    setHistoryProduct(null);
    setHistory(null);
  }

  // --------------------------------------------------
  // DELETE PRODUCT
  // --------------------------------------------------

  async function handleDelete() {
    if (!deletingProduct || !isSuperAdmin) return;

    setDeleting(true);
    setPageError("");

    try {
      await deleteProduct(deletingProduct.productId);

      setDeletingProduct(null);
      setSuccessMessage("Product removed successfully.");

      await loadProducts();
    } catch (error) {
      setPageError(getErrorMessage(error));
    } finally {
      setDeleting(false);
    }
  }

  // --------------------------------------------------
  // PRODUCT TABLE COLUMNS
  // --------------------------------------------------

  const productColumns: TableColumn<Product>[] = [
    {
      header: "Product",
      className: "min-w-52",
      render: (product) => (
        <div className="flex items-center gap-3">
          <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-gray-100">
            {product.productImage && (
              <Image
                src={product.productImage}
                alt={product.name}
                fill
                unoptimized
                sizes="48px"
                className="object-cover"
              />
            )}
          </div>

          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-[#151F30]">
              {product.name}
            </p>

            <p className="mt-1 text-xs text-gray-400">
              Added {formatDate(product.createdAt)}
            </p>
          </div>
        </div>
      ),
    },
    {
      header: "Category",
      render: (product) => (
        <span className="text-sm text-gray-600">
          {categoryLabel(product.category)}
        </span>
      ),
    },
    {
      header: "Price",
      render: (product) => (
        <span className="whitespace-nowrap text-sm font-semibold text-[#151F30]">
          {formatPrice(product.price)}
        </span>
      ),
    },
    {
      header: "Stock",
      render: (product) => (
        <span className="text-sm text-gray-700">{product.stockQuantity}</span>
      ),
    },
    {
      header: "Availability",
      render: (product) => (
        <StatusBadge
          label={
            product.availability === "IN_STOCK" ? "In Stock" : "Out of Stock"
          }
          type={product.availability === "IN_STOCK" ? "success" : "danger"}
        />
      ),
    },
    {
      header: "Visibility",
      render: (product) => (
        <StatusBadge
          label={product.published ? "Published" : "Unpublished"}
          type={product.published ? "success" : "warning"}
        />
      ),
    },
    {
      header: "Actions",
      headerClassName: "text-right",
      className: "text-right",
      render: (product) => (
        <div className="flex items-center justify-end gap-1">
          <ActionButton
            title="Edit product"
            onClick={() => openEditModal(product)}
          >
            <Pencil size={16} />
          </ActionButton>

          <ActionButton
            title="Manage stock"
            onClick={() => openStockModal(product)}
          >
            <Boxes size={16} />
          </ActionButton>

          <ActionButton
            title="Inventory history"
            onClick={() => void openHistory(product)}
          >
            <History size={16} />
          </ActionButton>

          <ActionButton
            title={product.published ? "Unpublish" : "Publish"}
            disabled={actionProductId === product.productId}
            onClick={() => void handlePublishToggle(product)}
          >
            {actionProductId === product.productId ? (
              <Loader2 size={16} className="animate-spin" />
            ) : product.published ? (
              <EyeOff size={16} />
            ) : (
              <Eye size={16} />
            )}
          </ActionButton>

          {isSuperAdmin && (
            <ActionButton
              title="Delete product"
              danger
              onClick={() => setDeletingProduct(product)}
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
            <h1 className="text-2xl font-bold text-[#151F30]">Products</h1>

            <p className="mt-1 text-sm text-gray-500">
              Manage your product catalogue, stock and publication status.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              onClick={() => void loadProducts()}
              disabled={loading}
            >
              <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
              Refresh
            </Button>

            <Button onClick={openCreateModal}>
              <Plus size={18} />
              Add Product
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

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Products"
            value={stats.total}
            icon={<Package size={21} />}
            loading={loading}
          />

          <StatCard
            title="Published Products"
            value={stats.published}
            icon={<Eye size={21} />}
            loading={loading}
          />

          <StatCard
            title="Unpublished Products"
            value={stats.unpublished}
            icon={<EyeOff size={21} />}
            loading={loading}
          />

          <StatCard
            title="Out of Stock"
            value={stats.outOfStock}
            icon={<Boxes size={21} />}
            loading={loading}
          />
        </div>

        {/* PRODUCT CATALOGUE */}

        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          {/* TABLE HEADER AND FILTERS */}

          <div className="flex flex-col gap-4 border-b border-gray-100 p-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="font-semibold text-[#151F30]">
                Product Catalogue
              </h2>

              <p className="mt-1 text-xs text-gray-500">
                {filteredProducts.length} product(s) found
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
                  placeholder="Search products..."
                  className="pl-10 sm:w-56"
                />
              </div>

              {/* CATEGORY FILTER */}

              <div className="relative">
                <Filter
                  size={16}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <SelectInput
                  value={categoryFilter}
                  onChange={(event) => setCategoryFilter(event.target.value)}
                  className="appearance-none pl-9 pr-8 sm:w-44"
                >
                  <option value="ALL">All Categories</option>

                  {categories.map((category) => (
                    <option key={category.value} value={category.value}>
                      {category.label}
                    </option>
                  ))}
                </SelectInput>
              </div>

              {/* STATUS FILTER */}

              <SelectInput
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                className="sm:w-44"
              >
                <option value="ALL">All Statuses</option>
                <option value="PUBLISHED">Published</option>
                <option value="UNPUBLISHED">Unpublished</option>
                <option value="IN_STOCK">In Stock</option>
                <option value="OUT_OF_STOCK">Out of Stock</option>
              </SelectInput>
            </div>
          </div>

          {/* DESKTOP TABLE */}

          <div className="hidden lg:block">
            <DataTable
              columns={productColumns}
              data={filteredProducts}
              getRowKey={(product) => product.productId}
              loading={loading}
              emptyMessage={
                products.length === 0
                  ? "You have not added any products yet."
                  : "No products match your search or filters."
              }
            />
          </div>

          {/* MOBILE PRODUCT CARDS */}

          <div className="divide-y divide-gray-100 lg:hidden">
            {loading ? (
              <div className="flex min-h-64 items-center justify-center">
                <Loader2 size={30} className="animate-spin text-[#082B78]" />
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="flex min-h-72 flex-col items-center justify-center px-5 text-center">
                <div className="mb-4 rounded-full bg-gray-100 p-4 text-gray-400">
                  <Package size={28} />
                </div>

                <h3 className="font-semibold text-[#151F30]">
                  No products found
                </h3>

                <p className="mt-1 max-w-sm text-sm text-gray-500">
                  {products.length === 0
                    ? "You have not added any products yet. Add your first product to get started."
                    : "Try changing your search or filters."}
                </p>

                {products.length === 0 && (
                  <Button onClick={openCreateModal} className="mt-4">
                    <Plus size={16} />
                    Add your first product
                  </Button>
                )}
              </div>
            ) : (
              filteredProducts.map((product) => (
                <div key={product.productId} className="space-y-4 p-4">
                  <div className="flex gap-3">
                    <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-gray-100">
                      {product.productImage && (
                        <Image
                          src={product.productImage}
                          alt={product.name}
                          fill
                          unoptimized
                          sizes="64px"
                          className="object-cover"
                        />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3 className="truncate text-sm font-semibold text-[#151F30]">
                        {product.name}
                      </h3>

                      <p className="mt-1 text-xs text-gray-500">
                        {categoryLabel(product.category)}
                      </p>

                      <p className="mt-1 text-sm font-semibold text-[#082B78]">
                        {formatPrice(product.price)}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <StatusBadge
                      label={
                        product.availability === "IN_STOCK"
                          ? "In Stock"
                          : "Out of Stock"
                      }
                      type={
                        product.availability === "IN_STOCK"
                          ? "success"
                          : "danger"
                      }
                    />

                    <StatusBadge
                      label={product.published ? "Published" : "Unpublished"}
                      type={product.published ? "success" : "warning"}
                    />

                    <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs text-gray-600">
                      Stock: {product.stockQuantity}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2 border-t border-gray-100 pt-3">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => openEditModal(product)}
                    >
                      <Pencil size={14} />
                      Edit
                    </Button>

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => openStockModal(product)}
                    >
                      <Boxes size={14} />
                      Stock
                    </Button>

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => void openHistory(product)}
                    >
                      <History size={14} />
                      History
                    </Button>

                    <Button
                      variant="outline"
                      size="sm"
                      disabled={actionProductId === product.productId}
                      onClick={() => void handlePublishToggle(product)}
                    >
                      {product.published ? (
                        <EyeOff size={14} />
                      ) : (
                        <Eye size={14} />
                      )}

                      {product.published ? "Unpublish" : "Publish"}
                    </Button>

                    {isSuperAdmin && (
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => setDeletingProduct(product)}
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
          ADD / EDIT PRODUCT MODAL
      -------------------------------------------------- */}

      {modal && (
        <Modal
          onClose={closeProductModal}
          title={modal === "create" ? "Add New Product" : "Edit Product"}
        >
          <form onSubmit={handleProductSubmit} noValidate className="space-y-5">
            {formError && <FormError message={formError} />}

            <FormField label="Product Name" required error={fieldErrors.name}>
              <TextInput
                value={form.name}
                error={fieldErrors.name}
                onChange={(event) => {
                  setForm({ ...form, name: event.target.value });
                  setFieldErrors((prev) => ({ ...prev, name: undefined }));
                }}
                placeholder="Enter product name"
              />
            </FormField>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField label="Price (₦)" required error={fieldErrors.price}>
                <TextInput
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={form.price}
                  error={fieldErrors.price}
                  onChange={(event) => {
                    setForm({ ...form, price: event.target.value });
                    setFieldErrors((prev) => ({ ...prev, price: undefined }));
                  }}
                  placeholder="e.g. 250000"
                />
              </FormField>

              <FormField label="Category" required error={fieldErrors.category}>
                <SelectInput
                  value={form.category}
                  error={fieldErrors.category}
                  onChange={(event) => {
                    setForm({
                      ...form,
                      category: event.target.value as ProductCategory,
                    });
                    setFieldErrors((prev) => ({
                      ...prev,
                      category: undefined,
                    }));
                  }}
                >
                  {categories.map((category) => (
                    <option key={category.value} value={category.value}>
                      {category.label}
                    </option>
                  ))}
                </SelectInput>
              </FormField>
            </div>

            {modal === "create" && (
              <FormField
                label="Initial Stock Quantity"
                required
                error={fieldErrors.stockQuantity}
              >
                <TextInput
                  type="number"
                  min="0"
                  step="1"
                  value={form.stockQuantity}
                  error={fieldErrors.stockQuantity}
                  onChange={(event) => {
                    setForm({ ...form, stockQuantity: event.target.value });
                    setFieldErrors((prev) => ({
                      ...prev,
                      stockQuantity: undefined,
                    }));
                  }}
                  placeholder="Enter initial stock quantity"
                />
              </FormField>
            )}

            <FormField
              label="Description"
              required
              error={fieldErrors.description}
            >
              <TextAreaInput
                value={form.description}
                error={fieldErrors.description}
                onChange={(event) => {
                  setForm({ ...form, description: event.target.value });
                  setFieldErrors((prev) => ({
                    ...prev,
                    description: undefined,
                  }));
                }}
                placeholder="Describe the product..."
                rows={4}
              />
            </FormField>

            {/* IMAGE UPLOAD */}

            <FormField
              label={`Product Image${modal === "create" ? " (Required)" : ""}`}
              hint="PNG, JPG or WEBP. Maximum file size: 5MB."
              error={fieldErrors.productImage}
            >
              <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-200 bg-gray-50 p-5 transition hover:border-[#3459E6] hover:bg-blue-50/30">
                {imagePreview ? (
                  <div className="relative h-36 w-full">
                    <Image
                      src={imagePreview}
                      alt="Product preview"
                      fill
                      unoptimized
                      className="rounded-lg object-contain"
                    />
                  </div>
                ) : (
                  <>
                    <Upload size={25} className="mb-2 text-gray-400" />

                    <span className="text-sm font-medium text-gray-600">
                      Click to upload product image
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
            </FormField>

            <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-4 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="outline"
                onClick={closeProductModal}
                disabled={saving}
              >
                Cancel
              </Button>

              <Button type="submit" loading={saving}>
                {modal === "create" ? "Add Product" : "Save Changes"}
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {/* --------------------------------------------------
          STOCK MANAGEMENT MODAL
      -------------------------------------------------- */}

      {stockProduct && (
        <Modal
          title="Manage Product Stock"
          onClose={() => !savingStock && setStockProduct(null)}
        >
          <form onSubmit={handleStockSubmit} className="space-y-5">
            {stockError && <FormError message={stockError} />}

            <div className="rounded-lg bg-gray-50 p-4">
              <p className="font-semibold text-[#151F30]">
                {stockProduct.name}
              </p>

              <p className="mt-1 text-sm text-gray-500">
                Current stock: <strong>{stockProduct.stockQuantity}</strong>
              </p>
            </div>

            <FormField label="Stock Operation" required>
              <SelectInput
                value={stockType}
                onChange={(event) =>
                  setStockType(event.target.value as StockType)
                }
              >
                <option value="RESTOCK">Restock</option>
                <option value="ADJUSTMENT">Manual Adjustment</option>
              </SelectInput>
            </FormField>

            <FormField
              label="Quantity"
              required
              hint={
                stockType === "ADJUSTMENT"
                  ? "Use a positive number to add stock or a negative number to remove stock."
                  : undefined
              }
            >
              <TextInput
                type="number"
                step="1"
                value={stockQuantity}
                onChange={(event) => setStockQuantity(event.target.value)}
                placeholder={
                  stockType === "RESTOCK"
                    ? "Enter quantity to add"
                    : "Positive to add, negative to remove"
                }
                required
              />
            </FormField>

            <FormField label="Reason (Optional)">
              <TextAreaInput
                value={stockReason}
                onChange={(event) => setStockReason(event.target.value)}
                rows={3}
                placeholder="Enter reason for this stock movement"
              />
            </FormField>

            <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-4 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="outline"
                onClick={() => setStockProduct(null)}
                disabled={savingStock}
              >
                Cancel
              </Button>

              <Button type="submit" loading={savingStock}>
                Update Stock
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {/* --------------------------------------------------
          INVENTORY HISTORY MODAL
      -------------------------------------------------- */}

      {historyProduct && (
        <Modal title="Inventory History" onClose={closeHistory}>
          <div className="space-y-4">
            <div className="rounded-lg bg-gray-50 p-4">
              <p className="font-semibold text-[#151F30]">
                {historyProduct.name}
              </p>

              <p className="mt-1 text-sm text-gray-500">
                Current stock:{" "}
                {history?.product.stockQuantity ?? historyProduct.stockQuantity}
              </p>
            </div>

            {loadingHistory ? (
              <div className="flex justify-center py-10">
                <Loader2 className="animate-spin text-[#082B78]" />
              </div>
            ) : history?.movements.length ? (
              <div className="max-h-[400px] divide-y divide-gray-100 overflow-y-auto">
                {history.movements.map((movement, index) => (
                  <div
                    key={`${movement.createdAt}-${index}`}
                    className="flex items-start justify-between gap-3 py-4"
                  >
                    <div>
                      <p className="text-sm font-semibold text-[#151F30]">
                        {movement.type.replaceAll("_", " ")}
                      </p>

                      <p className="mt-1 text-xs text-gray-500">
                        {movement.reason || "No reason provided"}
                      </p>

                      <p className="mt-1 text-xs text-gray-400">
                        {new Date(movement.createdAt).toLocaleString("en-NG", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                          second: "2-digit",
                          hour12: true,
                        })}
                      </p>
                    </div>

                    <span
                      className={`shrink-0 text-sm font-bold ${
                        movement.quantity > 0
                          ? "text-green-600"
                          : "text-red-600"
                      }`}
                    >
                      {movement.quantity > 0 ? "+" : ""}
                      {movement.quantity}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-8 text-center text-sm text-gray-500">
                No inventory movements recorded yet.
              </div>
            )}
          </div>
        </Modal>
      )}

      {/* --------------------------------------------------
          DELETE CONFIRMATION MODAL
      -------------------------------------------------- */}

      {deletingProduct && (
        <Modal
          title="Remove Product"
          onClose={() => !deleting && setDeletingProduct(null)}
        >
          <div className="space-y-5">
            <div className="flex items-start gap-3 rounded-lg bg-red-50 p-4 text-red-700">
              <AlertCircle size={21} className="mt-0.5 shrink-0" />

              <div>
                <p className="text-sm font-semibold">
                  Are you sure you want to remove this product?
                </p>

                <p className="mt-1 text-sm">
                  "{deletingProduct.name}" will be removed from the active
                  product catalogue. Its order and inventory history will be
                  preserved.
                </p>
              </div>
            </div>

            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <Button
                variant="outline"
                onClick={() => setDeletingProduct(null)}
                disabled={deleting}
              >
                Cancel
              </Button>

              <Button
                variant="danger"
                loading={deleting}
                onClick={() => void handleDelete()}
              >
                Remove Product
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
// These are not additional shared UI components.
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
