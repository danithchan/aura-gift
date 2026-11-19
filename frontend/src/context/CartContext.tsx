import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import { getCart } from "../api/cart.api";

interface CartContextType {
  cartCount: number;
  refreshCart: () => Promise<void>;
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
  const [cartCount, setCartCount] =
    useState(0);

  const refreshCart = async () => {
    // ==========================================
    // CUSTOMER TOKEN
    // ==========================================

    const token =
      localStorage.getItem("customer_token");

    if (!token) {
      setCartCount(0);
      return;
    }

    try {
      const data = await getCart();

      const count =
        data?.items?.reduce(
          (
            total: number,
            item: any
          ) => total + item.quantity,
          0
        ) || 0;

      setCartCount(count);
    } catch (error) {
      console.error(
        "Failed to load cart:",
        error
      );

      setCartCount(0);
    }
  };

  // ==========================================
  // LOAD CART
  // ==========================================

  useEffect(() => {
    refreshCart();
  }, []);

  return (
    <CartContext.Provider
      value={{
        cartCount,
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