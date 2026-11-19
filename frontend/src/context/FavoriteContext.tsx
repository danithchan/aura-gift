import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import {
  getFavorites,
  addFavorite,
  removeFavorite as removeFavoriteApi,
  type FavoriteProduct,
} from "../api/favorite.api";

import { useAuth } from "./AuthContext";

interface FavoriteContextType {
  favorites: FavoriteProduct[];
  loading: boolean;
  addToFavorites: (
    product: FavoriteProduct
  ) => Promise<void>;
  removeFavorite: (
    productId: number
  ) => Promise<void>;
  toggleFavorite: (
    product: FavoriteProduct
  ) => Promise<void>;
  isFavorite: (productId: number) => boolean;
  refreshFavorites: () => Promise<void>;
}

const FavoriteContext =
  createContext<FavoriteContextType | undefined>(
    undefined
  );

export function FavoriteProvider({
  children,
}: {
  children: ReactNode;
}) {
  const { user } = useAuth();

  const [favorites, setFavorites] =
    useState<FavoriteProduct[]>([]);

  const [loading, setLoading] =
    useState(false);

  // ==========================================
  // CHECK LOGIN
  // ==========================================

  const isLoggedIn = () => {
    const token =
      localStorage.getItem("customer_token");

    return Boolean(token);
  };

  // ==========================================
  // LOAD FAVORITES FROM BACKEND
  // ==========================================

  const refreshFavorites = async () => {
    if (!isLoggedIn()) {
      setFavorites([]);
      return;
    }

    try {
      setLoading(true);

      const data = await getFavorites();

      const products = data.map(
        (favorite) => favorite.product
      );

      setFavorites(products);
    } catch (error) {
      console.error(
        "Failed to load favorites:",
        error
      );

      setFavorites([]);
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // LOAD WHEN USER LOGIN / LOGOUT
  // ==========================================

  useEffect(() => {
    refreshFavorites();
  }, [user]);

  // ==========================================
  // ADD FAVORITE
  // ==========================================

  const addToFavorites = async (
    product: FavoriteProduct
  ) => {
    if (!isLoggedIn()) {
      throw new Error(
        "Please login first."
      );
    }

    try {
      await addFavorite(product.id);

      setFavorites((currentFavorites) => {
        const alreadyExists =
          currentFavorites.some(
            (item) =>
              item.id === product.id
          );

        if (alreadyExists) {
          return currentFavorites;
        }

        return [
          ...currentFavorites,
          product,
        ];
      });
    } catch (error) {
      console.error(
        "Failed to add favorite:",
        error
      );

      throw error;
    }
  };

  // ==========================================
  // REMOVE FAVORITE
  // ==========================================

  const removeFavorite = async (
    productId: number
  ) => {
    if (!isLoggedIn()) {
      throw new Error(
        "Please login first."
      );
    }

    try {
      await removeFavoriteApi(productId);

      setFavorites((currentFavorites) =>
        currentFavorites.filter(
          (item) =>
            item.id !== productId
        )
      );
    } catch (error) {
      console.error(
        "Failed to remove favorite:",
        error
      );

      throw error;
    }
  };

  // ==========================================
  // TOGGLE FAVORITE
  // ==========================================

  const toggleFavorite = async (
    product: FavoriteProduct
  ) => {
    if (!isLoggedIn()) {
      throw new Error(
        "Please login first."
      );
    }

    const alreadyFavorite =
      favorites.some(
        (item) =>
          item.id === product.id
      );

    if (alreadyFavorite) {
      await removeFavorite(
        product.id
      );
    } else {
      await addToFavorites(product);
    }
  };

  // ==========================================
  // CHECK FAVORITE
  // ==========================================

  const isFavorite = (
    productId: number
  ) => {
    return favorites.some(
      (item) =>
        item.id === productId
    );
  };

  // ==========================================
  // PROVIDER
  // ==========================================

  return (
    <FavoriteContext.Provider
      value={{
        favorites,
        loading,
        addToFavorites,
        removeFavorite,
        toggleFavorite,
        isFavorite,
        refreshFavorites,
      }}
    >
      {children}
    </FavoriteContext.Provider>
  );
}

// ==========================================
// USE FAVORITE HOOK
// ==========================================

export function useFavorite() {
  const context =
    useContext(FavoriteContext);

  if (!context) {
    throw new Error(
      "useFavorite must be used inside FavoriteProvider"
    );
  }

  return context;
}
