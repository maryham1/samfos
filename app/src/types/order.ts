export type OrderStatus =
  | "PENDING_PAYMENT"
  | "PAID"
  | "PROCESSING"
  | "READY_FOR_DELIVERY"
  | "SHIPPED"
  | "OUT_FOR_DELIVERY"
  | "DELIVERED"
  | "CANCELLED";

export type PaymentStatus =
  | "PENDING"
  | "PROCESSING"
  | "SUCCESS"
  | "FAILED"
  | "REFUNDED";

export interface OrderProduct {
  productId: string;
  name: string;
  productImage: string;
  category?: string;
}

export interface OrderItem {
  id?: string;
  productId: string;
  quantity: number;
  unitPrice: number | string;
  subtotal: number | string;
  product: OrderProduct;
}

export interface OrderStatusHistory {
  id?: string;
  status: OrderStatus;
  note?: string | null;
  location?: string | null;
  createdAt: string;
}

export interface OrderPayment {
  id?: string;
  amount?: number | string;
  status?: PaymentStatus;
  reference?: string;
  paymentReference?: string;
  provider?: string;
  method?: string;
  createdAt?: string;
  [key: string]: unknown;
}

export interface Order {
  orderId: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  deliveryAddress: string;
  city: string;
  state: string;
  deliveryNote?: string | null;
  subtotal: number | string;
  deliveryFee: number | string;
  totalAmount: number | string;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  trackingToken?: string;
  items: OrderItem[];
  payments?: OrderPayment[];
  statusHistory?: OrderStatusHistory[];
  createdAt: string;
  updatedAt?: string;
}

export interface OrdersResponse {
  success: boolean;
  count: number;
  orders: Order[];
}

export interface OrderResponse {
  success: boolean;
  order: Order;
  message?: string;
}

export interface UpdateOrderStatusData {
  status: OrderStatus;
  note?: string;
  location?: string;
}

export interface CancelOrderData {
  reason?: string;
}

export interface OrderActionResponse {
  success: boolean;
  message: string;
  order?: Order;
}
