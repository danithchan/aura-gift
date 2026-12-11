import api from "./axios";

export interface FavoriteProduct {
  id: number;
  name: string;
  description?: string;
  price: string | number;
  stock: number;
  image?: string;
}

export interface Favorite {
  id: number;
  userId: number;
  productId: number;
  createdAt: string;
  product: FavoriteProduct;
}

// Get current user's favorites
export const getFavorites = async (
  signal?: AbortSignal
): Promise<Favorite[]> => {
  const response = await api.get<Favorite[]>("/favorites", { signal });

  return response.data;
};

// Add product to favorites
export const addFavorite = async (
  productId: number
): Promise<Favorite> => {
  const response = await api.post<{
    message: string;
    favorite: Favorite;
  }>(`/favorites/${productId}`);

  return response.data.favorite;
};

// Remove product from favorites
export const removeFavorite = async (
  productId: number
): Promise<void> => {
  await api.delete(`/favorites/${productId}`);
};
