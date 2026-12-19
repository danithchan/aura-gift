import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Heart,
  Loader2,
  ShoppingCart,
} from "lucide-react";
import { useTranslation } from "react-i18next";

import type { Product } from "../api/product.api";
import { addToCart } from "../api/cart.api";
import { useCart } from "../context/CartContext";
import { useFavorite } from "../context/FavoriteContext";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { usePromotions } from "../context/PromotionContext";
import { getDiscountPercent, getDiscountedPrice } from "../utils/promotion";

const MAX_ITEMS = 6;
const AUTOPLAY_MS = 4500;

interface NewArrivalsProps {
  products: Product[];
  loading: boolean;
}

function NewArrivals({ products, loading }: NewArrivalsProps) {
  const { t, i18n } = useTranslation();
  const isKm = i18n.language?.startsWith("km") ?? false;
  const navigate = useNavigate();
  const { refreshCart } = useCart();
  const { user } = useAuth();
  const { showToast } = useToast();
  const { toggleFavorite, isFavorite } = useFavorite();
  const { getDiscountFor } = usePromotions();

  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [addingId, setAddingId] = useState<number | null>(null);
  const [cardW, setCardW] = useState(260);

  const startX = useRef(0);
  const moved = useRef(false);

  useEffect(() => {
    const update = () => setCardW(window.innerWidth < 640 ? 210 : 270);
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  const items = useMemo(
    () =>
      [...products]
        .sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        )
        .slice(0, MAX_ITEMS),
    [products]
  );

  const n = items.length;

  useEffect(() => {
    if (paused || n < 2) return;
    const timer = window.setTimeout(
      () => setActive((prev) => (prev + 1) % n),
      AUTOPLAY_MS
    );
    return () => window.clearTimeout(timer);
  }, [active, paused, n]);

  if (!loading && n === 0) return null;

  const go = (index: number) => setActive(((index % n) + n) % n);

  // ---------- price ----------
  const priceOf = (product: Product) => {
    const discount = getDiscountFor(product.id);
    const original = Number(product.price);
    const percent = getDiscountPercent(discount);
    const final = getDiscountedPrice(original, discount);
    return { original, final, has: percent > 0 && final < original };
  };

  // ---------- actions ----------
  const handleAdd = async (product: Product) => {
    if (!localStorage.getItem("customer_token")) {
      showToast(t("favorites.toastLogin"), "error");
      navigate("/login");
      return;
    }
    try {
      setAddingId(product.id);
      await addToCart(product.id, 1);
      await refreshCart();
      showToast(t("productCard.addedToCart", { name: product.name }));
    } catch (error: any) {
      showToast(
        error?.response?.data?.message || t("favorites.toastFailed"),
        "error"
      );
    } finally {
      setAddingId(null);
    }
  };

  const handleFavorite = async (product: Product) => {
    if (!user) {
      showToast(t("productCard.toastLoginFavorite"), "error");
      navigate("/login");
      return;
    }
    try {
      await toggleFavorite({
        ...product,
        description: product.description ?? undefined,
        image: product.image ?? undefined,
      });
    } catch (error: any) {
      showToast(
        error?.response?.data?.message || t("productCard.toastFavoriteFailed"),
        "error"
      );
    }
  };

  // ---------- swipe ----------
  const onPointerDown = (e: React.PointerEvent) => {
    startX.current = e.clientX;
    moved.current = false;
  };
  const onPointerUp = (e: React.PointerEvent) => {
    const delta = e.clientX - startX.current;
    if (Math.abs(delta) > 50) {
      moved.current = true;
      go(active + (delta < 0 ? 1 : -1));
    }
  };

  // ---------- 3D position ----------
  const step = cardW * (cardW < 240 ? 0.6 : 0.8);

  const cardStyle = (d: number): React.CSSProperties => {
    const abs = Math.abs(d);
    const scale = d === 0 ? 1.06 : abs === 1 ? 0.88 : 0.72;
    const rotate = d === 0 ? 0 : d > 0 ? -14 : 14;
    return {
      width: cardW,
      transform: `translateX(calc(-50% + ${d * step}px)) scale(${scale}) rotateY(${rotate}deg)`,
      opacity: abs > 2 ? 0 : abs === 0 ? 1 : abs === 1 ? 0.9 : 0.45,
      zIndex: 10 - abs,
      pointerEvents: abs > 2 ? "none" : "auto",
    };
  };

  return (
    <section className="relative overflow-hidden bg-cream">
      {/* Decoration */}
      <div className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-winter/50 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 bottom-10 h-72 w-72 rounded-full bg-winter/40 blur-3xl" />
      <span
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-16 select-none text-center font-serif text-[9rem] leading-none text-transparent sm:text-[16rem]"
        style={{ WebkitTextStroke: "1px rgba(52,31,26,0.09)" }}
      >
        NEW
      </span>

      <div className="relative z-10 py-16 sm:py-20">
        {/* Heading */}
        <div className="px-5 text-center">
          <p
            className={`text-muted ${
              isKm
                ? "text-sm tracking-normal"
                : "text-[11px] uppercase tracking-[0.3em]"
            }`}
          >
            {t("home.newArrivalsEyebrow", { defaultValue: "Just in" })}
          </p>
          <h2 className="mt-3 font-serif text-4xl font-medium tracking-tight sm:text-5xl">
            {t("home.newArrivals", { defaultValue: "New Arrivals" })}
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-muted">
            {t("home.newArrivalsText", {
              defaultValue: "Our latest gifts, freshly added.",
            })}
          </p>
        </div>

        {loading ? (
          <div className="mt-12 flex justify-center gap-5 overflow-hidden">
            {Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="aspect-3/4 w-48 shrink-0 animate-pulse rounded-3xl bg-line sm:w-60"
              />
            ))}
          </div>
        ) : (
          <>
            {/* STAGE */}
            <div
              className="relative mt-8 touch-pan-y select-none"
              style={{ perspective: 1200, height: (cardW * 4) / 3 + 64 }}
              onMouseEnter={() => setPaused(true)}
              onMouseLeave={() => setPaused(false)}
              onPointerDown={onPointerDown}
              onPointerUp={onPointerUp}
            >
              {items.map((product, index) => {
                let d = index - active;
                if (d > n / 2) d -= n;
                if (d < -n / 2) d += n;

                const isActive = d === 0;
                const price = priceOf(product);
                const favorite = isFavorite(product.id);
                const inStock = product.stock > 0;
                const adding = addingId === product.id;

                return (
                  <div
                    key={product.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => {
                      if (moved.current) {
                        moved.current = false;
                        return;
                      }
                      if (isActive) navigate(`/products/${product.id}`);
                      else go(index);
                    }}
                    onKeyDown={(e) => {
                      if (e.key !== "Enter") return;
                      if (isActive) navigate(`/products/${product.id}`);
                      else go(index);
                    }}
                    className="absolute left-1/2 top-8 cursor-pointer transition-all duration-700 ease-out"
                    style={cardStyle(d)}
                  >
                    <div
                      className={`relative aspect-3/4 overflow-hidden rounded-3xl bg-line ${
                        isActive
                          ? "shadow-[0_25px_60px_rgba(52,31,26,0.28)]"
                          : "shadow-[0_10px_30px_rgba(52,31,26,0.14)]"
                      }`}
                    >
                      {product.image && (
                        <img
                          src={product.image}
                          alt={product.name}
                          draggable={false}
                          className={`h-full w-full object-cover ${
                            inStock ? "" : "opacity-60 grayscale"
                          }`}
                        />
                      )}

                      <div className="absolute inset-x-0 bottom-0 h-1/3 bg-linear-to-t from-espresso/50 to-transparent" />

                      <span className="absolute left-3 top-3 rounded-full bg-cream/90 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-espresso">
                        {t("home.newBadge", { defaultValue: "New" })}
                      </span>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleFavorite(product);
                        }}
                        aria-label={
                          favorite
                            ? t("productCard.removeFavorite")
                            : t("productCard.addFavorite")
                        }
                        aria-pressed={favorite}
                        className={`absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full transition hover:scale-110 ${
                          favorite
                            ? "bg-espresso text-cream"
                            : "bg-cream/90 text-espresso"
                        }`}
                      >
                        <Heart
                          size={16}
                          strokeWidth={1.6}
                          fill={favorite ? "currentColor" : "none"}
                        />
                      </button>

                      {/* Side cards: price only */}
                      {!isActive && (
                        <span className="absolute bottom-3 left-3 rounded-full bg-cream/95 px-3 py-1 text-sm font-semibold text-espresso">
                          ${price.final.toFixed(2)}
                        </span>
                      )}

                      {/* Active card: glass info panel */}
                      <div
                        className={`absolute inset-x-2.5 bottom-2.5 flex items-center justify-between gap-3 rounded-2xl bg-cream/85 p-3 backdrop-blur-md transition duration-500 ${
                          isActive
                            ? "translate-y-0 opacity-100"
                            : "pointer-events-none translate-y-3 opacity-0"
                        }`}
                      >
                        <div className="min-w-0">
                          <h3 className="line-clamp-1 font-serif text-lg font-medium leading-tight text-espresso">
                            {product.name}
                          </h3>
                          <p className="mt-0.5 flex items-baseline gap-1.5">
                            <span className="text-base font-semibold text-espresso">
                              ${price.final.toFixed(2)}
                            </span>
                            {price.has && (
                              <span className="text-xs text-muted line-through">
                                ${price.original.toFixed(2)}
                              </span>
                            )}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleAdd(product);
                          }}
                          disabled={!inStock || adding}
                          aria-label={t("productCard.addToCartLabel", {
                            name: product.name,
                          })}
                          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-espresso text-cream transition hover:scale-105 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          {adding ? (
                            <Loader2 size={18} className="animate-spin" />
                          ) : (
                            <ShoppingCart size={18} />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Arrows */}
              {n > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => go(active - 1)}
                    aria-label="Previous"
                    className="absolute left-3 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-cream text-espresso shadow-md transition hover:bg-espresso hover:text-cream sm:left-10"
                  >
                    <ArrowLeft size={18} />
                  </button>
                  <button
                    type="button"
                    onClick={() => go(active + 1)}
                    aria-label="Next"
                    className="absolute right-3 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-cream text-espresso shadow-md transition hover:bg-espresso hover:text-cream sm:right-10"
                  >
                    <ArrowRight size={18} />
                  </button>
                </>
              )}
            </div>

            {/* DOTS + COUNTER */}
            <div className="mt-2 flex items-center justify-center gap-4">
              <div className="flex items-center gap-2">
                {items.map((_, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => setActive(index)}
                    aria-label={`Go to ${index + 1}`}
                    className={`h-2 rounded-full transition-all duration-300 ${
                      index === active
                        ? "w-6 bg-espresso"
                        : "w-2 bg-espresso/25 hover:bg-espresso/50"
                    }`}
                  />
                ))}
              </div>
              <span className="text-xs tracking-[0.25em] text-muted">
                {String(active + 1).padStart(2, "0")} /{" "}
                {String(n).padStart(2, "0")}
              </span>
            </div>
          </>
        )}
      </div>
    </section>
  );
}

export default NewArrivals;