import api from "./axios";

export const createOrder = async (
  shippingAddress: string,
  phone: string
) => {
  const response = await api.post("/orders", {
    shippingAddress,
    phone,
  });

  return response.data;
};

export const getMyOrders = async () => {
  const response = await api.get(
    "/orders/my-orders"
  );

  return response.data;
};

export const getOrderById = async (
  id: number
) => {
  const response = await api.get(
    `/orders/${id}`
  );

  return response.data;
};
export const getAllOrders = async () => {
  const response = await api.get("/orders");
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

  return response.data;
};
