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

let activePromotionsCache:
  | {
      expiresAt: number;
      promise: Promise<Promotion[]>;
    }
  | undefined;

let pendingPromotionsRequest: Promise<Promotion[]> | undefined;

const ACTIVE_PROMOTIONS_CACHE_MS = 30 * 1000;

export const invalidateActivePromotionsCache = () => {
  activePromotionsCache = undefined;
};

const invalidatePendingPromotionsRequest = () => {
  pendingPromotionsRequest = undefined;
};


// =====================================================
// GET ALL
// =====================================================

export const getPromotions = (): Promise<Promotion[]> => {
  if (pendingPromotionsRequest) {
    return pendingPromotionsRequest;
  }

  const request = api
    .get("/promotions")
    .then((response) => response.data as Promotion[]);

  pendingPromotionsRequest = request;

  const clearPendingRequest = () => {
    if (pendingPromotionsRequest === request) {
      pendingPromotionsRequest = undefined;
    }
  };

  void request.then(clearPendingRequest, clearPendingRequest);

  return request;
};


// =====================================================
// GET ACTIVE
// =====================================================

export const getActivePromotions =
  async (): Promise<
    Promotion[]
  > => {
    const now = Date.now();

    if (
      activePromotionsCache &&
      (activePromotionsCache.expiresAt === 0 ||
        activePromotionsCache.expiresAt > now)
    ) {
      return activePromotionsCache.promise;
    }

    const promise = api
      .get("/promotions/active")
      .then((response) => response.data as Promotion[])
      .then((data) => {
        if (activePromotionsCache?.promise === promise) {
          activePromotionsCache.expiresAt =
            Date.now() + ACTIVE_PROMOTIONS_CACHE_MS;
        }

        return data;
      })
      .catch((error) => {
        if (activePromotionsCache?.promise === promise) {
          activePromotionsCache = undefined;
        }

        throw error;
      });

    activePromotionsCache = {
      expiresAt: 0,
      promise,
    };

    return promise;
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

    invalidatePendingPromotionsRequest();
    invalidateActivePromotionsCache();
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

    invalidatePendingPromotionsRequest();
    invalidateActivePromotionsCache();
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

    invalidatePendingPromotionsRequest();
    invalidateActivePromotionsCache();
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