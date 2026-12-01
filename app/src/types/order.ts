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

export type PaymentMethod = "CARD" | "BANK_TRANSFER";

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
  method?: PaymentMethod | string;
  paymentMethod?: PaymentMethod;
  bankName?: string | null;
  accountName?: string | null;
  accountNumber?: string | null;
  accountExpiresAt?: string | null;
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

export interface CreateOrderItem {
  productId: string;
  quantity: number;
}

export interface CreateOrderPayload {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  deliveryAddress: string;
  city: string;
  state: string;
  deliveryNote?: string;
  items: CreateOrderItem[];
}

export interface CreatedOrder {
  orderId: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  subtotal: number;
  deliveryFee: number;
  totalAmount: number;
  paymentStatus: string;
  orderStatus: string;
  items: Array<{
    id: string;
    productId: string;
    quantity: number;
    unitPrice: number;
    subtotal: number;
    product?: {
      productId: string;
      name: string;
      productImage: string;
      category: string;
    };
  }>;
  createdAt: string;
}

export interface CreateOrderResponse {
  success: boolean;
  message: string;
  order: CreatedOrder;
  trackingToken: string;
}

export interface BankTransferDetails {
  reference: string;
  paymentMethod: "BANK_TRANSFER";
  status: PaymentStatus;
  amount: number;
  currency: string;
  bankName: string;
  accountName: string | null;
  accountNumber: string;
  accountExpiresAt: string | null;
  displayText?: string;
}

export interface CardPaymentDetails {
  reference: string;
  paymentMethod: "CARD";
  authorizationUrl?: string;
  accessCode: string;
  status?: PaymentStatus;
}

export interface InitializePaymentResponse {
  success: boolean;
  message: string;
  payment: CardPaymentDetails | BankTransferDetails;
}

export interface VerifyPaymentResponse {
  success: boolean;
  message: string;
  processing?: boolean;
  paymentStatus?: PaymentStatus;
  requiresRefund?: boolean;
  order?: {
    orderId: string;
    orderNumber: string;
    customerName: string;
    customerEmail: string;
    totalAmount: number | string;
    paymentStatus: PaymentStatus;
    orderStatus: OrderStatus;
    trackingToken: string;
  };
}
