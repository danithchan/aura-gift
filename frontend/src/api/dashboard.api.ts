import api from "./axios";

const DASHBOARD_STATS_CACHE_MS = 15 * 1000;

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

let dashboardStatsCache:
  | {
      expiresAt: number;
      promise: Promise<DashboardStats>;
    }
  | null = null;

export const invalidateDashboardStatsCache = () => {
  dashboardStatsCache = null;
};

export const getDashboardStats = (
  signal?: AbortSignal
): Promise<DashboardStats> => {
  const now = Date.now();

  if (
    dashboardStatsCache &&
    (dashboardStatsCache.expiresAt === 0 ||
      dashboardStatsCache.expiresAt > now)
  ) {
    return dashboardStatsCache.promise;
  }

  const promise = api
    .get<DashboardStats>("/dashboard/stats", { signal })
    .then((response) => response.data)
    .then((data) => {
      if (dashboardStatsCache?.promise === promise) {
        dashboardStatsCache.expiresAt =
          Date.now() + DASHBOARD_STATS_CACHE_MS;
      }

      return data;
    })
    .catch((error: unknown) => {
      if (dashboardStatsCache?.promise === promise) {
        dashboardStatsCache = null;
      }

      throw error;
    });

  dashboardStatsCache = {
    expiresAt: 0,
    promise,
  };

  return promise;
};