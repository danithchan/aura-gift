import api from "./axios";

// Get current user's cart
export const getCart = async (signal?: AbortSignal) => {
  const response = await api.get("/cart", { signal });
  return response.data;
};

// Add product to cart
export const addToCart = async (
  productId: number,
  quantity: number = 1
) => {
  const response = await api.post("/cart", {
    productId,
    quantity,
  });

  return response.data;
};

// Update cart item quantity
export const updateCartItem = async (
  productId: number,
  quantity: number
) => {
  const response = await api.put(`/cart/${productId}`, {
    quantity,
  });

  return response.data;
};

// Remove product from cart
export const removeCartItem = async (productId: number) => {
  const response = await api.delete(`/cart/${productId}`);
  return response.data;
};

// Clear cart
export const clearCart = async () => {
  const response = await api.delete("/cart");
  return response.data;
};