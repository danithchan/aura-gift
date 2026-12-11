import {
  createContext,
  useContext,
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { getCart } from "../api/cart.api";
import { useAuth } from "./AuthContext";

interface CartProduct {
  id: number;
  name: string;
  price: number | string;
  stock: number;
  image?: string | null;
  category?: {
    id: number;
    name: string;
  } | null;
}

interface CartPromotion {
  id: number;
  title: string;
  discount?: string | null;
  discountPercent?: number;
  image?: string | null;
}

interface CartItem {
  id: number;
  cartId: number;
  productId: number;
  quantity: number;
  product: CartProduct;
  originalPrice?: number;
  discountedPrice?: number;
  itemOriginalTotal?: number;
  itemTotal?: number;
  promotion?: CartPromotion | null;
}

export interface CartData {
  id: number | null;
  userId: number;
  items: CartItem[];
  originalSubtotal?: number;
  subtotal?: number;
  discountAmount?: number;
  total?: number;
}

interface CartContextType {
  cartCount: number;
  ensureCartLoaded: (forceRefresh?: boolean) => Promise<CartData | undefined>;
  refreshCart: () => Promise<CartData | undefined>;
}

interface CartSnapshot {
  userId: number | null;
  token: string | null;
  count: number;
}

interface CartRequest {
  identity: string;
  controller: AbortController;
  promise: Promise<CartData | undefined>;
}

interface LoadedCart {
  identity: string;
  data: CartData;
}

const CartContext =
  createContext<CartContextType | undefined>(
    undefined
  );

export function CartProvider({
  children,
}: {
  children: ReactNode;
}) {
  const { user } = useAuth();
  const userId = user?.id ?? null;
  const token = localStorage.getItem("customer_token");
  const identity =
    userId !== null && token
      ? JSON.stringify([userId, token])
      : null;
  const [cartSnapshot, setCartSnapshot] =
    useState<CartSnapshot>({
      userId: null,
      token: null,
      count: 0,
    });
  const cartCount =
    cartSnapshot.userId === userId &&
    cartSnapshot.token === token
      ? cartSnapshot.count
      : 0;
  const currentIdentity = useRef(identity);
  const pendingRequest = useRef<CartRequest | null>(null);
  const loadedCart = useRef<LoadedCart | null>(null);

  useLayoutEffect(() => {
    if (currentIdentity.current === identity) {
      return;
    }

    currentIdentity.current = identity;
    pendingRequest.current?.controller.abort();
    pendingRequest.current = null;
    loadedCart.current = null;
  }, [identity]);

  const startCartRequest = useCallback((
    requestIdentity: string,
    requestUserId: number,
    requestToken: string,
    swallowErrors: boolean
  ): Promise<CartData | undefined> => {
    pendingRequest.current?.controller.abort();

    const controller = new AbortController();
    const promise = getCart(controller.signal)
      .then((data: CartData) => {
        if (
          controller.signal.aborted ||
          currentIdentity.current !== requestIdentity ||
          localStorage.getItem("customer_token") !== requestToken
        ) {
          return undefined;
        }

        const count =
          data?.items?.reduce(
            (total: number, item: CartItem) => total + item.quantity,
            0
          ) || 0;

        loadedCart.current = {
          identity: requestIdentity,
          data,
        };
        setCartSnapshot({
          userId: requestUserId,
          token: requestToken,
          count,
        });

        return data;
      })
      .catch((error) => {
        if (
          controller.signal.aborted ||
          currentIdentity.current !== requestIdentity ||
          localStorage.getItem("customer_token") !== requestToken
        ) {
          return undefined;
        }

        console.error("Failed to load cart:", error);
        loadedCart.current = null;
        setCartSnapshot({
          userId: requestUserId,
          token: requestToken,
          count: 0,
        });

        if (swallowErrors) {
          return undefined;
        }

        throw error;
      });

    const request: CartRequest = {
      identity: requestIdentity,
      controller,
      promise,
    };

    pendingRequest.current = request;

    const clearPendingRequest = () => {
      if (pendingRequest.current === request) {
        pendingRequest.current = null;
      }
    };

    void promise.then(clearPendingRequest, clearPendingRequest);

    return promise;
  }, []);

  const ensureCartLoaded = useCallback((forceRefresh = false) => {
    if (userId === null || !token || !identity) {
      return Promise.resolve(undefined);
    }

    if (pendingRequest.current?.identity === identity) {
      return pendingRequest.current.promise;
    }

    if (
      !forceRefresh &&
      loadedCart.current?.identity === identity
    ) {
      return Promise.resolve(loadedCart.current.data);
    }

    return startCartRequest(identity, userId, token, false);
  }, [identity, startCartRequest, token, userId]);

  const refreshCart = useCallback(() => {
    if (userId === null || !token || !identity) {
      return Promise.resolve(undefined);
    }

    loadedCart.current = null;
    return startCartRequest(identity, userId, token, true);
  }, [identity, startCartRequest, token, userId]);

  return (
    <CartContext.Provider
      value={{
        cartCount,
        ensureCartLoaded,
        refreshCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context =
    useContext(CartContext);

  if (!context) {
    throw new Error(
      "useCart must be used inside CartProvider"
    );
  }

  return context;
}