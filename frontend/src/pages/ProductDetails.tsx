import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Check,
  Minus,
  Plus,
  Share2,
  ShoppingBag,
} from "lucide-react";

import { getProductById } from "../api/product.api";
import { addToCart } from "../api/cart.api";

import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { useToast } from "../context/ToastContext";
import { usePromotions } from "../context/PromotionContext";
import Navbar from "../components/Navbar";
import { getDiscountPercent, getDiscountedPrice } from "../utils/promotion";

function ProductDetails() {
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
      showToast("Please login first.", "error");
      navigate("/login");
      return;
    }
    if (!product) return;

    try {
      setAdding(true);
      await addToCart(product.id, quantity);
      await refreshCart();
      showToast(`${product.name} added to cart.`);
    } catch (error: any) {
      showToast(
        error?.response?.data?.message || "Failed to add product to cart.",
        "error"
      );
    } finally {
      setAdding(false);
    }
  };

  const handleBuyNow = async () => {
    if (!user) {
      showToast("Please login first.", "error");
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
        error?.response?.data?.message || "Failed to continue.",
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
        showToast("Link copied.");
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
            <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-espresso">
              <ShoppingBag size={22} className="text-cream" />
            </div>

            <p className="font-serif text-2xl italic">Loading gift...</p>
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
              Product <span className="italic">not found</span>
            </h1>

            <p className="mx-auto mt-4 max-w-sm text-sm leading-7 text-muted">
              The gift you are looking for may have been removed or is no
              longer available.
            </p>

            <Link
              to="/"
              className="mt-8 inline-flex items-center gap-3 rounded-full bg-espresso px-7 py-3.5 text-sm font-semibold text-cream transition hover:opacity-85"
            >
              <ArrowLeft size={15} />
              Back to Home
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
  const activeDiscount = getDiscountFor(product.id);
  const originalPrice = Number(product.price);
  const percent = getDiscountPercent(activeDiscount);
  const finalPrice = getDiscountedPrice(originalPrice, activeDiscount);
  const hasDiscount = percent > 0 && finalPrice < originalPrice;

  return (
    <div className="min-h-screen bg-cream text-espresso">
      <Navbar />

      <main className="mx-auto max-w-6xl pb-32 lg:px-10 lg:py-10">
        <div className="grid lg:grid-cols-2 lg:gap-14">
          {/* IMAGE */}
          <div className="relative aspect-square w-full overflow-hidden bg-line lg:rounded-3xl">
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

            <Link
              to="/"
              aria-label="Back"
              className="absolute left-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-cream/90 text-espresso shadow-sm backdrop-blur transition hover:bg-winter"
            >
              <ArrowLeft size={18} />
            </Link>

            <button
              type="button"
              onClick={handleShare}
              aria-label="Share"
              className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-cream/90 text-espresso shadow-sm backdrop-blur transition hover:bg-winter"
            >
              <Share2 size={17} />
            </button>
          </div>

          {/* INFO */}
          <div className="px-5 pt-6 sm:px-8 lg:px-0 lg:pt-4">
            <h1 className="font-serif text-3xl font-semibold leading-tight sm:text-4xl">
              {product.name}
            </h1>

            <div className="mt-3 flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <p className="font-serif text-2xl font-semibold">
                ${finalPrice.toFixed(2)}
              </p>

              {hasDiscount && (
                <>
                  <p className="text-base text-muted line-through">
                    ${originalPrice.toFixed(2)}
                  </p>
                  <span className="rounded-full bg-red-800 px-3 py-1 text-xs font-semibold text-white">
                    −{percent}%
                  </span>
                </>
              )}
            </div>

            {/* Stock */}
            <div className="mt-4 flex items-center gap-2 text-sm">
              {isInStock ? (
                <>
                  <Check size={15} className="text-espresso" />
                  <span>{product.stock} available</span>
                </>
              ) : (
                <span className="font-medium text-red-500">Out of stock</span>
              )}
            </div>

            {/* Description */}
            <div className="mt-6 rounded-2xl border border-line bg-white/60 p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
                About this gift
              </p>
              <p className="mt-3 text-sm leading-7 text-espresso/75">
                {product.description ||
                  "A special gift thoughtfully selected by Chiro."}
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* STICKY BAR */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-cream/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3 sm:px-8 lg:px-10">
          {/* Quantity */}
          <div className="flex h-12 items-center rounded-full border border-line bg-white">
            <button
              type="button"
              aria-label="Decrease quantity"
              disabled={quantity <= 1}
              onClick={() => setQuantity((q) => q - 1)}
              className="flex h-12 w-10 items-center justify-center text-espresso disabled:opacity-30"
            >
              <Minus size={16} />
            </button>

            <span className="w-6 text-center text-sm font-semibold">
              {quantity}
            </span>

            <button
              type="button"
              aria-label="Increase quantity"
              disabled={quantity >= product.stock}
              onClick={() => setQuantity((q) => q + 1)}
              className="flex h-12 w-10 items-center justify-center text-espresso disabled:opacity-30"
            >
              <Plus size={16} />
            </button>
          </div>

          {/* Add to cart + Buy now */}
          <div className="flex h-12 flex-1 overflow-hidden rounded-full border border-espresso">
            <button
              type="button"
              onClick={handleAddToCart}
              disabled={!isInStock || adding || buying}
              className="flex flex-1 items-center justify-center gap-2 bg-cream text-sm font-semibold text-espresso transition hover:bg-winter disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ShoppingBag size={16} />
              {adding ? "Adding..." : "Add to Cart"}
            </button>

            <button
              type="button"
              onClick={handleBuyNow}
              disabled={!isInStock || adding || buying}
              className="flex flex-1 items-center justify-center bg-espresso text-sm font-semibold text-cream transition hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {buying ? "Please wait..." : "Buy Now"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProductDetails;