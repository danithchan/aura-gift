import api from "./axios";

export interface DashboardSummary {
  totalProducts: number;
  totalCustomers: number;
  totalOrders: number;
  totalSales: number;
}

export interface DashboardStatusSummary {
  PENDING: number;
  CONFIRMED: number;
  PROCESSING: number;
  SHIPPED: number;
  DELIVERED: number;
  CANCELLED: number;
}

export interface DashboardOrderItem {
  id: number;
  quantity: number;
  price: number | string;

  product?: {
    id: number;
    name: string;
    image?: string | null;
  } | null;
}

export interface DashboardOrder {
  id: number;
  totalAmount: number | string;
  status: string;
  shippingAddress?: string | null;
  phone?: string | null;
  createdAt: string;

  user?: {
    id: number;
    name: string;
    email: string;
  } | null;

  items?: DashboardOrderItem[];
}

export interface DashboardStats {
  summary: DashboardSummary;
  statusSummary: DashboardStatusSummary;
  recentOrders: DashboardOrder[];
}

export const getDashboardStats =
  async (): Promise<DashboardStats> => {
    const response = await api.get(
      "/dashboard/stats"
    );

    return response.data;
  };