import api from "./axios";
import { invalidateDashboardStatsCache } from "./dashboard.api";
import type {
  PaginatedResponse,
  PaginationParams,
} from "./pagination";

// ==========================================
// USER TYPE
// ==========================================

export interface User {
  id: number;
  name: string;
  email: string;
  phone?: string | null;
  address?: string | null;
  role: "USER" | "ADMIN";
  createdAt: string;
  updatedAt?: string;

  _count?: {
    orders: number;
  };
}

export interface AdminUsersPage extends PaginatedResponse<User> {
  summary: {
    totalUsers: number;
    adminUsers: number;
    customerUsers: number;
    totalOrders: number;
  };
}

// ==========================================
// CUSTOMER - PROFILE
// ==========================================

export const getProfile = async (signal?: AbortSignal) => {
  const response = await api.get("/users/profile", { signal });

  return response.data;
};

export const updateProfile = async (
  name: string,
  phone: string,
  address: string
) => {
  const response = await api.put(
    "/users/profile",
    {
      name,
      phone,
      address,
    }
  );

  invalidateDashboardStatsCache();
  return response.data;
};

// ==========================================
// ADMIN - GET ALL USERS
// ==========================================

export function getUsers(
  signal: AbortSignal,
  pagination: PaginationParams,
): Promise<AdminUsersPage>;
export function getUsers(
  signal?: AbortSignal,
): Promise<User[]>;
export async function getUsers(
  signal?: AbortSignal,
  pagination?: PaginationParams,
): Promise<User[] | AdminUsersPage> {
  const response = await api.get<User[] | AdminUsersPage>(
    "/users",
    {
      params: {
        ...pagination,
        _t: Date.now(),
      },
      signal,
    },
  );

  return response.data;
}

// ==========================================
// ADMIN - GET USER BY ID
// ==========================================

export const getUserById = async (
  id: number
) => {
  const response = await api.get(
    `/users/${id}`,
    {
      params: {
        _t: Date.now(),
      },
    }
  );

  return response.data;
};
