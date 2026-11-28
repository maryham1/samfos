import api from "../../lib/api";

export interface DashboardStatsResponse {
  success: boolean;
  dashboard: {
    products: {
      total: number;
      published: number;
      lowStock: number;
      outOfStock: number;
    };

    advertisements: {
      total: number;
    };

    orders: {
      total: number;
      today: number;
      pending: number;
      processing: number;
      delivered: number;
      cancelled: number;
    };

    sales: {
      totalRevenue: string;
      revenueToday: string;
      productsSold: number;
      productsSoldToday: number;
    };

    recentOrders: {
      orderId: string;
      orderNumber: string;
      customerName: string;
      totalAmount: string;
      paymentStatus: string;
      orderStatus: string;
      numberOfItems: number;
      createdAt: string;
    }[];
  };
}

export async function getDashboardStats(): Promise<DashboardStatsResponse> {
  return api.get<DashboardStatsResponse>("/dashboard");
}
