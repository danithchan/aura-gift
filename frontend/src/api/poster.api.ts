import api from "./axios";

export interface Poster {
  imageUrl: string;
  isActive: boolean;
}

// Public: customers. Never throws, so the popup never breaks the site.
export const getPoster = async (
  signal?: AbortSignal
): Promise<Poster | null> => {
  try {
    const response = await api.get<Poster | null>("/poster", { signal });
    return response.data ?? null;
  } catch {
    return null;
  }
};

// Admin only: upload a new image and/or change active status.
export const updatePoster = async (formData: FormData): Promise<Poster> => {
  const response = await api.put<Poster>("/poster", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data;
};