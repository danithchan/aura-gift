import api from "./axios";

export interface StoreSettings {
  id: number;
  storeName: string;
  storeEmail: string;
  storePhone: string;
  storeAddress: string;
  orderNotifications: boolean;
  promotionNotifications: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface UpdateSettingsData {
  storeName: string;
  storeEmail: string;
  storePhone: string;
  storeAddress: string;
  orderNotifications: boolean;
  promotionNotifications: boolean;
}

// ==========================================
// GET SETTINGS
// ==========================================

export const getSettings = async (signal?: AbortSignal) => {
  const response = await api.get("/settings", {
    params: {
      _t: Date.now(),
    },
    signal,
  });

  return response.data as StoreSettings;
};

// ==========================================
// UPDATE SETTINGS
// ==========================================

export const updateSettings = async (
  data: UpdateSettingsData
) => {
  const response = await api.put(
    "/settings",
    data
  );

  return response.data;
};
