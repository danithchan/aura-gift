import api from "./axios";
import { invalidateCategoriesCache } from "./category.api";
import { invalidateDashboardStatsCache } from "./dashboard.api";
import type {
  PaginatedResponse,
  PaginationParams,
} from "./pagination";

export interface ProductCategory {
  id: number;
  name: string;
  description?: string | null;
}

export interface Product {
  id: number;
  name: string;
  description?: string | null;
  price: number | string;
  stock: number;
  image?: string | null;
  categoryId: number;
  category?: ProductCategory | null;
  createdAt: string;
  updatedAt: string;
}

export interface ProductFormData {
  name: string;
  description: string;
  price: number;
  stock: number;
  image: string;
  categoryId: number;
}

export interface AdminProductsPage extends PaginatedResponse<Product> {
  summary: {
    totalProducts: number;
    inStockProducts: number;
    outOfStockProducts: number;
  };
}

export const getAdminProducts = async (
  params: PaginationParams,
  signal?: AbortSignal,
) => {
  const response = await api.get<AdminProductsPage>(
    "/products/admin",
    { params, signal },
  );

  return response.data;
};

const PRODUCTS_CACHE_MS = 15 * 1000;

let productsCache:
  | {
      expiresAt: number;
      promise: Promise<Product[]>;
    }
  | null = null;

export const invalidateProductsCache = () => {
  productsCache = null;
};

// ==========================================
// GET ALL PRODUCTS
// ==========================================

export const getProducts = () => {
  const now = Date.now();

  if (
    productsCache &&
    (productsCache.expiresAt === 0 ||
      productsCache.expiresAt > now)
  ) {
    return productsCache.promise;
  }

  const promise = api
    .get<Product[]>("/products")
    .then((response) => response.data)
    .then((data) => {
      if (productsCache?.promise === promise) {
        productsCache.expiresAt = Date.now() + PRODUCTS_CACHE_MS;
      }

      return data;
    })
    .catch((error: unknown) => {
      if (productsCache?.promise === promise) {
        productsCache = null;
      }

      throw error;
    });

  productsCache = {
    expiresAt: 0,
    promise,
  };

  return promise;
};

// ==========================================
// GET PRODUCT BY ID
// ==========================================

export const getProductById = async (
  id: number,
  signal?: AbortSignal
) => {
  const response = await api.get("/products/" + id, { signal });

  return response.data;
};

// ==========================================
// CREATE PRODUCT
// ==========================================

export const createProduct = async (
  data: ProductFormData,
) => {
  const response = await api.post(
    "/products",
    data,
  );

  invalidateProductsCache();
  invalidateCategoriesCache();
  invalidateDashboardStatsCache();
  return response.data;
};

// ==========================================
// UPDATE PRODUCT
// ==========================================

export const updateProduct = async (
  id: number,
  data: ProductFormData,
) => {
  const response = await api.put(
    "/products/" + id,
    data,
  );

  invalidateProductsCache();
  invalidateCategoriesCache();
  invalidateDashboardStatsCache();
  return response.data;
};

// ==========================================
// DELETE PRODUCT
// ==========================================

export const deleteProduct = async (
  id: number,
) => {
  const response = await api.delete(
    "/products/" + id,
  );

  invalidateProductsCache();
  invalidateCategoriesCache();
  invalidateDashboardStatsCache();
  return response.data;
};

// ==========================================
// UPLOAD PRODUCT IMAGE
// ==========================================

export const uploadProductImage = async (
  file: File,
) => {
  const formData = new FormData();

  formData.append("image", file);

  const response = await api.post(
    "/upload/image",
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    },
  );

  return response.data;
};