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
  Search,
  Filter,
  ShoppingBag,
  Clock,
  CreditCard,
  PackageCheck,
  Truck,
  Eye,
  X,
  RefreshCw,
  Loader2,
  CheckCircle2,
  AlertCircle,
  MapPin,
  Phone,
  Mail,
  CalendarDays,
  ClipboardList,
  Ban,
  Trash2,
} from "lucide-react";

import { ApiError } from "@/app/src/lib/api";

import {
  getAdminOrders,
  getAdminOrderById,
  updateOrderStatus,
  cancelOrder,
  deleteDeliveredOrder,
} from "@/app/src/services/admin/order.service";

import type { Order, OrderStatus, PaymentStatus } from "@/app/src/types/order";

import DataTable, { type TableColumn } from "@/app/_components/ui/DataTable";

import Button from "@/app/_components/ui/Button";

import {
  SelectInput,
  TextInput,
  TextAreaInput,
  FormField,
} from "@/app/_components/ui/FormFields";

// --------------------------------------------------
// CONSTANTS
// --------------------------------------------------

const orderStatuses: {
  value: OrderStatus;
  label: string;
}[] = [
  { value: "PENDING_PAYMENT", label: "Pending Payment" },
  { value: "PAID", label: "Paid" },
  { value: "PROCESSING", label: "Processing" },
  { value: "READY_FOR_DELIVERY", label: "Ready for Delivery" },
  { value: "SHIPPED", label: "Shipped" },
  { value: "OUT_FOR_DELIVERY", label: "Out for Delivery" },
  { value: "DELIVERED", label: "Delivered" },
  { value: "CANCELLED", label: "Cancelled" },
];

const paymentStatuses: {
  value: PaymentStatus;
  label: string;
}[] = [
  { value: "PENDING", label: "Pending" },
  { value: "PROCESSING", label: "Processing" },
  { value: "SUCCESS", label: "Successful" },
  { value: "FAILED", label: "Failed" },
  { value: "REFUNDED", label: "Refunded" },
];

// PAID is deliberately excluded because payment verification
// should determine this status, not a manual admin update.
const editableStatuses: {
  value: OrderStatus;
  label: string;
}[] = [
  { value: "PROCESSING", label: "Processing" },
  { value: "READY_FOR_DELIVERY", label: "Ready for Delivery" },
  { value: "SHIPPED", label: "Shipped" },
  { value: "OUT_FOR_DELIVERY", label: "Out for Delivery" },
  { value: "DELIVERED", label: "Delivered" },
];

// --------------------------------------------------
// TYPES
// --------------------------------------------------

type StatusFormState = {
  status: OrderStatus | "";
  note: string;
  location: string;
};

// --------------------------------------------------
// HELPERS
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

function formatDateTime(date: string) {
  return new Date(date).toLocaleString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

function getErrorMessage(error: unknown) {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error) return error.message;

  return "Something went wrong. Please try again.";
}

function statusLabel(status: string) {
  return status
    .split("_")
    .map((word) => word.charAt(0) + word.slice(1).toLowerCase())
    .join(" ");
}

function getOrderStatusType(
  status: OrderStatus,
): "success" | "warning" | "danger" | "info" {
  if (status === "DELIVERED") return "success";

  if (status === "CANCELLED") {
    return "danger";
  }

  if (status === "PENDING_PAYMENT" || status === "READY_FOR_DELIVERY") {
    return "warning";
  }

  return "info";
}

function getPaymentStatusType(
  status: PaymentStatus,
): "success" | "warning" | "danger" | "info" {
  if (status === "SUCCESS") return "success";

  if (status === "FAILED" || status === "REFUNDED") {
    return "danger";
  }

  if (status === "PENDING") return "warning";

  return "info";
}

// --------------------------------------------------
// MAIN ORDERS PAGE
// --------------------------------------------------

export default function OrdersPage() {
  // Orders
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  // Feedback
  const [pageError, setPageError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // Search and filters
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [paymentFilter, setPaymentFilter] = useState("ALL");

  // Order details
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [loadingOrder, setLoadingOrder] = useState(false);

  // Update status
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [statusForm, setStatusForm] = useState<StatusFormState>({
    status: "",
    note: "",
    location: "",
  });
  const [statusError, setStatusError] = useState("");
  const [updatingStatus, setUpdatingStatus] = useState(false);

  // Cancel order
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  const [cancelError, setCancelError] = useState("");
  const [cancelling, setCancelling] = useState(false);

  // Delete order
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deletingOrder, setDeletingOrder] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  // --------------------------------------------------
  // LOAD ORDERS
  // --------------------------------------------------

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setPageError("");

    try {
      const response = await getAdminOrders();

      setOrders(response.orders ?? []);
    } catch (error) {
      setPageError(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadOrders();
  }, [loadOrders]);

  // --------------------------------------------------
  // FILTER ORDERS
  // --------------------------------------------------

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const searchValue = search.trim().toLowerCase();

      const matchesSearch =
        !searchValue ||
        order.orderNumber.toLowerCase().includes(searchValue) ||
        order.customerName.toLowerCase().includes(searchValue) ||
        order.customerEmail.toLowerCase().includes(searchValue) ||
        order.customerPhone.toLowerCase().includes(searchValue);

      const matchesStatus =
        statusFilter === "ALL" || order.orderStatus === statusFilter;

      const matchesPayment =
        paymentFilter === "ALL" || order.paymentStatus === paymentFilter;

      return matchesSearch && matchesStatus && matchesPayment;
    });
  }, [orders, search, statusFilter, paymentFilter]);

  // --------------------------------------------------
  // STATISTICS
  // --------------------------------------------------

  const stats = useMemo(
    () => ({
      total: orders.length,

      pending: orders.filter((order) => order.orderStatus === "PENDING_PAYMENT")
        .length,

      paid: orders.filter((order) => order.paymentStatus === "SUCCESS").length,

      processing: orders.filter(
        (order) =>
          order.orderStatus === "PROCESSING" ||
          order.orderStatus === "READY_FOR_DELIVERY",
      ).length,

      delivered: orders.filter((order) => order.orderStatus === "DELIVERED")
        .length,

      cancelled: orders.filter((order) => order.orderStatus === "CANCELLED")
        .length,
    }),
    [orders],
  );

  // --------------------------------------------------
  // OPEN ORDER DETAILS
  // --------------------------------------------------

  async function openOrderDetails(order: Order) {
    setSelectedOrder(order);
    setLoadingOrder(true);
    setPageError("");

    try {
      const response = await getAdminOrderById(order.orderId);

      setSelectedOrder(response.order);
    } catch (error) {
      setPageError(getErrorMessage(error));
      setSelectedOrder(null);
    } finally {
      setLoadingOrder(false);
    }
  }

  function closeOrderDetails() {
    setSelectedOrder(null);
    setLoadingOrder(false);
  }

  // --------------------------------------------------
  // OPEN STATUS MODAL
  // --------------------------------------------------

  function openStatusModal() {
    if (
      !selectedOrder ||
      selectedOrder.orderStatus === "PENDING_PAYMENT" ||
      selectedOrder.orderStatus === "DELIVERED" ||
      selectedOrder.orderStatus === "CANCELLED"
    ) {
      return;
    }

    setStatusForm({
      status: "",
      note: "",
      location: "",
    });

    setStatusError("");
    setShowStatusModal(true);
  }

  // --------------------------------------------------
  // UPDATE ORDER STATUS
  // --------------------------------------------------

  async function handleStatusUpdate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!selectedOrder) return;

    if (
      selectedOrder.orderStatus === "PENDING_PAYMENT" ||
      selectedOrder.orderStatus === "DELIVERED" ||
      selectedOrder.orderStatus === "CANCELLED"
    ) {
      setStatusError("This order cannot be updated from its current status.");
      return;
    }

    setStatusError("");

    if (!statusForm.status) {
      setStatusError("Please select an order status.");
      return;
    }

    if (statusForm.status === selectedOrder.orderStatus) {
      setStatusError("Please select a different order status.");
      return;
    }

    setUpdatingStatus(true);

    try {
      await updateOrderStatus(selectedOrder.orderId, {
        status: statusForm.status,
        note: statusForm.note.trim() || undefined,
        location: statusForm.location.trim() || undefined,
      });

      setShowStatusModal(false);

      setSuccessMessage(
        statusForm.status === "DELIVERED"
          ? "Order marked as delivered. The delivery notification has been requested."
          : "Order status updated successfully.",
      );

      const response = await getAdminOrderById(selectedOrder.orderId);

      setSelectedOrder(response.order);

      await loadOrders();
    } catch (error) {
      setStatusError(getErrorMessage(error));
    } finally {
      setUpdatingStatus(false);
    }
  }

  // --------------------------------------------------
  // OPEN CANCEL MODAL
  // --------------------------------------------------

  function openCancelModal() {
    if (!selectedOrder) return;

    if (
      selectedOrder.orderStatus === "DELIVERED" ||
      selectedOrder.orderStatus === "CANCELLED" ||
      selectedOrder.paymentStatus === "SUCCESS"
    ) {
      return;
    }

    setCancelReason("");
    setCancelError("");
    setShowCancelModal(true);
  }

  // --------------------------------------------------
  // CANCEL ORDER
  // --------------------------------------------------

  async function handleCancelOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!selectedOrder) return;

    setCancelError("");
    setCancelling(true);

    try {
      await cancelOrder(selectedOrder.orderId, {
        reason: cancelReason.trim() || undefined,
      });

      setShowCancelModal(false);
      setSuccessMessage("Order cancelled successfully.");

      const response = await getAdminOrderById(selectedOrder.orderId);

      setSelectedOrder(response.order);

      await loadOrders();
    } catch (error) {
      setCancelError(getErrorMessage(error));
    } finally {
      setCancelling(false);
    }
  }

  // --------------------------------------------------
  // DELETE DELIVERED OR CANCELLED ORDER
  // --------------------------------------------------

  function openDeleteModal() {
    if (
      !selectedOrder ||
      !["DELIVERED", "CANCELLED"].includes(selectedOrder.orderStatus)
    ) {
      return;
    }

    setDeleteError("");
    setShowDeleteModal(true);
  }

  async function handleDeleteOrder() {
    if (!selectedOrder) return;

    if (!["DELIVERED", "CANCELLED"].includes(selectedOrder.orderStatus)) {
      setDeleteError("Only delivered or cancelled orders can be deleted.");
      return;
    }

    setDeleteError("");
    setDeletingOrder(true);

    try {
      const orderNumber = selectedOrder.orderNumber;

      await deleteDeliveredOrder(selectedOrder.orderId);

      setShowDeleteModal(false);
      setSelectedOrder(null);

      setSuccessMessage(`Order ${orderNumber} deleted successfully.`);

      await loadOrders();
    } catch (error) {
      setDeleteError(getErrorMessage(error));
    } finally {
      setDeletingOrder(false);
    }
  }

  // --------------------------------------------------
  // ORDER TABLE COLUMNS
  // --------------------------------------------------

  const orderColumns: TableColumn<Order>[] = [
    {
      header: "Order",
      className: "min-w-44",
      render: (order) => (
        <div>
          <p className="text-sm font-semibold text-[#151F30]">
            {order.orderNumber}
          </p>

          <p className="mt-1 text-xs text-gray-400">
            {formatDate(order.createdAt)}
          </p>
        </div>
      ),
    },
    {
      header: "Customer",
      className: "min-w-48",
      render: (order) => (
        <div>
          <p className="text-sm font-medium text-gray-700">
            {order.customerName}
          </p>

          <p className="mt-1 truncate text-xs text-gray-400">
            {order.customerEmail}
          </p>
        </div>
      ),
    },
    {
      header: "Items",
      render: (order) => (
        <span className="text-sm text-gray-600">
          {order.items.reduce((total, item) => total + item.quantity, 0)}{" "}
          item(s)
        </span>
      ),
    },
    {
      header: "Total",
      render: (order) => (
        <span className="whitespace-nowrap text-sm font-semibold text-[#151F30]">
          {formatPrice(order.totalAmount)}
        </span>
      ),
    },
    {
      header: "Payment",
      render: (order) => (
        <StatusBadge
          label={statusLabel(order.paymentStatus)}
          type={getPaymentStatusType(order.paymentStatus)}
        />
      ),
    },
    {
      header: "Order Status",
      render: (order) => (
        <StatusBadge
          label={statusLabel(order.orderStatus)}
          type={getOrderStatusType(order.orderStatus)}
        />
      ),
    },
    {
      header: "Actions",
      headerClassName: "text-right",
      className: "text-right",
      render: (order) => (
        <div className="flex justify-end">
          <ActionButton
            title="View order details"
            onClick={() => void openOrderDetails(order)}
          >
            <Eye size={16} />
          </ActionButton>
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
            <h1 className="text-2xl font-bold text-[#151F30]">Orders</h1>

            <p className="mt-1 text-sm text-gray-500">
              Manage customer orders, payments and delivery progress.
            </p>
          </div>

          <Button
            variant="outline"
            onClick={() => void loadOrders()}
            disabled={loading}
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            Refresh
          </Button>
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

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <StatCard
            title="Total Orders"
            value={stats.total}
            icon={<ShoppingBag size={21} />}
            loading={loading}
          />

          <StatCard
            title="Pending Payment"
            value={stats.pending}
            icon={<Clock size={21} />}
            loading={loading}
          />

          <StatCard
            title="Paid Orders"
            value={stats.paid}
            icon={<CreditCard size={21} />}
            loading={loading}
          />

          <StatCard
            title="Processing"
            value={stats.processing}
            icon={<PackageCheck size={21} />}
            loading={loading}
          />

          <StatCard
            title="Delivered"
            value={stats.delivered}
            icon={<Truck size={21} />}
            loading={loading}
          />

          <StatCard
            title="Cancelled"
            value={stats.cancelled}
            icon={<Ban size={21} />}
            loading={loading}
          />
        </div>

        {/* ORDERS TABLE */}

        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          {/* TABLE HEADER AND FILTERS */}

          <div className="flex flex-col gap-4 border-b border-gray-100 p-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="font-semibold text-[#151F30]">Order List</h2>

              <p className="mt-1 text-xs text-gray-500">
                {filteredOrders.length} order(s) found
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
                  placeholder="Search orders or customers..."
                  className="pl-10 sm:w-64"
                />
              </div>

              {/* ORDER STATUS FILTER */}

              <div className="relative">
                <Filter
                  size={16}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <SelectInput
                  value={statusFilter}
                  onChange={(event) => setStatusFilter(event.target.value)}
                  className="appearance-none pl-9 pr-8 sm:w-48"
                >
                  <option value="ALL">All Order Statuses</option>

                  {orderStatuses.map((status) => (
                    <option key={status.value} value={status.value}>
                      {status.label}
                    </option>
                  ))}
                </SelectInput>
              </div>

              {/* PAYMENT FILTER */}

              <SelectInput
                value={paymentFilter}
                onChange={(event) => setPaymentFilter(event.target.value)}
                className="sm:w-44"
              >
                <option value="ALL">All Payments</option>

                {paymentStatuses.map((status) => (
                  <option key={status.value} value={status.value}>
                    {status.label}
                  </option>
                ))}
              </SelectInput>
            </div>
          </div>

          {/* DESKTOP TABLE */}

          <div className="hidden lg:block">
            <DataTable
              columns={orderColumns}
              data={filteredOrders}
              getRowKey={(order) => order.orderId}
              loading={loading}
              emptyMessage={
                orders.length === 0
                  ? "No customer orders have been received yet."
                  : "No orders match your search or filters."
              }
            />
          </div>

          {/* MOBILE ORDER CARDS */}

          <div className="divide-y divide-gray-100 lg:hidden">
            {loading ? (
              <div className="flex min-h-64 items-center justify-center">
                <Loader2 size={30} className="animate-spin text-[#082B78]" />
              </div>
            ) : filteredOrders.length === 0 ? (
              <div className="flex min-h-72 flex-col items-center justify-center px-5 text-center">
                <div className="mb-4 rounded-full bg-gray-100 p-4 text-gray-400">
                  <ShoppingBag size={28} />
                </div>

                <h3 className="font-semibold text-[#151F30]">
                  No orders found
                </h3>

                <p className="mt-1 max-w-sm text-sm text-gray-500">
                  {orders.length === 0
                    ? "Customer orders will appear here when they are placed."
                    : "Try changing your search or filters."}
                </p>
              </div>
            ) : (
              filteredOrders.map((order) => (
                <div key={order.orderId} className="space-y-4 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-[#151F30]">
                        {order.orderNumber}
                      </p>

                      <p className="mt-1 text-xs text-gray-400">
                        {formatDate(order.createdAt)}
                      </p>
                    </div>

                    <p className="whitespace-nowrap text-sm font-bold text-[#082B78]">
                      {formatPrice(order.totalAmount)}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm font-medium text-gray-700">
                      {order.customerName}
                    </p>

                    <p className="mt-1 text-xs text-gray-500">
                      {order.customerEmail}
                    </p>

                    <p className="mt-1 text-xs text-gray-500">
                      {order.items.reduce(
                        (total, item) => total + item.quantity,
                        0,
                      )}{" "}
                      item(s)
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <StatusBadge
                      label={statusLabel(order.paymentStatus)}
                      type={getPaymentStatusType(order.paymentStatus)}
                    />

                    <StatusBadge
                      label={statusLabel(order.orderStatus)}
                      type={getOrderStatusType(order.orderStatus)}
                    />
                  </div>

                  <div className="border-t border-gray-100 pt-3">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => void openOrderDetails(order)}
                    >
                      <Eye size={14} />
                      View Order
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* --------------------------------------------------
          ORDER DETAILS MODAL
      -------------------------------------------------- */}

      {selectedOrder && (
        <Modal
          title="Order Details"
          onClose={closeOrderDetails}
          maxWidth="max-w-3xl"
        >
          {loadingOrder ? (
            <div className="flex min-h-64 items-center justify-center">
              <Loader2 size={30} className="animate-spin text-[#082B78]" />
            </div>
          ) : (
            <div className="space-y-6">
              {/* ORDER HEADER */}

              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                <div>
                  <p className="text-xs text-gray-500">Order Number</p>

                  <h3 className="mt-1 text-lg font-bold text-[#151F30]">
                    {selectedOrder.orderNumber}
                  </h3>

                  <p className="mt-1 text-xs text-gray-400">
                    Placed {formatDateTime(selectedOrder.createdAt)}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <StatusBadge
                    label={statusLabel(selectedOrder.paymentStatus)}
                    type={getPaymentStatusType(selectedOrder.paymentStatus)}
                  />

                  <StatusBadge
                    label={statusLabel(selectedOrder.orderStatus)}
                    type={getOrderStatusType(selectedOrder.orderStatus)}
                  />
                </div>
              </div>

              {/* CUSTOMER AND DELIVERY */}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-gray-200 p-4">
                  <h4 className="mb-4 text-sm font-semibold text-[#151F30]">
                    Customer Information
                  </h4>

                  <div className="space-y-3">
                    <DetailRow
                      icon={<ShoppingBag size={16} />}
                      label="Name"
                      value={selectedOrder.customerName}
                    />

                    <DetailRow
                      icon={<Mail size={16} />}
                      label="Email"
                      value={selectedOrder.customerEmail}
                    />

                    <DetailRow
                      icon={<Phone size={16} />}
                      label="Phone"
                      value={selectedOrder.customerPhone}
                    />
                  </div>
                </div>

                <div className="rounded-xl border border-gray-200 p-4">
                  <h4 className="mb-4 text-sm font-semibold text-[#151F30]">
                    Delivery Information
                  </h4>

                  <div className="space-y-3">
                    <DetailRow
                      icon={<MapPin size={16} />}
                      label="Address"
                      value={selectedOrder.deliveryAddress}
                    />

                    <DetailRow
                      icon={<MapPin size={16} />}
                      label="City"
                      value={selectedOrder.city}
                    />

                    <DetailRow
                      icon={<MapPin size={16} />}
                      label="State"
                      value={selectedOrder.state}
                    />
                  </div>

                  {selectedOrder.deliveryNote && (
                    <div className="mt-4 border-t border-gray-100 pt-3">
                      <p className="text-xs text-gray-400">Delivery Note</p>

                      <p className="mt-1 text-sm text-gray-700">
                        {selectedOrder.deliveryNote}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* ORDER ITEMS */}

              <div className="overflow-hidden rounded-xl border border-gray-200">
                <div className="border-b border-gray-100 p-4">
                  <h4 className="font-semibold text-[#151F30]">
                    Ordered Products
                  </h4>

                  <p className="mt-1 text-xs text-gray-500">
                    {selectedOrder.items.length} product type(s)
                  </p>
                </div>

                <div className="divide-y divide-gray-100">
                  {selectedOrder.items.map((item, index) => (
                    <div
                      key={item.id ?? `${item.productId}-${index}`}
                      className="flex items-center gap-3 p-4"
                    >
                      <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-gray-100">
                        {item.product?.productImage && (
                          <Image
                            src={item.product.productImage}
                            alt={item.product.name}
                            fill
                            unoptimized
                            sizes="56px"
                            className="object-cover"
                          />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-[#151F30]">
                          {item.product?.name ?? "Product"}
                        </p>

                        <p className="mt-1 text-xs text-gray-500">
                          Quantity: {item.quantity}
                        </p>

                        <p className="mt-1 text-xs text-gray-500">
                          Unit price: {formatPrice(item.unitPrice)}
                        </p>
                      </div>

                      <p className="whitespace-nowrap text-sm font-semibold text-[#151F30]">
                        {formatPrice(item.subtotal)}
                      </p>
                    </div>
                  ))}
                </div>

                {/* ORDER TOTALS */}

                <div className="space-y-2 border-t border-gray-100 bg-gray-50 p-4">
                  <SummaryRow
                    label="Subtotal"
                    value={formatPrice(selectedOrder.subtotal)}
                  />

                  <SummaryRow
                    label="Delivery Fee"
                    value={formatPrice(selectedOrder.deliveryFee)}
                  />

                  <div className="flex items-center justify-between border-t border-gray-200 pt-3">
                    <span className="font-semibold text-[#151F30]">
                      Total Amount
                    </span>

                    <span className="text-lg font-bold text-[#082B78]">
                      {formatPrice(selectedOrder.totalAmount)}
                    </span>
                  </div>
                </div>
              </div>

              {/* PAYMENT INFORMATION */}

              <div className="rounded-xl border border-gray-200 p-4">
                <h4 className="mb-3 font-semibold text-[#151F30]">
                  Payment Information
                </h4>

                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm text-gray-500">Payment Status</span>

                  <StatusBadge
                    label={statusLabel(selectedOrder.paymentStatus)}
                    type={getPaymentStatusType(selectedOrder.paymentStatus)}
                  />
                </div>

                {selectedOrder.payments?.length ? (
                  <div className="mt-4 space-y-3 border-t border-gray-100 pt-3">
                    {selectedOrder.payments.map((payment, index) => (
                      <div
                        key={payment.id ?? index}
                        className="flex items-center justify-between gap-3 text-sm"
                      >
                        <div>
                          <p className="font-medium text-gray-700">
                            {payment.method ??
                              payment.provider ??
                              "Payment record"}
                          </p>

                          {payment.createdAt && (
                            <p className="mt-1 text-xs text-gray-400">
                              {formatDateTime(payment.createdAt)}
                            </p>
                          )}
                        </div>

                        {payment.amount !== undefined && (
                          <p className="font-semibold text-[#151F30]">
                            {formatPrice(payment.amount)}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="mt-2 text-xs text-gray-400">
                    No payment records are available for this order.
                  </p>
                )}
              </div>

              {/* ORDER STATUS HISTORY */}

              <div className="rounded-xl border border-gray-200 p-4">
                <div className="mb-4 flex items-center gap-2">
                  <ClipboardList size={18} className="text-[#082B78]" />

                  <h4 className="font-semibold text-[#151F30]">
                    Order Status History
                  </h4>
                </div>

                {selectedOrder.statusHistory?.length ? (
                  <div className="space-y-4">
                    {selectedOrder.statusHistory.map((history, index) => (
                      <div
                        key={history.id ?? `${history.createdAt}-${index}`}
                        className="relative flex gap-3"
                      >
                        <div className="flex flex-col items-center">
                          <span className="mt-1 h-2.5 w-2.5 rounded-full bg-[#3459E6]" />

                          {index !==
                            selectedOrder.statusHistory!.length - 1 && (
                            <span className="mt-1 h-full w-px bg-gray-200" />
                          )}
                        </div>

                        <div className="min-w-0 flex-1 pb-2">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="text-sm font-semibold text-[#151F30]">
                              {statusLabel(history.status)}
                            </p>

                            <span className="text-xs text-gray-400">
                              {formatDateTime(history.createdAt)}
                            </span>
                          </div>

                          {history.note && (
                            <p className="mt-1 text-sm text-gray-500">
                              {history.note}
                            </p>
                          )}

                          {history.location && (
                            <p className="mt-1 flex items-center gap-1 text-xs text-gray-400">
                              <MapPin size={12} />
                              {history.location}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-gray-400">
                    No status history is available.
                  </p>
                )}
              </div>

              {/* ORDER ACTIONS */}

              <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  {selectedOrder.orderStatus !== "DELIVERED" &&
                    selectedOrder.orderStatus !== "CANCELLED" &&
                    selectedOrder.paymentStatus !== "SUCCESS" && (
                      <Button variant="danger" onClick={openCancelModal}>
                        <Ban size={15} />
                        Cancel Order
                      </Button>
                    )}
                </div>

                <div className="flex flex-col gap-3 sm:flex-row">
                  {["DELIVERED", "CANCELLED"].includes(
                    selectedOrder.orderStatus,
                  ) ? (
                    <Button variant="danger" onClick={openDeleteModal}>
                      <Trash2 size={15} />
                      Delete Order
                    </Button>
                  ) : selectedOrder.orderStatus !== "PENDING_PAYMENT" ? (
                    <Button onClick={openStatusModal}>
                      Update Order Status
                    </Button>
                  ) : null}
                </div>
              </div>
            </div>
          )}
        </Modal>
      )}

      {/* --------------------------------------------------
          UPDATE STATUS MODAL
      -------------------------------------------------- */}

      {showStatusModal && selectedOrder && (
        <Modal
          title="Update Order Status"
          onClose={() => !updatingStatus && setShowStatusModal(false)}
        >
          <form onSubmit={handleStatusUpdate} noValidate className="space-y-5">
            {statusError && <FormError message={statusError} />}

            <div className="rounded-lg bg-gray-50 p-4">
              <p className="text-sm font-semibold text-[#151F30]">
                {selectedOrder.orderNumber}
              </p>

              <p className="mt-1 text-xs text-gray-500">
                Current status: {statusLabel(selectedOrder.orderStatus)}
              </p>
            </div>

            <FormField label="New Order Status" required>
              <SelectInput
                value={statusForm.status}
                onChange={(event) =>
                  setStatusForm({
                    ...statusForm,
                    status: event.target.value as OrderStatus | "",
                  })
                }
              >
                <option value="">Select order status</option>

                {editableStatuses.map((status) => (
                  <option
                    key={status.value}
                    value={status.value}
                    disabled={status.value === selectedOrder.orderStatus}
                  >
                    {status.label}
                  </option>
                ))}
              </SelectInput>
            </FormField>

            <FormField
              label="Location (Optional)"
              hint="Useful when an order is shipped or out for delivery."
            >
              <TextInput
                value={statusForm.location}
                onChange={(event) =>
                  setStatusForm({
                    ...statusForm,
                    location: event.target.value,
                  })
                }
                placeholder="e.g. Ikeja, Lagos"
              />
            </FormField>

            <FormField
              label="Update Note (Optional)"
              hint="This note will be included in the order status history."
            >
              <TextAreaInput
                value={statusForm.note}
                onChange={(event) =>
                  setStatusForm({
                    ...statusForm,
                    note: event.target.value,
                  })
                }
                rows={3}
                placeholder="Enter an update about this order..."
              />
            </FormField>

            <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-4 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowStatusModal(false)}
                disabled={updatingStatus}
              >
                Cancel
              </Button>

              <Button type="submit" loading={updatingStatus}>
                Update Status
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {/* --------------------------------------------------
          CANCEL ORDER MODAL
      -------------------------------------------------- */}

      {showCancelModal && selectedOrder && (
        <Modal
          title="Cancel Order"
          onClose={() => !cancelling && setShowCancelModal(false)}
        >
          <form onSubmit={handleCancelOrder} noValidate className="space-y-5">
            {cancelError && <FormError message={cancelError} />}

            <div className="flex items-start gap-3 rounded-lg bg-red-50 p-4 text-red-700">
              <AlertCircle size={21} className="mt-0.5 shrink-0" />

              <div>
                <p className="text-sm font-semibold">
                  Are you sure you want to cancel this order?
                </p>

                <p className="mt-1 text-sm">
                  Order {selectedOrder.orderNumber} will be marked as cancelled.
                  This action cannot be reversed through this endpoint.
                </p>
              </div>
            </div>

            <FormField
              label="Cancellation Reason (Optional)"
              hint="This reason will be saved in the order status history."
            >
              <TextAreaInput
                value={cancelReason}
                onChange={(event) => setCancelReason(event.target.value)}
                rows={3}
                placeholder="Enter the reason for cancellation..."
              />
            </FormField>

            <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-4 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowCancelModal(false)}
                disabled={cancelling}
              >
                Go Back
              </Button>

              <Button type="submit" variant="danger" loading={cancelling}>
                Confirm Cancellation
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {/* --------------------------------------------------
          DELETE ORDER MODAL
      -------------------------------------------------- */}

      {showDeleteModal && selectedOrder && (
        <Modal
          title="Delete Order"
          onClose={() => !deletingOrder && setShowDeleteModal(false)}
        >
          <div className="space-y-5">
            {deleteError && <FormError message={deleteError} />}

            <div className="flex items-start gap-3 rounded-lg bg-red-50 p-4 text-red-700">
              <AlertCircle size={21} className="mt-0.5 shrink-0" />

              <div>
                <p className="text-sm font-semibold">
                  Are you sure you want to delete this order?
                </p>

                <p className="mt-1 text-sm">
                  Order {selectedOrder.orderNumber} is currently{" "}
                  {statusLabel(selectedOrder.orderStatus).toLowerCase()}.
                  Deleting it will permanently remove the order and its
                  associated items, payment records and status history.
                </p>
              </div>
            </div>

            <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-4 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowDeleteModal(false)}
                disabled={deletingOrder}
              >
                Go Back
              </Button>

              <Button
                type="button"
                variant="danger"
                loading={deletingOrder}
                onClick={() => void handleDeleteOrder()}
              >
                <Trash2 size={15} />
                Confirm Delete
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
  type: "success" | "warning" | "danger" | "info";
}) {
  const styles = {
    success: "bg-green-50 text-green-700",
    warning: "bg-amber-50 text-amber-700",
    danger: "bg-red-50 text-red-700",
    info: "bg-blue-50 text-blue-700",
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
}: {
  children: ReactNode;
  title: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      onClick={onClick}
      className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 hover:text-[#082B78]"
    >
      {children}
    </button>
  );
}

function DetailRow({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-2">
      <span className="mt-0.5 text-gray-400">{icon}</span>

      <div className="min-w-0">
        <p className="text-xs text-gray-400">{label}</p>

        <p className="break-words text-sm text-gray-700">{value}</p>
      </div>
    </div>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3 text-sm">
      <span className="text-gray-500">{label}</span>

      <span className="font-medium text-gray-700">{value}</span>
    </div>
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
  maxWidth = "max-w-xl",
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
  maxWidth?: string;
}) {
  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/50 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className={`my-auto w-full ${maxWidth} overflow-hidden rounded-2xl bg-white shadow-2xl`}
      >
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
