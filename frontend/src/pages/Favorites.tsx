import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import {
  Heart,
  ShoppingBag,
  ArrowUpRight,
  Trash2,
} from "lucide-react";
import { useFavorite } from "../context/FavoriteContext";
import { addToCart } from "../api/cart.api";
import { useCart } from "../context/CartContext";
import { useToast } from "../context/ToastContext";
import { usePromotions } from "../context/PromotionContext";
import { getDiscountPercent, getDiscountedPrice } from "../utils/promotion";
function Favorites() {
  const { t } = useTranslation();
  const { favorites, removeFavorite } = useFavorite();
  const { refreshCart } = useCart();
    const { getDiscountFor } = usePromotions();
const { showToast } = useToast();
  const handleAddToCart = async (productId: number) => {
  const token = localStorage.getItem("customer_token");

  if (!token) {
    showToast(t("favorites.toastLogin"), "error");
    return;
  }

  try {
    await addToCart(productId, 1);
    await refreshCart();
    showToast(t("favorites.toastAdded"));
  } catch (error: any) {
    console.error(error);
    showToast(
      error?.response?.data?.message || t("favorites.toastFailed"),
      "error"
    );
  }
};

  const handleBackToShop = () => {
    window.location.href = "/#products";
  };

  return (
    <main className="min-h-screen bg-cream">
      {/* ==============================
          HEADER
      ============================== */}
      <section className="border-b border-black/10 bg-cream px-6 py-16 sm:px-8 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="flex items-end justify-between gap-6">
            <div>
              <p className="text-[10px] font-medium uppercase tracking-[0.3em] text-black/40">
                {t("favorites.collectionBadge")}
              </p>

              <h1 className="mt-3 font-serif text-4xl font-medium tracking-tight text-black sm:text-5xl lg:text-6xl">
                {t("favorites.title")}
              </h1>

              <div className="mt-4 flex items-center gap-2">
                <div className="h-px w-8 bg-black" />

                <p className="text-xs text-black/50">
                  {favorites.length}{" "}
                  {favorites.length === 1 ? t("favorites.item") : t("favorites.items")} {t("favorites.itemsSaved")}
                </p>
              </div>

              {/* Back to Shop */}
              <button
                type="button"
                onClick={handleBackToShop}
                className="mt-6 inline-flex items-center gap-2 rounded-full border border-black/10 bg-white px-5 py-2.5 text-xs font-medium text-black transition-all duration-300 hover:border-espresso hover:bg-espresso hover:text-white"
              >
                <ShoppingBag
                  size={14}
                  strokeWidth={1.5}
                />
                {t("favorites.backToShop")}
              </button>
            </div>

            <Heart
              size={42}
              strokeWidth={1}
              className="hidden text-black/15 sm:block"
            />
          </div>
        </div>
      </section>

      {/* ==============================
          FAVORITES
      ============================== */}
      <section className="px-6 py-14 sm:px-8 lg:px-10 lg:py-20">
        <div className="mx-auto max-w-7xl">
          {favorites.length === 0 ? (
            <div className="flex min-h-105 flex-col items-center justify-center rounded-3xl border border-black/10 bg-white px-6 text-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#f0eeeb]">
                <Heart
                  size={30}
                  strokeWidth={1.2}
                  className="text-black/50"
                />
              </div>

              <h2 className="mt-6 font-serif text-2xl font-medium text-black sm:text-3xl">
                {t("favorites.emptyTitle")}
              </h2>

              <p className="mt-3 max-w-md text-sm leading-6 text-black/50">
                {t("favorites.emptyText")}
              </p>

              <button
                type="button"
                onClick={handleBackToShop}
                className="
                  mt-7
                  inline-flex
                  items-center
                  gap-2
                  rounded-full
                  bg-espresso
                  px-6
                  py-3
                  text-xs
                  font-medium
                  text-white
                  transition
                  duration-300
                  hover:bg-winter
                  hover:text-espresso
                "
              >
                <ShoppingBag
                  size={15}
                  strokeWidth={1.5}
                />
                {t("favorites.exploreShop")}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4 lg:gap-6">
              {favorites.map((product) => {
                const isInStock = product.stock > 0;
                                const activeDiscount = getDiscountFor(product.id);
                const originalPrice = Number(product.price);
                const percent = getDiscountPercent(activeDiscount);
                const finalPrice = getDiscountedPrice(originalPrice, activeDiscount);
                const hasDiscount = percent > 0 && finalPrice < originalPrice;
                return (
                  <article
                    key={product.id}
                    className="
                      group
                      overflow-hidden
                      rounded-xl
                      border
                      border-black/10
                      bg-white
                      transition
                      duration-500
                      hover:-translate-y-1
                      hover:shadow-[0_15px_40px_rgba(0,0,0,0.08)]
                      sm:rounded-2xl
                      lg:rounded-3xl
                    "
                  >
                    {/* IMAGE */}
                    <div className="relative aspect-square overflow-hidden bg-[#f0eeeb]">
                      {product.image ? (
                        <img
                          src={product.image}
                          alt={product.name}
                          className="
                            h-full
                            w-full
                            object-cover
                            transition
                            duration-700
                            group-hover:scale-105
                          "
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center">
                          <div className="flex h-16 w-16 items-center justify-center rounded-full border border-black/10 bg-white text-2xl">
                            🎁
                          </div>
                        </div>
                      )}

                      {/* STOCK */}
                      <div
                        className={`
                          absolute
                          left-2
                          top-2
                          rounded-full
                          px-2.5
                          py-1.5
                          text-[8px]
                          font-medium
                          uppercase
                          tracking-[0.12em]
                          ${
                            isInStock
                              ? "bg-winter text-espresso"
                              : "bg-espresso text-White"
                          }
                        `}
                      >
                        {isInStock ? t("favorites.inStock") : t("favorites.soldOut")}
                      </div>

                      {/* REMOVE */}
                      <button
                        type="button"
                        onClick={() =>
                          removeFavorite(product.id)
                        }
                        aria-label={`Remove ${product.name} from favorites`}
                        className="
                          absolute
                          right-2
                          top-2
                          flex
                          h-9
                          w-9
                          items-center
                          justify-center
                          rounded-full
                          bg-white
                          text-black
                          shadow-sm
                          transition
                          duration-300
                          hover:bg-[#f73737b0]
                          hover:text-white
                          hover:scale-110
                        "
                      >
                        <Trash2
                          size={15}
                          strokeWidth={1.5}
                        />
                      </button>
                    </div>

                    {/* INFO */}
                    <div className="p-3 sm:p-4 lg:p-5">
                      <p className="hidden text-[9px] uppercase tracking-[0.2em] text-black/40 sm:block">
                        {t("favorites.collection")}
                      </p>

                      <h3 className="mt-1 line-clamp-2 font-serif text-sm font-medium text-black sm:mt-2 sm:text-base lg:text-lg">
                        {product.name}
                      </h3>

                      <div className="mt-3 flex items-center justify-between border-t border-black/10 pt-3">
                                               <div className="flex flex-wrap items-baseline gap-x-2">
                          <span className="font-serif text-base font-medium text-espresso">
                            ${finalPrice.toFixed(2)}
                          </span>

                          {hasDiscount && (
                            <span className="text-xs text-muted line-through">
                              ${originalPrice.toFixed(2)}
                            </span>
                          )}
                        </div>

                        <span className="hidden text-xs text-black/40 sm:block">
                          {product.stock} {t("favorites.available")}
                        </span>
                      </div>

                      {/* BUTTONS */}
                      <div className="mt-3 space-y-2">
                        <Link
                          to={`/products/${product.id}`}
                          className="
                            flex
                            w-full
                            items-center
                            justify-between
                            rounded-xl
                            border
                            border-black/15
                            bg-white
                            px-3
                            py-2.5
                            text-xs
                            font-medium
                            text-black
                            transition
                            duration-300
                            hover:bg-[#f3f1ee]
                          "
                        >
                          <span>{t("favorites.details")}</span>

                          <ArrowUpRight
                            size={15}
                            strokeWidth={1.5}
                          />
                        </Link>

                        <button
                          type="button"
                          disabled={!isInStock}
                          onClick={() =>
                            handleAddToCart(product.id)
                          }
                          className="
                            flex
                            w-full
                            items-center
                            justify-center
                            gap-2
                            rounded-xl
                            bg-espresso
                            px-3
                            py-2.5
                            text-xs
                            font-medium
                            text-white
                            transition
                            duration-300
                            hover:bg-winter
                            hover:text-espresso
                            disabled:cursor-not-allowed
                            disabled:bg-black/20
                          "
                        >
                          <ShoppingBag
                            size={15}
                            strokeWidth={1.5}
                          />

                          {isInStock
                            ? t("favorites.addToCart")
                            : t("favorites.soldOut")}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

export default Favorites;
