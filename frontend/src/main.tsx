import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import "./index.css";
import App from "./App";

import { ToastProvider } from "./context/ToastContext";
import { PromotionProvider } from "./context/PromotionContext";
import { AuthProvider } from "./context/AuthContext";
import { CartProvider } from "./context/CartContext";
import { FavoriteProvider } from "./context/FavoriteContext";
import "./i18n";
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ToastProvider>
      <PromotionProvider>
        <AuthProvider>
          <CartProvider>
            <FavoriteProvider>
              <App />
            </FavoriteProvider>
          </CartProvider>
        </AuthProvider>
      </PromotionProvider>
    </ToastProvider>
  </StrictMode>
);