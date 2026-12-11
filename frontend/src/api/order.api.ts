import api from "./axios";
import { invalidateDashboardStatsCache } from "./dashboard.api";
import type {
  PaginatedResponse,
  PaginationParams,
} from "./pagination";

export const createOrder = async (
  shippingAddress: string,
  phone: string,
  paymentMethod: "COD" | "ABA" = "COD",
  deliveryArea: "PHNOM_PENH" | "PROVINCE" = "PHNOM_PENH"
) => {
  const response = await api.post("/orders", {
    shippingAddress,
    phone,
    paymentMethod,
    deliveryArea,
  });

  invalidateDashboardStatsCache();
  return response.data;
};

export function getMyOrders<T>(
  signal: AbortSignal | undefined,
  pagination: PaginationParams,
): Promise<PaginatedResponse<T>>;
export function getMyOrders(
  signal?: AbortSignal
): Promise<unknown[]>;
export async function getMyOrders<T>(
  signal?: AbortSignal,
  pagination?: PaginationParams,
): Promise<PaginatedResponse<T> | unknown[]> {
  const response = await api.get<PaginatedResponse<T> | unknown[]>(
    "/orders/my-orders",
    { params: pagination, signal },
  );

  return response.data;
}

export const getOrderById = async (
  id: number,
  signal?: AbortSignal
) => {
  const response = await api.get(
    `/orders/${id}`,
    { signal }
  );

  return response.data;
};
export const getAllOrders = async (
  signal?: AbortSignal
) => {
  const response = await api.get("/orders", { signal });
  return response.data;
};

export const updateOrderStatus = async (
  id: number,
  status: string
) => {
  const response = await api.put(
    `/orders/${id}/status`,
    { status }
  );

  invalidateDashboardStatsCache();
  return response.data;
};
export const cancelMyOrder = async (id: number) => {
  const response = await api.put(`/orders/${id}/cancel`);
  invalidateDashboardStatsCache();
  return response.data;
};
