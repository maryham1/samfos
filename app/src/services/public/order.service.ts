import api from "../../lib/api";

import type {
  CreateOrderPayload,
  CreateOrderResponse,
  InitializePaymentResponse,
  PaymentMethod,
  VerifyPaymentResponse,
} from "../../types/order";

export const createOrder = (payload: CreateOrderPayload) => {
  return api.post<CreateOrderResponse>("/orders", payload);
};

export const initializePayment = (
  orderId: string,
  paymentMethod: PaymentMethod,
) => {
  return api.post<InitializePaymentResponse>("/payments/initialize", {
    orderId,
    paymentMethod,
  });
};

export const verifyPayment = (reference: string) => {
  return api.get<VerifyPaymentResponse>(
    `/payments/verify/${encodeURIComponent(reference)}`,
  );
};

// ============================================================
// TRACK ORDER USING UNIQUE TRACKING TOKEN
// ============================================================

export type TrackedOrderStatus =
  | "PENDING_PAYMENT"
  | "PAID"
  | "PROCESSING"
  | "READY_FOR_DELIVERY"
  | "SHIPPED"
  | "OUT_FOR_DELIVERY"
  | "DELIVERED"
  | "CANCELLED";

export interface TrackedOrder {
  orderNumber: string;
  customerName: string;
  deliveryAddress: string;
  city: string;
  state: string;
  subtotal: number | string;
  deliveryFee: number | string;
  totalAmount: number | string;
  paymentStatus: string;
  orderStatus: TrackedOrderStatus;
  createdAt: string;

  items: {
    quantity: number;
    unitPrice: number | string;
    subtotal: number | string;
    product: {
      productId: string;
      name: string;
      productImage: string | null;
    };
  }[];

  statusHistory: {
    status: TrackedOrderStatus;
    note: string | null;
    location: string | null;
    createdAt: string;
  }[];
}

export interface TrackOrderResponse {
  success: boolean;
  order: TrackedOrder;
}

export const getOrderByTrackingToken = (trackingToken: string) => {
  return api.get<TrackOrderResponse>(
    `/orders/track/${encodeURIComponent(trackingToken)}`,
  );
};
