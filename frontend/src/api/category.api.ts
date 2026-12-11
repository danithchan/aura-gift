import api from "./axios";
import { invalidateProductsCache } from "./product.api";

// ==========================================
// CATEGORY TYPE
// ==========================================

export interface Category {
  id: number;
  name: string;
  description?: string | null;
  createdAt?: string;
  updatedAt?: string;

  _count?: {
    products: number;
  };
}

// ==========================================
// CATEGORY FORM DATA
// ==========================================

export interface CategoryFormData {
  name: string;
  description: string;
}

const CATEGORIES_CACHE_MS = 15 * 1000;

let categoriesCache:
  | {
      expiresAt: number;
      promise: Promise<Category[]>;
    }
  | null = null;

export const invalidateCategoriesCache = () => {
  categoriesCache = null;
};

// ==========================================
// GET ALL CATEGORIES
// ==========================================

export const getCategories = (_signal?: AbortSignal) => {
  const now = Date.now();

  if (
    categoriesCache &&
    (categoriesCache.expiresAt === 0 ||
      categoriesCache.expiresAt > now)
  ) {
    return categoriesCache.promise;
  }

  const promise = api
    .get<Category[]>("/categories")
    .then((response) => response.data)
    .then((data) => {
      if (categoriesCache?.promise === promise) {
        categoriesCache.expiresAt = Date.now() + CATEGORIES_CACHE_MS;
      }

      return data;
    })
    .catch((error: unknown) => {
      if (categoriesCache?.promise === promise) {
        categoriesCache = null;
      }

      throw error;
    });

  categoriesCache = {
    expiresAt: 0,
    promise,
  };

  return promise;
};

// ==========================================
// CREATE CATEGORY
// ==========================================

export const createCategory = async (
  data: CategoryFormData,
) => {
  const response = await api.post(
    "/categories",
    data,
  );

  invalidateCategoriesCache();
  invalidateProductsCache();
  return response.data;
};

// ==========================================
// UPDATE CATEGORY
// ==========================================

export const updateCategory = async (
  id: number,
  data: CategoryFormData,
) => {
  const response = await api.put(
    `/categories/${id}`,
    data,
  );

  invalidateCategoriesCache();
  invalidateProductsCache();
  return response.data;
};

// ==========================================
// DELETE CATEGORY
// ==========================================

export const deleteCategory = async (
  id: number,
) => {
  const response = await api.delete(
    `/categories/${id}`,
  );

  invalidateCategoriesCache();
  invalidateProductsCache();
  return response.data;
};
