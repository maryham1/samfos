import api from "@/app/src/lib/api";

import type {
  OrdersResponse,
  OrderResponse,
  OrderActionResponse,
  UpdateOrderStatusData,
  CancelOrderData,
} from "@/app/src/types/order";

export interface GetAdminOrdersParams {
  status?: string;
  paymentStatus?: string;
}

export async function getAdminOrders(
  params: GetAdminOrdersParams = {},
): Promise<OrdersResponse> {
  const searchParams = new URLSearchParams();

  if (params.status) {
    searchParams.append("status", params.status);
  }

  if (params.paymentStatus) {
    searchParams.append("paymentStatus", params.paymentStatus);
  }

  const query = searchParams.toString();

  return api.get<OrdersResponse>(`/orders/admin${query ? `?${query}` : ""}`);
}

export async function getAdminOrderById(
  orderId: string,
): Promise<OrderResponse> {
  return api.get<OrderResponse>(`/orders/admin/${orderId}`);
}

export async function updateOrderStatus(
  orderId: string,
  data: UpdateOrderStatusData,
): Promise<OrderActionResponse> {
  return api.patch<OrderActionResponse>(
    `/orders/admin/${orderId}/status`,
    data,
  );
}

export async function cancelOrder(
  orderId: string,
  data: CancelOrderData = {},
): Promise<OrderActionResponse> {
  return api.patch<OrderActionResponse>(
    `/orders/admin/${orderId}/cancel`,
    data,
  );
}

export async function deleteDeliveredOrder(
  orderId: string,
): Promise<OrderActionResponse> {
  return api.delete<OrderActionResponse>(`/orders/admin/${orderId}`);
}
