import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Heart, Plus, Loader2 } from "lucide-react";
import { useTranslation } from "react-i18next";

import { addToCart } from "../api/cart.api";
import { useCart } from "../context/CartContext";
import { useFavorite } from "../context/FavoriteContext";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { getDiscountPercent, getDiscountedPrice } from "../utils/promotion";
import { usePromotions } from "../context/PromotionContext";

interface ProductCardProps {
  product: {
    id: number;
    name: string;
    description?: string;
    price: string | number;
    stock: number;
    image?: string;
  };
  // Optional promotion text such as "15%" (shows a badge and the old price)
  discount?: string | null;
  // Shows a "New" badge
  isNew?: boolean;
}

function ProductCard({ product, discount, isNew }: ProductCardProps) {
  const [loading, setLoading] = useState(false);

  const { t } = useTranslation();
  const navigate = useNavigate();
  const { refreshCart } = useCart();
  const { user } = useAuth();
  const { showToast } = useToast();
  const { toggleFavorite, isFavorite } = useFavorite();

  const favorite = isFavorite(product.id);
  const isInStock = product.stock > 0;

  // The promotion is found automatically by product id.
  // The optional "discount" prop is only an override.
  const { getDiscountFor } = usePromotions();
  const activeDiscount = discount ?? getDiscountFor(product.id);

  const originalPrice = Number(product.price);
  const percent = getDiscountPercent(activeDiscount);
  const finalPrice = getDiscountedPrice(originalPrice, activeDiscount);
  const hasDiscount = percent > 0 && finalPrice < originalPrice;

  // ==============================
  // ADD TO CART
  // ==============================
  const handleAddToCart = async () => {
    if (!localStorage.getItem("customer_token")) {
      showToast(t("favorites.toastLogin"), "error");
      navigate("/login");
      return;
    }

    try {
      setLoading(true);

      await addToCart(product.id, 1);
      await refreshCart();

      showToast(t("productCard.addedToCart", { name: product.name }));
    } catch (error: any) {
      console.error(error);

      showToast(
        error?.response?.data?.message || t("favorites.toastFailed"),
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  // ==============================
  // FAVORITE
  // ==============================
  const handleToggleFavorite = async () => {
    if (!user) {
      showToast(t("productCard.toastLoginFavorite"), "error");
      navigate("/login");
      return;
    }

    try {
      await toggleFavorite(product);
    } catch (error: any) {
      console.error("Failed to update favorite:", error);

      showToast(
        error?.response?.data?.message || t("productCard.toastFavoriteFailed"),
        "error"
      );
    }
  };

  return (
    <article className="group relative aspect-3/4 overflow-hidden rounded-3xl bg-line shadow-sm transition duration-500 hover:-translate-y-1 hover:shadow-[0_12px_40px_rgba(52,31,26,0.18)]">
      {/* Image + text (whole area is a link) */}
      <Link
        to={`/products/${product.id}`}
        aria-label={product.name}
        className="absolute inset-0 block"
      >
        {product.image && (
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            className={`h-full w-full object-cover transition duration-700 group-hover:scale-105 ${
              isInStock ? "" : "opacity-60 grayscale"
            }`}
          />
        )}

        {/* Gradient */}
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-black/90 via-black/40 to-transparent" />

        {/* Name + price */}
        <div className="absolute inset-x-0 bottom-0 p-3 pr-14 sm:p-4 sm:pr-16">
          <h3 className="line-clamp-2 font-serif text-base font-semibold leading-tight text-cream sm:text-xl">
            {product.name}
          </h3>

          <div className="mt-1 flex flex-wrap items-baseline gap-x-2">
            <span className="text-sm font-semibold text-cream sm:text-base">
              ${finalPrice.toFixed(2)}
            </span>

            {hasDiscount && (
              <span className="text-xs text-cream/70 line-through">
                ${originalPrice.toFixed(2)}
              </span>
            )}
          </div>
        </div>
      </Link>

      {/* Badges (top-left) */}
      <div className="pointer-events-none absolute left-2 top-2 flex flex-col items-start gap-1.5 sm:left-3 sm:top-3">
        {isNew && (
          <span className="rounded-full bg-cream/90 px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.12em] text-espresso backdrop-blur sm:text-[10px]">
            {t("productCard.new")}
          </span>
        )}

        {!isInStock && (
          <span className="rounded-full bg-red-800 px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.12em] text-white sm:text-[10px]">
            {t("favorites.soldOut")}
          </span>
        )}

        {hasDiscount && (
          <span className="rounded-full bg-red-800 px-2.5 py-1 text-[10px] font-semibold text-white sm:text-[11px]">
            −{percent}%
          </span>
        )}
      </div>

      {/* Favorite (top-right) */}
      <button
        type="button"
        onClick={handleToggleFavorite}
        aria-label={
          favorite
            ? t("productCard.removeFavorite")
            : t("productCard.addFavorite")
        }
        aria-pressed={favorite}
        className={`absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full backdrop-blur transition duration-300 hover:scale-110 sm:right-3 sm:top-3 sm:h-9 sm:w-9 ${
          favorite ? "bg-espresso text-cream" : "bg-cream/90 text-espresso"
        }`}
      >
        <Heart
          size={16}
          strokeWidth={1.6}
          fill={favorite ? "currentColor" : "none"}
        />
      </button>

      {/* Add to cart (bottom-right) */}
      <button
        type="button"
        onClick={handleAddToCart}
        disabled={!isInStock || loading}
        aria-label={t("productCard.addToCartLabel", { name: product.name })}
        className="absolute bottom-3 right-3 flex h-10 w-10 items-center justify-center rounded-full bg-cream text-espresso shadow-md transition duration-300 hover:scale-110 hover:bg-winter disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:scale-100 sm:bottom-4 sm:right-4 sm:h-11 sm:w-11"
      >
        {loading ? (
          <Loader2 size={18} className="animate-spin" />
        ) : (
          <Plus size={20} strokeWidth={2} />
        )}
      </button>
    </article>
  );
}

export default ProductCard;