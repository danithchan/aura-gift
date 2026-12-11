import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import {
  ArrowLeft,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  Tag,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";

import {
  updateCartItem,
  removeCartItem,
  clearCart,
} from "../api/cart.api";
import { useToast } from "../context/ToastContext";
import { useCart, type CartData } from "../context/CartContext";
import {
  FREE_SHIPPING_THRESHOLD,
  SHIPPING_FEES,
} from "../utils/shipping";
const isAuthError = (error: unknown) =>
  axios.isAxiosError(error) &&
  (error.response?.status === 401 || error.response?.status === 403);

const getApiErrorMessage = (error: unknown, fallback: string) => {
  if (!axios.isAxiosError<{ message?: string }>(error)) {
    return fallback;
  }

  return error.response?.data?.message || fallback;
};

const clearCustomerSession = () => {
  localStorage.removeItem("customer_token");
  localStorage.removeItem("customer_user");
};

function Cart() {
  const navigate = useNavigate();

  const { ensureCartLoaded, refreshCart } = useCart();

  const [cart, setCart] = useState<CartData | null>(null);

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
const { showToast } = useToast();
  const [updatingProductId, setUpdatingProductId] =
    useState<number | null>(null);

  const [removingProductId, setRemovingProductId] =
    useState<number | null>(null);

  const [clearing, setClearing] = useState(false);

  const handleCartLoadError = useCallback((error: unknown) => {
    console.error("❌ Failed to load cart:", error);

    if (isAuthError(error)) {
      clearCustomerSession();
      navigate("/login");
      return;
    }

    setCart(null);
    setLoadError(
      getApiErrorMessage(error, "Failed to load your cart. Please try again.")
    );
  }, [navigate]);

  const loadCart = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const data = await ensureCartLoaded(true);
      if (data) {
        setCart(data);
      }
    } catch (error: unknown) {
      handleCartLoadError(error);
    } finally {
      setLoading(false);
    }
  }, [ensureCartLoaded, handleCartLoadError]);

  const refreshCartPage = useCallback(async () => {
    setLoading(true);
    setLoadError(null);

    try {
      const data = await refreshCart();

      if (data) {
        setCart(data);
      } else {
        await loadCart();
      }
    } finally {
      setLoading(false);
    }
  }, [loadCart, refreshCart]);

  useEffect(() => {
    const token =
      localStorage.getItem("customer_token");

    if (!token) {
      navigate("/login");
      return;
    }

    let active = true;

    setLoading(true);
    setLoadError(null);

    ensureCartLoaded(true)
      .then((data) => {
        if (active && data) {
          setCart(data);
          setLoadError(null);
        }
      })
      .catch((error: unknown) => {
        if (active) {
          handleCartLoadError(error);
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [ensureCartLoaded, handleCartLoadError, navigate]);

  const items = cart?.items || [];

  /*
   * These values are calculated by the backend.
   *
   * originalSubtotal = price before discount
   * subtotal         = price after discount
   * discountAmount   = amount saved
   * total            = final amount to pay
   */
  const originalSubtotal = Number(
    cart?.originalSubtotal ?? 0
  );

  const subtotal = Number(
    cart?.subtotal ?? cart?.total ?? 0
  );

  const discountAmount = Number(
    cart?.discountAmount ?? 0
  );

  const total = Number(
    cart?.total ?? subtotal
  );

  const handleUpdateQuantity = async (
    productId: number,
    quantity: number,
    stock: number
  ) => {
    if (quantity < 1) {
      return;
    }

  if (quantity > stock) {
  showToast(
    `Only ${stock} item${stock > 1 ? "s" : ""} available in stock.`,
    "error"
  );
  return;
}

    try {
      setUpdatingProductId(productId);

      await updateCartItem(
        productId,
        quantity
      );

      await refreshCartPage();
    } catch (error: unknown) {
      console.error(
        "❌ Failed to update cart:",
        error
      );

      if (isAuthError(error)) {
        clearCustomerSession();
        navigate("/login");
        return;
      }

      showToast(getApiErrorMessage(error, "Failed to update cart."), "error");
    } finally {
      setUpdatingProductId(null);
    }
  };

  const handleRemove = async (
    productId: number
  ) => {
    try {
      setRemovingProductId(productId);

      await removeCartItem(productId);

      await refreshCartPage();
    } catch (error: unknown) {
      console.error(
        "❌ Failed to remove cart item:",
        error
      );

      if (isAuthError(error)) {
        clearCustomerSession();
        navigate("/login");
        return;
      }

      alert(
        getApiErrorMessage(error, "Failed to remove item.")
      );
    } finally {
      setRemovingProductId(null);
    }
  };

  const handleClearCart = async () => {
    if (items.length === 0) {
      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to clear your cart?"
    );

    if (!confirmed) {
      return;
    }

    try {
      setClearing(true);

      await clearCart();

      await refreshCartPage();
    } catch (error: unknown) {
      console.error(
        "❌ Failed to clear cart:",
        error
      );

      if (isAuthError(error)) {
        clearCustomerSession();
        navigate("/login");
        return;
      }

      alert(
        getApiErrorMessage(error, "Failed to clear cart.")
      );
    } finally {
      setClearing(false);
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-cream px-5 py-20 text-espresso sm:px-8 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="flex min-h-[50vh] items-center justify-center">
            <div className="flex items-center gap-3 text-muted">
              <Loader2
                size={20}
                className="animate-spin"
              />

              <span className="text-sm">
                Loading your cart...
              </span>
            </div>
          </div>
        </div>
      </main>
    );
  }

  if (loadError) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-cream px-5 py-16 sm:px-8 lg:px-10">
        <div className="max-w-md text-center">
          <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full border border-line bg-white">
            <ShoppingBag
              size={30}
              strokeWidth={1.3}
              className="text-muted"
            />
          </div>

          <h1 className="font-serif text-3xl text-espresso">
            Unable to load your cart
          </h1>
          <p role="alert" className="mt-3 text-sm leading-6 text-muted">
            {loadError}
          </p>

          <button
            type="button"
            onClick={loadCart}
            className="mt-8 inline-flex items-center gap-2 rounded-full bg-espresso px-6 py-3.5 text-sm font-medium text-cream transition hover:bg-winter hover:text-espresso"
          >
            <RefreshCw size={16} />
            Try again
          </button>
        </div>
      </main>
    );
  }

  if (items.length === 0) {
    return (
      <main className="min-h-screen bg-cream px-5 py-16 sm:px-8 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="mb-10">
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-black/50 transition hover:text-black"
            >
              <ArrowLeft size={14} />
              Continue Shopping
            </Link>
          </div>

          <div className="flex min-h-[55vh] items-center justify-center">
            <div className="max-w-md text-center">
              <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-white/70 shadow-sm">
                <ShoppingBag
                  size={30}
                  strokeWidth={1.3}
                  className="text-black/40"
                />
              </div>

              <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.28em] text-black/35">
                Your Cart
              </p>

              <h1 className="font-serif text-4xl tracking-[-0.03em] sm:text-5xl">
                Your cart is{" "}
                <span className="italic">
                  empty
                </span>
              </h1>

              <p className="mx-auto mt-4 max-w-sm text-sm leading-7 text-black/50">
                Looks like you haven't added
                anything to your cart yet.
                Discover something special for
                yourself or someone you love.
              </p>

              <Link
                to="/"
                className="mt-8 inline-flex items-center gap-2 rounded-full bg-espresso px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-white transition-all duration-300 hover:bg-black/80 hover:shadow-lg"
              >
                Start Shopping
                <ArrowLeft
                  size={14}
                  className="rotate-180"
                />
              </Link>
            </div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-cream px-5 py-12 sm:px-8 sm:py-16 lg:px-10 lg:py-20">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-10 flex flex-col gap-5 sm:mb-12 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Link
              to="/"
              className="mb-6 inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-black/45 transition hover:text-black"
            >
              <ArrowLeft size={14} />
              Continue Shopping
            </Link>

            <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.28em] text-black/35">
              Your Selection
            </p>

            <h1 className="font-serif text-4xl tracking-[-0.04em] sm:text-5xl lg:text-6xl">
              Shopping{" "}
              <span className="font-normal italic">
                Cart
              </span>
            </h1>

            <p className="mt-3 text-sm text-black/45">
              {items.length}{" "}
              {items.length === 1
                ? "item"
                : "items"}{" "}
              in your cart
            </p>
          </div>

          <button
            type="button"
            onClick={handleClearCart}
            disabled={clearing}
            className="inline-flex items-center gap-2 self-start text-[10px] font-semibold uppercase tracking-[0.16em] text-black/45 transition hover:text-black disabled:cursor-not-allowed disabled:opacity-40 sm:self-auto"
          >
            {clearing ? (
              <Loader2
                size={14}
                className="animate-spin"
              />
            ) : (
              <Trash2 size={14} />
            )}

            Clear Cart
          </button>
        </div>

        {/* Main Content */}
        <div className="grid gap-6 lg:grid-cols-[1fr_380px] lg:items-start">
          {/* Cart Items */}
          <div className="space-y-4">
            {items.map((item) => {
              const product = item.product;

              const originalPrice = Number(
                item.originalPrice ??
                  product.price
              );

              const discountedPrice =
                Number(
                  item.discountedPrice ??
                    product.price
                );

              const itemTotal = Number(
                item.itemTotal ??
                  discountedPrice *
                    item.quantity
              );

              const itemOriginalTotal =
                Number(
                  item.itemOriginalTotal ??
                    originalPrice *
                      item.quantity
                );

              const hasDiscount =
                !!item.promotion &&
                discountedPrice <
                  originalPrice;

              const isUpdating =
                updatingProductId ===
                product.id;

              const isRemoving =
                removingProductId ===
                product.id;

              const isBusy =
                isUpdating || isRemoving;

              return (
                <article
                  key={item.id}
                  className="overflow-hidden rounded-3xl border border-black/5 bg-white/70"
                >
                  <div className="flex gap-4 p-4 sm:gap-6 sm:p-6">
                    {/* Product Image */}
                    <Link
                      to={`/products/${product.id}`}
                      className="relative block h-28 w-24 shrink-0 overflow-hidden rounded-2xl bg-[#f1eeea] sm:h-36 sm:w-32"
                    >
                      {product.image ? (
                        <img
                          src={product.image}
                          alt={product.name}
                          className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center">
                          <ShoppingBag
                            size={22}
                            strokeWidth={1.2}
                            className="text-black/20"
                          />
                        </div>
                      )}

                      {hasDiscount &&
                        item.promotion
                          ?.discount && (
                          <div className="absolute left-2 top-2">
                            <span className="inline-flex bg-winter px-2 py-1 text-[7px] font-semibold uppercase tracking-[0.08em] text-black">
                              {
                                item
                                  .promotion
                                  .discount
                              }
                            </span>
                          </div>
                        )}
                    </Link>

                    {/* Product Details */}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          {product.category && (
                            <p className="mb-1 text-[8px] font-semibold uppercase tracking-[0.18em] text-black/30">
                              {
                                product
                                  .category
                                  .name
                              }
                            </p>
                          )}

                          <Link
                            to={`/products/${product.id}`}
                            className="block font-serif text-lg leading-tight tracking-[-0.02em] transition hover:text-black/55 sm:text-xl"
                          >
                            {product.name}
                          </Link>

                          {hasDiscount &&
                            item.promotion && (
                              <div className="mt-2 flex items-center gap-2">
                                <Tag
                                  size={11}
                                  strokeWidth={1.5}
                                  className="text-black/35"
                                />

                                <span className="text-[8px] font-semibold uppercase tracking-[0.14em] text-black/45">
                                  {
                                    item
                                      .promotion
                                      .title
                                  }
                                </span>
                              </div>
                            )}
                        </div>

                        {/* Remove */}
                        <button
                          type="button"
                          onClick={() =>
                            handleRemove(
                              product.id
                            )
                          }
                          disabled={isBusy}
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-black/30 transition hover:bg-black/5 hover:text-black disabled:cursor-not-allowed disabled:opacity-40"
                          aria-label={`Remove ${product.name}`}
                        >
                          {isRemoving ? (
                            <Loader2
                              size={15}
                              className="animate-spin"
                            />
                          ) : (
                            <Trash2
                              size={15}
                              strokeWidth={
                                1.5
                              }
                            />
                          )}
                        </button>
                      </div>

                      {/* Price */}
                      <div className="mt-3">
                        {hasDiscount ? (
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs text-black/30 line-through">
                              $
                              {originalPrice.toFixed(
                                2
                              )}
                            </span>

                            <span className="font-serif text-lg">
                              $
                              {discountedPrice.toFixed(
                                2
                              )}
                            </span>

                            <span className="rounded-full bg-winter px-2 py-1 text-[7px] font-semibold uppercase tracking-widest text-espresso">
                              {
                                item
                                  .promotion
                                  ?.discount
                              }
                            </span>
                          </div>
                        ) : (
                          <span className="font-serif text-lg">
                            $
                            {originalPrice.toFixed(
                              2
                            )}
                          </span>
                        )}
                      </div>

                      {/* Quantity + Item Total */}
                      <div className="mt-4 flex items-end justify-between gap-4">
                        {/* Quantity */}
                        <div>
                          <p className="mb-2 text-[8px] font-semibold uppercase tracking-[0.16em] text-black/30">
                            Quantity
                          </p>

                          <div className="flex h-9 items-center rounded-full border border-black/10 bg-[#faf9f7]">
                            <button
                              type="button"
                              disabled={
                                isBusy ||
                                item.quantity <=
                                  1
                              }
                              onClick={() =>
                                handleUpdateQuantity(
                                  product.id,
                                  item.quantity -
                                    1,
                                  product.stock
                                )
                              }
                              className="flex h-9 w-9 items-center justify-center rounded-full text-black/50 transition hover:text-black disabled:cursor-not-allowed disabled:opacity-25"
                              aria-label="Decrease quantity"
                            >
                              <Minus
                                size={13}
                              />
                            </button>

                            <span className="w-8 text-center text-xs font-medium">
                              {isUpdating ? (
                                <Loader2
                                  size={13}
                                  className="mx-auto animate-spin"
                                />
                              ) : (
                                item.quantity
                              )}
                            </span>

                            <button
                              type="button"
                              disabled={
                                isBusy ||
                                item.quantity >=
                                  product.stock
                              }
                              onClick={() =>
                                handleUpdateQuantity(
                                  product.id,
                                  item.quantity +
                                    1,
                                  product.stock
                                )
                              }
                              className="flex h-9 w-9 items-center justify-center rounded-full text-black/50 transition hover:text-black disabled:cursor-not-allowed disabled:opacity-25"
                              aria-label="Increase quantity"
                            >
                              <Plus
                                size={13}
                              />
                            </button>
                          </div>
                        </div>

                        {/* Item Total */}
                        <div className="text-right">
                          <p className="mb-1 text-[8px] font-semibold uppercase tracking-[0.16em] text-black/30">
                            Total
                          </p>

                          {hasDiscount && (
                            <p className="text-[10px] text-black/30 line-through">
                              $
                              {itemOriginalTotal.toFixed(
                                2
                              )}
                            </p>
                          )}

                          <p className="font-serif text-lg">
                            $
                            {itemTotal.toFixed(
                              2
                            )}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Order Summary */}
          <aside className="lg:sticky lg:top-28">
            <div className="overflow-hidden rounded-3xl bg-espresso text-white">
              <div className="p-6 sm:p-7">
             
                <h2 className="font-serif text-2xl tracking-[-0.02em]">
                 Order summary
                </h2>

                <div className="mt-7 space-y-4">
                  {/* Original Subtotal */}
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-white/45">
                      Subtotal
                    </span>

                    <span>
                      $
                      {originalSubtotal.toFixed(
                        2
                      )}
                    </span>
                  </div>

                  {/* Discount */}
                  {discountAmount > 0 && (
                    <div className="flex items-center justify-between text-sm">
                      <span className="flex items-center gap-2 text-white/45">
                        <Tag
                          size={13}
                          strokeWidth={1.5}
                        />
                        Discount
                      </span>

                      <span className="font-medium text-white">
                        -$
                        {discountAmount.toFixed(
                          2
                        )}
                      </span>
                    </div>
                  )}

                  {/* Shipping */}
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-white/45">
                      Shipping
                    </span>

                                       <span className="text-white/60">
                      Calculated at checkout
                    </span>
                  </div>

                  {/* Divider */}
                  <div className="border-t border-white/10 pt-5">
                    <div className="flex items-end justify-between gap-4">
                      <span className="text-sm font-medium">
                        Total :
                      </span>

                      <span className="font-serif text-3xl">
                        $
                        {total.toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Savings */}
                {discountAmount > 0 && (
                  <div className="mt-6 rounded-2xl bg-white/10 px-4 py-3">
                    <p className="text-center text-[9px] font-semibold uppercase tracking-[0.15em] text-white/60">
                      You saved $
                      {discountAmount.toFixed(
                        2
                      )}{" "}
                      with your promotion
                    </p>
                  </div>
                )}

                {/* Checkout */}
                <button
                  type="button"
                  onClick={() =>
                    navigate("/checkout")
                  }
                  className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-white px-6 py-4 text-[10px] font-semibold uppercase tracking-[0.18em] text-black transition-all duration-300 hover:bg-white/90 hover:shadow-xl"
                >
                  Proceed to Checkout

                  <ArrowLeft
                    size={14}
                    className="rotate-180"
                  />
                </button>

                <div className="mt-5 flex items-center justify-center gap-2 text-[8px] uppercase tracking-[0.15em] text-white/25">
                  <ShoppingBag
                    size={12}
                    strokeWidth={1.3}
                  />

                  Secure checkout
                </div>
              </div>
            </div>

            {/* Free Delivery Note */}
            <div className="mt-4 rounded-3xl border border-black/5 bg-white/70 p-5">
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#f1eeea]">
                  <ShoppingBag
                    size={15}
                    strokeWidth={1.4}
                    className="text-black/50"
                  />
                </div>

                <div>
                  <p className="text-[9px] font-semibold uppercase tracking-[0.15em]">
                    Free Delivery
                  </p>

                  <p className="mt-1 text-[10px] leading-5 text-black/40">
                                       Free delivery on orders of $
                    {FREE_SHIPPING_THRESHOLD} or
                    more. Otherwise ${SHIPPING_FEES.PHNOM_PENH.toFixed(2)} in
                    Phnom Penh and ${SHIPPING_FEES.PROVINCE.toFixed(2)} to the
                    provinces.
                  </p>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}

export default Cart;
