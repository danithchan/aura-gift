import api from "./axios";


export interface PromotionProduct {
  id: number;
  name: string;
  price: number;
  stock: number;
  image?: string | null;
}


export interface Promotion {
  id: number;

  title: string;

  description?: string | null;

  discount?: string | null;

  image?: string | null;

  productId?: number | null;

  product?: PromotionProduct | null;

  startDate: string;

  endDate: string;

  isActive: boolean;

  createdAt: string;

  updatedAt: string;
}


export interface PromotionFormData {
  title: string;

  description: string;

  discount: string;

  image: string;

  productId?: number | null;

  startDate: string;

  endDate: string;

  isActive: boolean;
}


// =====================================================
// GET ALL
// =====================================================

export const getPromotions =
  async (): Promise<
    Promotion[]
  > => {
    const response =
      await api.get(
        "/promotions"
      );

    return response.data;
  };


// =====================================================
// GET ACTIVE
// =====================================================

export const getActivePromotions =
  async (): Promise<
    Promotion[]
  > => {
    const response =
      await api.get(
        "/promotions/active"
      );

    return response.data;
  };


// =====================================================
// CREATE
// =====================================================

export const createPromotion =
  async (
    data: PromotionFormData
  ) => {
    const response =
      await api.post(
        "/promotions",
        data
      );

    return response.data;
  };


// =====================================================
// UPDATE
// =====================================================

export const updatePromotion =
  async (
    id: number,
    data: PromotionFormData
  ) => {
    const response =
      await api.put(
        `/promotions/${id}`,
        data
      );

    return response.data;
  };


// =====================================================
// DELETE
// =====================================================

export const deletePromotion =
  async (id: number) => {
    const response =
      await api.delete(
        `/promotions/${id}`
      );

    return response.data;
  };


// =====================================================
// UPLOAD IMAGE
// =====================================================

export const uploadPromotionImage =
  async (file: File) => {
    const formData =
      new FormData();

    formData.append(
      "image",
      file
    );

    const response =
      await api.post(
        "/upload/image",
        formData,
        {
          headers: {
            "Content-Type":
              "multipart/form-data",
          },
        }
      );

    return response.data;
  };