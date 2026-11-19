import { useEffect, useState } from "react";

import { useNavigate } from "react-router-dom";

import {
  AlertCircle,
  ArrowRight,
  Check,
  Loader2,
  Sparkles,
  ShoppingBag,
  X,
} from "lucide-react";

import {
  getActivePromotions,
  type Promotion,
} from "../api/promotionApi";

import { addToCart } from "../api/cart.api";

import { useCart } from "../context/CartContext";

function PromotionSection() {
  const navigate = useNavigate();

  const { refreshCart } = useCart();

  const [promotions, setPromotions] = useState<Promotion[]>([]);

  const [loading, setLoading] = useState(true);

  // Use promotion.id (not product.id) so two promotions
  // sharing one product don't affect each other
  const [addingId, setAddingId] = useState<number | null>(null);

  const [addedId, setAddedId] = useState<number | null>(null);

  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // ==========================================
  // LOAD PROMOTIONS
  // ==========================================

  useEffect(() => {
    let isMounted = true;

    const loadPromotions = async () => {
      try {
        const data = await getActivePromotions();

        if (isMounted) {
          setPromotions(data);
        }
      } catch (error) {
        console.error("❌ Failed to load promotions:", error);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadPromotions();

    return () => {
      isMounted = false;
    };
  }, []);

  // ==========================================
  // AUTO HIDE ERROR MESSAGE
  // ==========================================

  useEffect(() => {
    if (!errorMessage) return;

    const timer = window.setTimeout(() => {
      setErrorMessage(null);
    }, 3500);

    return () => window.clearTimeout(timer);
  }, [errorMessage]);

  // ==========================================
  // ADD PROMOTION PRODUCT TO CART
  // ==========================================

  const handleAddToCart = async (promotion: Promotion) => {
    const product = promotion.product;

    if (!product) {
      setErrorMessage("This promotion has no product available.");
      return;
    }

    if (product.stock <= 0) {
      setErrorMessage("Sorry, this product is out of stock.");
      return;
    }

    // ==========================================
    // CHECK LOGIN TOKEN
    // ==========================================

    const token = localStorage.getItem("customer_token");

    if (!token) {
      navigate("/login");
      return;
    }

    try {
      setAddingId(promotion.id);
      setErrorMessage(null);

      await addToCart(product.id, 1);

      await refreshCart();

      setAddedId(promotion.id);

      window.setTimeout(() => {
        setAddedId((current) =>
          current === promotion.id ? null : current
        );
      }, 1800);
    } catch (error: any) {
      console.error("❌ Failed to add product to cart:", error);

      // ==========================================
      // INVALID / EXPIRED TOKEN
      // ==========================================

      if (
        error?.response?.status === 401 ||
        error?.response?.status === 403
      ) {
        // FIX: correct key names
        localStorage.removeItem("customer_token");
        localStorage.removeItem("customer_user");

        navigate("/login");
        return;
      }

      setErrorMessage(
        error?.response?.data?.message ||
          "Failed to add product to cart. Please try again."
      );
    } finally {
      setAddingId(null);
    }
  };

  // Don't show section if there are no active promotions
  if (!loading && promotions.length === 0) {
    return null;
  }

  return (
    <section
      id="promotions"
      className="border-t border-black/5 bg-[#f1eeea] px-6 py-20 sm:px-8 lg:px-10"
    >
      <div className="mx-auto max-w-7xl">

        {/* =========================
            ERROR TOAST
        ========================= */}

        {errorMessage && (
          <div
            role="alert"
            className="fixed bottom-6 left-1/2 z-50 flex w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 items-center gap-3 rounded-2xl border border-black/10 bg-white px-4 py-3 text-sm shadow-xl"
          >
            <AlertCircle
              size={18}
              className="shrink-0 text-red-500"
            />

            <span className="flex-1 text-black/70">
              {errorMessage}
            </span>

            <button
              type="button"
              onClick={() => setErrorMessage(null)}
              aria-label="Dismiss"
              className="text-black/40 transition hover:text-black"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {/* =========================
            SECTION HEADER
        ========================= */}

        <div className="mb-12 text-center">

          <div className="mb-4 flex items-center justify-center gap-3">

            <span className="h-px w-8 bg-black" />

            <span className="text-[11px] font-semibold uppercase tracking-[0.28em] text-black/50">
              Special Promotion
            </span>

            <span className="h-px w-8 bg-black" />

          </div>

          <h2 className="font-serif text-4xl tracking-[-0.03em] sm:text-5xl">
            Something a little{" "}
            <span className="font-normal italic">special</span>
          </h2>

          <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-black/50">
            Discover our latest offers and make every gift a
            little more special.
          </p>

        </div>

        {/* =========================
            LOADING
        ========================= */}

        {loading ? (

          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">

            {Array.from({ length: 4 }).map((_, index) => (

              <div
                key={index}
                className="overflow-hidden rounded-3xl border border-black/5 bg-white"
              >

                <div className="aspect-4/5 animate-pulse bg-black/5" />

                <div className="space-y-3 p-4">

                  <div className="h-2.5 w-16 animate-pulse rounded bg-black/5" />

                  <div className="h-4 w-3/4 animate-pulse rounded bg-black/5" />

                  <div className="h-3 w-full animate-pulse rounded bg-black/5" />

                </div>

              </div>
            ))}

          </div>

        ) : (

          /* =========================
             PROMOTION CARDS
             flex + justify-center keeps 1-2 cards centered
          ========================= */

          <div className="flex flex-wrap justify-center gap-4">

            {promotions.map((promotion) => {

              const product = promotion.product;

              const isAdding = addingId === promotion.id;

              const isAdded = addedId === promotion.id;

              const isOutOfStock = !!product && product.stock <= 0;

              const isDisabled =
                !product || isOutOfStock || addingId !== null;

              return (

                <article
                  key={promotion.id}
                  className="group w-[calc(50%-0.5rem)] overflow-hidden rounded-3xl border border-black/8 bg-white transition-all duration-300 hover:-translate-y-1 hover:shadow-xl md:w-[calc(33.333%-0.7rem)] lg:w-[calc(25%-0.75rem)]"
                >

                  {/* =========================
                      IMAGE
                  ========================= */}

                  <div className="relative aspect-4/5 overflow-hidden bg-[#f3f1ee]">

                    {promotion.image ? (

                      <img
                        src={promotion.image}
                        alt={promotion.title}
                        loading="lazy"
                        className={`h-full w-full object-cover transition-transform duration-700 group-hover:scale-105 ${
                          isOutOfStock ? "opacity-60" : ""
                        }`}
                      />

                    ) : (

                      <div className="flex h-full w-full items-center justify-center">

                        <Sparkles
                          size={28}
                          strokeWidth={1.2}
                          className="text-black/20"
                        />

                      </div>
                    )}

                    {/* DISCOUNT BADGE */}

                    {promotion.discount && (

                      <div className="absolute left-3 top-3">

                        <span className="inline-flex rounded-full bg-black px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-white">
                          {promotion.discount}
                        </span>

                      </div>
                    )}

                    {/* OUT OF STOCK BADGE */}

                    {isOutOfStock && (

                      <div className="absolute right-3 top-3">

                        <span className="inline-flex rounded-full bg-white px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-black shadow-sm">
                          Sold out
                        </span>

                      </div>
                    )}

                    {/* IMAGE OVERLAY */}

                    <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/20 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

                  </div>

                  {/* =========================
                      CONTENT
                  ========================= */}

                  <div className="p-4">

                    <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-black/35">
                      Special Offer
                    </p>

                    <h3 className="font-serif text-lg leading-tight tracking-[-0.02em] sm:text-xl">
                      {promotion.title}
                    </h3>

                    {promotion.description && (

                      <p className="mt-2 line-clamp-2 text-xs leading-5 text-black/50">
                        {promotion.description}
                      </p>
                    )}

                    {/* PRODUCT INFO */}

                    {product && (

                      <div className="mt-3 flex items-baseline justify-between gap-2">

                        <p className="truncate text-xs text-black/45">
                          {product.name}
                        </p>

                        <p className="shrink-0 text-sm font-medium">
                          ${Number(product.price).toFixed(2)}
                        </p>

                      </div>
                    )}

                    {/* =========================
                        ADD TO CART
                    ========================= */}

                    <button
                      type="button"
                      disabled={isDisabled}
                      onClick={() => handleAddToCart(promotion)}
                      className={`
                        group/button mt-4
                        inline-flex w-full
                        items-center justify-center
                        gap-2 rounded-full
                        px-4 py-3
                        text-[11px]
                        font-semibold
                        uppercase
                        tracking-[0.12em]
                        transition-all
                        disabled:cursor-not-allowed
                        ${
                          isAdded
                            ? "bg-emerald-600 text-white"
                            : "bg-black text-white hover:bg-black/80 disabled:bg-black/15 disabled:text-black/40"
                        }
                      `}
                    >

                      {isAdding ? (

                        <>
                          <Loader2
                            size={14}
                            className="animate-spin"
                          />
                          Adding...
                        </>

                      ) : isAdded ? (

                        <>
                          <Check size={14} />
                          Added to Cart
                        </>

                      ) : isOutOfStock ? (

                        <>Out of Stock</>

                      ) : !product ? (

                        <>Unavailable</>

                      ) : (

                        <>
                          <ShoppingBag size={14} />

                          Add to Cart

                          <ArrowRight
                            size={14}
                            className="transition-transform duration-300 group-hover/button:translate-x-1"
                          />
                        </>

                      )}

                    </button>

                  </div>

                </article>
              );
            })}

          </div>
        )}

        {/* =========================
            BOTTOM NOTE
        ========================= */}

        {!loading && promotions.length > 0 && (

          <div className="mt-10 flex items-center justify-center gap-2 text-[10px] uppercase tracking-[0.18em] text-black/35">

            <Sparkles size={12} />

            <span>Thoughtfully chosen for special moments</span>

          </div>
        )}

      </div>
    </section>
  );
}

export default PromotionSection;