import api from "./axios";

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

// ==========================================
// GET ALL CATEGORIES
// ==========================================

export const getCategories = async () => {
  const response = await api.get("/categories");

  return response.data;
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

  return response.data;
};
