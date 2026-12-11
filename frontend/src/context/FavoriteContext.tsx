import {
  createContext,
  useContext,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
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
  ensureFavoritesLoaded: () => Promise<void>;
  refreshFavorites: () => Promise<void>;
}

const FavoriteContext =
  createContext<FavoriteContextType | undefined>(
    undefined
  );

interface FavoriteSnapshot {
  userId: number | null;
  token: string | null;
  products: FavoriteProduct[];
}

interface FavoriteLoadState {
  userId: number | null;
  token: string | null;
  loading: boolean;
}

interface FavoriteRequest {
  identity: string;
  controller: AbortController;
  promise: Promise<void>;
}

export function FavoriteProvider({
  children,
}: {
  children: ReactNode;
}) {
  const { user } = useAuth();
  const pendingFavoriteIds = useRef(new Set<string>());
  const userId = user?.id ?? null;
  const token = localStorage.getItem("customer_token");
  const identity =
    userId !== null && token
      ? JSON.stringify([userId, token])
      : null;
  const currentUserId = useRef(userId);
  const currentIdentity = useRef(identity);
  const pendingLoad = useRef<FavoriteRequest | null>(null);
  const loadedIdentity = useRef<string | null>(null);
  const [favoriteSnapshot, setFavoriteSnapshot] =
    useState<FavoriteSnapshot>({
      userId: null,
      token: null,
      products: [],
    });
  const [favoriteLoadState, setFavoriteLoadState] =
    useState<FavoriteLoadState>({
      userId: null,
      token: null,
      loading: false,
    });
  const favorites =
    favoriteSnapshot.userId === userId &&
    favoriteSnapshot.token === token
      ? favoriteSnapshot.products
      : [];
  const loading =
    userId !== null && token !== null
      ? favoriteLoadState.userId === userId &&
        favoriteLoadState.token === token
        ? favoriteLoadState.loading
        : true
      : false;

  useLayoutEffect(() => {
    currentUserId.current = userId;
  }, [userId]);

  useLayoutEffect(() => {
    if (currentIdentity.current === identity) {
      return;
    }

    currentIdentity.current = identity;
    pendingLoad.current?.controller.abort();
    pendingLoad.current = null;
    loadedIdentity.current = null;
  }, [identity]);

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

  const loadFavorites = useCallback(async (
    requestUserId: number,
    requestToken: string,
    requestIdentity: string,
    signal: AbortSignal
  ): Promise<boolean> => {
    const isCurrentRequest = () =>
      !signal.aborted &&
      currentIdentity.current === requestIdentity &&
      currentUserId.current === requestUserId &&
      localStorage.getItem("customer_token") === requestToken;

    setFavoriteLoadState({
      userId: requestUserId,
      token: requestToken,
      loading: true,
    });

    try {
      const data = await getFavorites(signal);

      if (!isCurrentRequest()) {
        return false;
      }

      setFavoriteSnapshot({
        userId: requestUserId,
        token: requestToken,
        products: data.map((favorite) => favorite.product),
      });

      loadedIdentity.current = requestIdentity;
      return true;
    } catch (error) {
      if (!isCurrentRequest()) {
        return false;
      }

      console.error("Failed to load favorites:", error);
      setFavoriteSnapshot({
        userId: requestUserId,
        token: requestToken,
        products: [],
      });
      return false;
    } finally {
      if (isCurrentRequest()) {
        setFavoriteLoadState({
          userId: requestUserId,
          token: requestToken,
          loading: false,
        });
      }
    }
  }, []);

  const startFavoriteLoad = useCallback((
    requestUserId: number,
    requestToken: string,
    requestIdentity: string
  ) => {
    pendingLoad.current?.controller.abort();

    const controller = new AbortController();
    const promise = loadFavorites(
      requestUserId,
      requestToken,
      requestIdentity,
      controller.signal
    ).then(() => undefined);
    const request: FavoriteRequest = {
      identity: requestIdentity,
      controller,
      promise,
    };

    pendingLoad.current = request;

    const clearPendingLoad = () => {
      if (pendingLoad.current === request) {
        pendingLoad.current = null;
      }
    };

    void promise.then(clearPendingLoad, clearPendingLoad);
    return promise;
  }, [loadFavorites]);

  const ensureFavoritesLoaded = useCallback(() => {
    if (userId === null || !token || !identity) {
      return Promise.resolve();
    }

    if (pendingLoad.current?.identity === identity) {
      return pendingLoad.current.promise;
    }

    if (loadedIdentity.current === identity) {
      return Promise.resolve();
    }

    return startFavoriteLoad(userId, token, identity);
  }, [identity, startFavoriteLoad, token, userId]);

  const refreshFavorites = useCallback(async () => {
    if (userId === null || !token || !identity) {
      return;
    }

    loadedIdentity.current = null;
    await startFavoriteLoad(userId, token, identity);
  }, [identity, startFavoriteLoad, token, userId]);

  // ==========================================
  // ADD FAVORITE
  // ==========================================

  const addToFavorites = async (
    product: FavoriteProduct
  ) => {
    const requestUserId = userId;
    const requestToken = localStorage.getItem("customer_token");
    const requestKey = `${requestUserId}:${requestToken}:${product.id}`;

    if (pendingFavoriteIds.current.has(requestKey)) {
      return;
    }

    if (requestUserId === null || !requestToken) {
      throw new Error(
        "Please login first."
      );
    }

    pendingFavoriteIds.current.add(requestKey);

    try {
      await addFavorite(product.id);

      if (
        currentUserId.current !== requestUserId ||
        localStorage.getItem("customer_token") !== requestToken
      ) {
        return;
      }

      setFavoriteSnapshot((current) => {
        const currentFavorites =
          current.userId === requestUserId &&
          current.token === requestToken
            ? current.products
            : [];
        const alreadyExists =
          currentFavorites.some(
            (item) =>
              item.id === product.id
          );

        if (alreadyExists) {
          return current;
        }

        return {
          userId: requestUserId,
          token: requestToken,
          products: [...currentFavorites, product],
        };
      });
    } catch (error) {
      console.error(
        "Failed to add favorite:",
        error
      );

      throw error;
    } finally {
      pendingFavoriteIds.current.delete(requestKey);
    }
  };

  // ==========================================
  // REMOVE FAVORITE
  // ==========================================

  const removeFavorite = async (
    productId: number
  ) => {
    const requestUserId = userId;
    const requestToken = localStorage.getItem("customer_token");
    const requestKey = `${requestUserId}:${requestToken}:${productId}`;

    if (pendingFavoriteIds.current.has(requestKey)) {
      return;
    }

    if (requestUserId === null || !requestToken) {
      throw new Error(
        "Please login first."
      );
    }

    pendingFavoriteIds.current.add(requestKey);

    try {
      await removeFavoriteApi(productId);

      if (
        currentUserId.current !== requestUserId ||
        localStorage.getItem("customer_token") !== requestToken
      ) {
        return;
      }

      setFavoriteSnapshot((current) => {
        const currentFavorites =
          current.userId === requestUserId &&
          current.token === requestToken
            ? current.products
            : [];

        return {
          userId: requestUserId,
          token: requestToken,
          products: currentFavorites.filter(
            (item) => item.id !== productId
          ),
        };
      });
    } catch (error) {
      console.error(
        "Failed to remove favorite:",
        error
      );

      throw error;
    } finally {
      pendingFavoriteIds.current.delete(requestKey);
    }
  };

  // ==========================================
  // TOGGLE FAVORITE
  // ==========================================

  const toggleFavorite = async (
    product: FavoriteProduct
  ) => {
    if (userId === null || !isLoggedIn()) {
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
        ensureFavoritesLoaded,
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

  useEffect(() => {
    if (context) {
      void context.ensureFavoritesLoaded();
    }
  }, [context?.ensureFavoritesLoaded]);

  if (!context) {
    throw new Error(
      "useFavorite must be used inside FavoriteProvider"
    );
  }

  return context;
}
