import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Check,
  ChevronRight,
  Gift,
  Minus,
  Plus,
  Share2,
  ShoppingBag,
  Truck,
} from "lucide-react";

import { getProductById } from "../api/product.api";
import { addToCart } from "../api/cart.api";

import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { useToast } from "../context/ToastContext";
import { usePromotions } from "../context/PromotionContext";
import Navbar from "../components/Navbar";
import { getDiscountPercent, getDiscountedPrice } from "../utils/promotion";
import { translateCategory } from "../utils/categoryTranslation";

function ProductDetails() {
  const { t } = useTranslation();
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { refreshCart } = useCart();
  const { showToast } = useToast();
  const { getDiscountFor } = usePromotions();

  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [buying, setBuying] = useState(false);
  const [quantity, setQuantity] = useState(1);

  // =========================
  // LOAD PRODUCT
  // =========================
  useEffect(() => {
    const controller = new AbortController();

    const loadProduct = async () => {
      try {
        if (!id) return;

        const data = await getProductById(Number(id), controller.signal);

        if (controller.signal.aborted) return;
        setProduct(data);
        setQuantity(1);
      } catch (error) {
        if (!controller.signal.aborted) {
          console.error("Failed to load product:", error);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    void loadProduct();

    return () => controller.abort();
  }, [id]);

  // =========================
  // ACTIONS
  // =========================
  const handleAddToCart = async () => {
    if (!user) {
      showToast(t("productDetails.toastLogin"), "error");
      navigate("/login");
      return;
    }
    if (!product) return;

    try {
      setAdding(true);
      await addToCart(product.id, quantity);
      await refreshCart();
      showToast(`${product.name} ${t("productDetails.toastAdded")}`);
    } catch (error: any) {
      showToast(
        error?.response?.data?.message || t("productDetails.toastFailed"),
        "error"
      );
    } finally {
      setAdding(false);
    }
  };

  const handleBuyNow = async () => {
    if (!user) {
      showToast(t("productDetails.toastLogin"), "error");
      navigate("/login");
      return;
    }
    if (!product) return;

    try {
      setBuying(true);
      await addToCart(product.id, quantity);
      await refreshCart();
      navigate("/checkout");
    } catch (error: any) {
      showToast(
        error?.response?.data?.message || t("productDetails.toastContinueFailed"),
        "error"
      );
    } finally {
      setBuying(false);
    }
  };

  const handleShare = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: product?.name, url });
      } else {
        await navigator.clipboard.writeText(url);
        showToast(t("productDetails.toastLinkCopied"));
      }
    } catch {
      /* user cancelled */
    }
  };

  // =========================
  // LOADING
  // =========================
  if (loading) {
    return (
      <div className="min-h-screen bg-cream text-espresso">
        <Navbar />

        <div className="flex min-h-[70vh] items-center justify-center px-6">
          <div className="text-center">
            <div className="mx-auto mb-5 flex h-14 w-14 animate-pulse items-center justify-center rounded-full bg-espresso">
              <ShoppingBag size={22} className="text-cream" />
            </div>

            <p className="font-serif text-2xl italic">{t("productDetails.loading")}</p>
          </div>
        </div>
      </div>
    );
  }

  // =========================
  // PRODUCT NOT FOUND
  // =========================
  if (!product) {
    return (
      <div className="min-h-screen bg-cream text-espresso">
        <Navbar />

        <main className="flex min-h-[70vh] items-center justify-center px-6">
          <div className="text-center">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-line/50">
              <ShoppingBag
                size={28}
                strokeWidth={1.5}
                className="text-muted"
              />
            </div>

             <h1 className="mt-6 font-serif text-4xl">
               {t("productDetails.notFound").split(" ")[0]} <span className="italic">{t("productDetails.notFound").split(" ").slice(1).join(" ")}</span>
             </h1>

             <p className="mx-auto mt-4 max-w-sm text-sm leading-7 text-muted">
               {t("productDetails.notFoundText")}
             </p>

             <Link
               to="/"
               className="mt-8 inline-flex items-center gap-3 rounded-full bg-espresso px-7 py-3.5 text-sm font-semibold text-cream transition hover:opacity-85"
             >
               <ArrowLeft size={15} />
               {t("productDetails.backHome")}
             </Link>
          </div>
        </main>
      </div>
    );
  }

  // =========================
  // PRICE
  // =========================
  const isInStock = product.stock > 0;
  const isLowStock = isInStock && product.stock <= 5;
  const activeDiscount = getDiscountFor(product.id);
  const originalPrice = Number(product.price);
  const percent = getDiscountPercent(activeDiscount);
  const finalPrice = getDiscountedPrice(originalPrice, activeDiscount);
  const hasDiscount = percent > 0 && finalPrice < originalPrice;
  const rawCategoryName = product.category?.name;
  const categoryName = translateCategory(rawCategoryName, t);

  // =========================
  // ACTION BLOCK (used on desktop + mobile bar)
  // =========================
  const quantitySelector = (
    <div className="flex h-12 shrink-0 items-center rounded-full border border-line bg-white">
      <button
        type="button"
        aria-label={t("productDetails.decreaseQuantity")}
        disabled={quantity <= 1}
        onClick={() => setQuantity((q) => q - 1)}
        className="flex h-12 w-10 items-center justify-center text-espresso transition hover:opacity-60 disabled:opacity-30"
      >
        <Minus size={15} />
      </button>

      <span className="w-7 text-center text-sm font-semibold">{quantity}</span>

      <button
        type="button"
        aria-label={t("productDetails.increaseQuantity")}
        disabled={quantity >= product.stock}
        onClick={() => setQuantity((q) => q + 1)}
        className="flex h-12 w-10 items-center justify-center text-espresso transition hover:opacity-60 disabled:opacity-30"
      >
        <Plus size={15} />
      </button>
    </div>
  );

  const actionButtons = (
    <div className="flex min-w-0 flex-1 gap-2 sm:gap-3">
      <button
        type="button"
        onClick={handleAddToCart}
        disabled={!isInStock || adding || buying}
        className="flex h-12 min-w-0 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full border border-espresso px-3 text-[13px] font-medium text-espresso transition hover:bg-espresso hover:text-cream disabled:cursor-not-allowed disabled:opacity-40 sm:text-sm"
      >
        <ShoppingBag
          size={15}
          strokeWidth={1.8}
          className="hidden min-[400px]:block"
        />
        {adding ? t("productDetails.adding") : t("productDetails.addToCart")}
      </button>

      <button
        type="button"
        onClick={handleBuyNow}
        disabled={!isInStock || adding || buying}
        className="flex h-12 min-w-0 flex-1 items-center justify-center whitespace-nowrap rounded-full bg-espresso px-3 text-[13px] font-medium text-cream shadow-[0_8px_24px_rgba(52,31,26,0.15)] transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none disabled:hover:translate-y-0 sm:text-sm"
      >
        {buying ? t("productDetails.buying") : t("productDetails.buyNow")}
      </button>
    </div>
  );

  return (
    <div className="min-h-screen bg-cream text-espresso">
      <Navbar />

      <main className="mx-auto max-w-6xl pb-28 sm:px-8 lg:px-10 lg:pb-20 lg:pt-8">
        {/* Breadcrumb (desktop) */}
        {/* Back + Breadcrumb (desktop) */}
<div className="mb-8 hidden items-center gap-4 lg:flex">
  <Link
    to="/"
    aria-label={t("productDetails.back")}
    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line bg-white text-espresso transition hover:bg-espresso hover:text-cream"
  >
    <ArrowLeft size={18} />
  </Link>

  <nav
    aria-label="Breadcrumb"
    className="flex items-center gap-2 text-xs text-muted"
  >
    <Link to="/" className="transition hover:text-espresso">
      {t("productDetails.home")}
    </Link>
    <ChevronRight size={12} />
    {categoryName && (
      <>
        <span>{categoryName}</span>
        <ChevronRight size={12} />
      </>
    )}
    <span className="max-w-xs truncate text-espresso">{product.name}</span>
  </nav>
</div>

       <div className="grid lg:grid-cols-[0.85fr_1fr] lg:gap-14">
          {/* IMAGE */}
          <div className="lg:sticky lg:top-28 lg:self-start">
           <div className="relative aspect-square w-full overflow-hidden bg-cream-deep sm:rounded-3xl lg:max-h-140">
              {product.image ? (
                <img
                  src={product.image}
                  alt={product.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center">
                  <ShoppingBag
                    size={64}
                    strokeWidth={1}
                    className="text-muted"
                  />
                </div>
              )}

              {hasDiscount && (
                <span className="absolute bottom-4 left-4 rounded-full bg-red-800 px-3.5 py-1.5 text-xs font-semibold text-white shadow-md">
                  −{percent}%
                </span>
              )}

              <Link
                to="/"
                aria-label={t("productDetails.back")}
                className="absolute left-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-espresso shadow-sm backdrop-blur transition hover:bg-espresso hover:text-cream lg:hidden"
              >
                <ArrowLeft size={18} />
              </Link>

              <button
                type="button"
                onClick={handleShare}
                aria-label={t("productDetails.share")}
                className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-espresso shadow-sm backdrop-blur transition hover:bg-espresso hover:text-cream"
              >
                <Share2 size={17} />
              </button>
            </div>
          </div>

          {/* INFO */}
          <div className="px-5 pt-8 sm:px-0 lg:pt-2">
            {categoryName && (
              <p className="text-[11px] uppercase tracking-[0.3em] text-muted">
                {categoryName}
              </p>
            )}

            <h1 className="mt-3 font-serif text-4xl font-medium leading-tight tracking-tight sm:text-5xl">
              {product.name}
            </h1>

            {/* Price */}
            <div className="mt-5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <p className="font-serif text-3xl font-medium">
                ${finalPrice.toFixed(2)}
              </p>

              {hasDiscount && (
                <p className="text-base text-muted line-through">
                  ${originalPrice.toFixed(2)}
                </p>
              )}
            </div>

            {/* Stock */}
            <div className="mt-4">
              {isInStock ? (
                <span className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-3.5 py-1.5 text-xs text-espresso">
                  <Check size={13} />
                  {isLowStock
                    ? `${t("productDetails.only")} ${product.stock} ${t("productDetails.left")}`
                    : `${product.stock} ${t("productDetails.available")}`}
                </span>
              ) : (
                <span className="inline-flex items-center rounded-full bg-red-50 px-3.5 py-1.5 text-xs font-medium text-red-600">
                  {t("productDetails.outOfStock")}
                </span>
              )}
            </div>

            <div className="my-8 border-t border-line" />

            {/* Description */}
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-espresso">
                {t("productDetails.aboutGift")}
              </p>
              <p className="mt-3 text-sm leading-7 text-muted">
                {product.description ||
                  t("productDetails.defaultDescription")}
              </p>
            </div>

            {/* Desktop actions */}
            <div className="mt-8 hidden items-center gap-3 lg:flex">
              {quantitySelector}
              {actionButtons}
            </div>

            {/* Perks */}
            <ul className="mt-8 space-y-3 rounded-2xl border border-line bg-white/60 p-5">
              <li className="flex items-center gap-3 text-sm text-espresso">
                <Truck size={17} strokeWidth={1.6} className="shrink-0" />
                {t("productDetails.freeDelivery")}
              </li>
              <li className="flex items-center gap-3 text-sm text-espresso">
                <Gift size={17} strokeWidth={1.6} className="shrink-0" />
                {t("productDetails.chosenByChiro")}
              </li>
            </ul>
          </div>
        </div>
      </main>

      {/* MOBILE STICKY BAR */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 backdrop-blur lg:hidden">
        <div className="mx-auto flex max-w-6xl items-center gap-2 px-3 py-3 sm:gap-3 sm:px-8">
          {quantitySelector}
          {actionButtons}
        </div>
      </div>
    </div>
  );
}

export default ProductDetails;