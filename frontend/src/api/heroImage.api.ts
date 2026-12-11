import api from "./axios";

export type HeroKey =
  | "birthday"
  | "anniversary"
  | "personalized"
  | "promotion";

export interface HeroImage {
  id: number;
  key: HeroKey;
  image: string;
  publicId: string | null;
  createdAt: string;
  updatedAt: string;
}

let heroImagesRequest: Promise<HeroImage[]> | null = null;

export const getHeroImages = (): Promise<HeroImage[]> => {
  if (!heroImagesRequest) {
    heroImagesRequest = api
      .get<HeroImage[]>("/hero-images")
      .then((response) => response.data)
      .finally(() => {
        heroImagesRequest = null;
      });
  }

  return heroImagesRequest;
};

export const uploadHeroImage = async (
  key: HeroKey,
  file: File
): Promise<HeroImage> => {
  const formData = new FormData();

  formData.append("image", file);

  const response = await api.post<{
    message: string;
    heroImage: HeroImage;
  }>(`/hero-images/${key}`, formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  return response.data.heroImage;
};

export const deleteHeroImage = async (key: HeroKey) => {
  const response = await api.delete(`/hero-images/${key}`);

  return response.data;
};
