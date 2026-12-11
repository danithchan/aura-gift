import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Heart } from "lucide-react";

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
}

function ProductCard({ product, discount }: ProductCardProps) {
  const [loading, setLoading] = useState(false);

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
      showToast("Please login first.", "error");
      navigate("/login");
      return;
    }

    try {
      setLoading(true);

      await addToCart(product.id, 1);
      await refreshCart();

      showToast(`${product.name} added to cart.`);
    } catch (error: any) {
      console.error(error);

      showToast(
        error?.response?.data?.message || "Failed to add product to cart.",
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
      showToast("Please login first to add favorites.", "error");
      navigate("/login");
      return;
    }

    try {
      await toggleFavorite(product);
    } catch (error: any) {
      console.error("Failed to update favorite:", error);

      showToast(
        error?.response?.data?.message || "Failed to update favorite.",
        "error"
      );
    }
  };

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-cream transition duration-500 hover:-translate-y-1 hover:shadow-[0_12px_40px_rgba(52,31,26,0.1)] sm:rounded-3xl">
      <div className="relative aspect-square overflow-hidden bg-cream-deep">
        <Link to={`/products/${product.id}`} aria-label={product.name}>
          {product.image ? (
            <img
              src={product.image}
              alt={product.name}
              loading="lazy"
              className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
            />
          ) : (
            <div className="h-full w-full" />
          )}
        </Link>

        <div className="absolute left-2 top-2 flex flex-col items-start gap-1.5 sm:left-4 sm:top-4">
          <span
            className={`rounded-full px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.12em] sm:text-[10px] ${
              isInStock ? "bg-winter text-espresso" : "bg-espresso text-cream"
            }`}
          >
            {isInStock ? "In Stock" : "Sold Out"}
          </span>

          {hasDiscount && (
            <span className="rounded-full bg-espresso px-2.5 py-1 text-[10px] font-semibold text-cream sm:text-[11px]">
              −{percent}%
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={handleToggleFavorite}
          aria-label={favorite ? "Remove from favorites" : "Add to favorites"}
          aria-pressed={favorite}
          className={`absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full transition duration-300 hover:scale-110 sm:right-4 sm:top-4 sm:h-9 sm:w-9 ${
            favorite ? "bg-espresso text-cream" : "bg-cream text-espresso"
          }`}
        >
          <Heart
            size={16}
            strokeWidth={1.6}
            fill={favorite ? "currentColor" : "none"}
          />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-3 sm:p-6">
        <h3 className="line-clamp-2 min-h-10 font-serif text-base font-medium leading-tight text-espresso sm:min-h-14 sm:text-2xl">
          {product.name}
        </h3>

        <div className="mt-1 flex flex-wrap items-baseline gap-x-2 sm:mt-2">
          <span className="text-sm font-semibold text-espresso sm:text-lg">
              ${finalPrice.toFixed(2)}
          </span>

          {hasDiscount && (
            <span className="text-xs text-muted line-through sm:text-sm">
              ${originalPrice.toFixed(2)}
            </span>
          )}
        </div>

        <div className="mt-auto space-y-1.5 pt-3 sm:space-y-2 sm:pt-4">
          <Link
            to={`/products/${product.id}`}
            className="flex w-full items-center justify-center rounded-full border border-espresso px-3 py-2 text-xs font-medium text-espresso transition hover:bg-espresso hover:text-cream sm:px-4 sm:py-3 sm:text-sm"
          >
            Details
          </Link>

          <button
            type="button"
            onClick={handleAddToCart}
            disabled={!isInStock || loading}
            className="flex w-full items-center justify-center rounded-full bg-espresso px-3 py-2 text-xs font-medium text-cream transition hover:opacity-85 disabled:cursor-not-allowed disabled:bg-line disabled:text-muted disabled:hover:opacity-100 sm:px-4 sm:py-3 sm:text-sm"
          >
            {loading ? "Adding..." : isInStock ? "Add to cart" : "Sold out"}
          </button>
        </div>
      </div>
    </article>
  );
}

export default ProductCard;