import api from "./axios";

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

// ==========================================
// CUSTOMER - PROFILE
// ==========================================

export const getProfile = async () => {
  const response = await api.get("/users/profile");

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

  return response.data;
};

// ==========================================
// ADMIN - GET ALL USERS
// ==========================================

export const getUsers = async () => {
  const response = await api.get("/users", {
    params: {
      _t: Date.now(),
    },
  });

  return response.data;
};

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
