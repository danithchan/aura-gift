import api from "./axios";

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

// ==========================================
// GET ALL PRODUCTS
// ==========================================

export const getProducts = async () => {
  const response = await api.get("/products");

  return response.data;
};

// ==========================================
// GET PRODUCT BY ID
// ==========================================

export const getProductById = async (id: number) => {
  const response = await api.get("/products/" + id);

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