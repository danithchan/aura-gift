import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  Loader2,
  MapPin,
  Package,
  Phone,
  QrCode,
  RefreshCw,
  ShoppingBag,
  Tag,
  X,
} from "lucide-react";

import { createOrder } from "../api/order.api";
import { useCart } from "../context/CartContext";
import Navbar from "../components/Navbar";
import { calculateShippingFee } from "../utils/shipping";
// =====================================================
// TYPES
// =====================================================

interface Product {
  id: number;
  name: string;
  price: number | string;
  image?: string | null;
}

interface CartItem {
  id: number;
  quantity: number;
  // These fields are calculated by the backend (getCart)
  originalPrice?: number;
  discountedPrice?: number;
  itemOriginalTotal?: number;
  itemTotal?: number;
  product?: Product;
}

interface Cart {
  items: CartItem[];
  originalSubtotal?: number | string;
  subtotal?: number | string;
  discountAmount?: number | string;
  total?: number | string;
}

type PaymentMethod = "COD" | "ABA";

type DeliveryArea = "PHNOM_PENH" | "PROVINCE";

interface FieldErrors {
  phone?: string;
  address?: string;
  payment?: string;
  province?: string;
}

// =====================================================
// CONSTANTS
// =====================================================

const PROVINCES = [
  "Banteay Meanchey",
  "Battambang",
  "Kampong Cham",
  "Kampong Chhnang",
  "Kampong Speu",
  "Kampong Thom",
  "Kampot",
  "Kandal",
  "Kep",
  "Koh Kong",
  "Kratie",
  "Mondulkiri",
  "Oddar Meanchey",
  "Pailin",
  "Preah Sihanouk",
  "Preah Vihear",
  "Prey Veng",
  "Pursat",
  "Ratanakiri",
  "Siem Reap",
  "Stung Treng",
  "Svay Rieng",
  "Takeo",
  "Tboung Khmum",
];

// Put your real ABA QR image inside: frontend/public/aba-qr.png
const ABA_QR_IMAGE = "/aba-qr.png";

// =====================================================
// HELPERS
// =====================================================

const money = (value: number | string | undefined | null) =>
  `$${Number(value ?? 0).toFixed(2)}`;

// Digits only, ignoring spaces / dashes / +
const countDigits = (value: string) => value.replace(/\D/g, "").length;

const inputBase =
  "w-full rounded-2xl border bg-cream py-3.5 pl-11 pr-4 text-sm text-espresso outline-none transition placeholder:text-muted/60 focus:bg-white disabled:cursor-not-allowed disabled:opacity-60";

const inputClass = (hasError: boolean) =>
  `${inputBase} ${
    hasError
      ? "border-red-300 focus:border-red-400"
      : "border-line focus:border-espresso"
  }`;

// =====================================================
// CHECKOUT PAGE
// =====================================================

  const Checkout = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { ensureCartLoaded, refreshCart } = useCart();

  const [cart, setCart] = useState<Cart | null>(null);

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [placingOrder, setPlacingOrder] = useState(false);

  const [shippingAddress, setShippingAddress] = useState("");
  const [phone, setPhone] = useState("");

  const [deliveryArea, setDeliveryArea] =
    useState<DeliveryArea>("PHNOM_PENH");
  const [province, setProvince] = useState("");

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("COD");
  const [abaConfirmed, setAbaConfirmed] = useState(false);
  const [qrFailed, setQrFailed] = useState(false);

  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [orderPlaced, setOrderPlaced] = useState(false);
  const [orderId, setOrderId] = useState<number | string | null>(null);

  // =====================================================
  // DELIVERY AREA CHANGE
  // =====================================================

  const handleAreaChange = (area: DeliveryArea) => {
    setDeliveryArea(area);

    setFieldErrors((prev) => ({
      ...prev,
      province: undefined,
      payment: undefined,
    }));

    // Province → ABA only
    if (area === "PROVINCE") {
      setPaymentMethod("ABA");
    }
  };

  // =====================================================
  // AUTO HIDE ERROR TOAST
  // =====================================================

  useEffect(() => {
    if (!errorMessage) return;

    const timer = window.setTimeout(() => setErrorMessage(null), 4500);

    return () => window.clearTimeout(timer);
  }, [errorMessage]);

  // =====================================================
  // LOAD CART
  // =====================================================

  const loadCart = useCallback(async (
    isActive: () => boolean = () => true
  ) => {
    const token = localStorage.getItem("customer_token");

    if (!token) {
      if (isActive()) {
        navigate("/login", { replace: true });
      }

      return;
    }

    try {
      if (isActive()) {
        setLoading(true);
        setLoadError(null);
      }

      const data = await ensureCartLoaded(true);

      if (isActive() && data) {
        setCart(data);
      }
    } catch (error: any) {
      if (!isActive()) {
        return;
      }

      console.error("❌ Failed to load cart:", error);

      const status = error?.response?.status;

      if (status === 401 || status === 403) {
        localStorage.removeItem("customer_token");
        localStorage.removeItem("customer_user");

        navigate("/login", { replace: true });
        return;
      }

      setLoadError(
        error?.response?.data?.message || "Failed to load your cart."
      );
    } finally {
      if (isActive()) {
        setLoading(false);
      }
    }
  }, [ensureCartLoaded, navigate]);

  useEffect(() => {
    let active = true;
    void loadCart(() => active);

    return () => {
      active = false;
    };
  }, [loadCart]);

  // =====================================================
  // VALIDATION
  // =====================================================

  const validate = (): FieldErrors => {
    const errors: FieldErrors = {};

    const cleanPhone = phone.trim();
    const cleanAddress = shippingAddress.trim();

    if (!cleanPhone) {
      errors.phone = t("checkout.toastEnterPhone");
    } else if (!/^\+?[0-9\s-]+$/.test(cleanPhone)) {
      errors.phone = t("checkout.toastPhoneDigits");
    } else if (countDigits(cleanPhone) < 8 || countDigits(cleanPhone) > 15) {
      errors.phone = t("checkout.toastPhoneValid");
    }

    if (deliveryArea === "PROVINCE" && !province) {
      errors.province = t("checkout.toastSelectProvince");
    }

    if (!cleanAddress) {
      errors.address = t("checkout.toastEnterAddress");
    } else if (cleanAddress.length < 5) {
      errors.address = t("checkout.toastAddressLength");
    } else if (cleanAddress.length > 500) {
      errors.address = t("checkout.toastAddressLong");
    }

    if (deliveryArea === "PROVINCE" && paymentMethod !== "ABA") {
      errors.payment = t("checkout.toastProvincePayment");
    } else if (paymentMethod === "ABA" && !abaConfirmed) {
      errors.payment =
        t("checkout.toastAbaConfirm");
    }

    return errors;
  };

  // =====================================================
  // PLACE ORDER
  // =====================================================

  const handlePlaceOrder = async () => {
    if (placingOrder) return;

    if (!cart?.items || cart.items.length === 0) {
      setErrorMessage(t("checkout.toastCartEmpty"));
      return;
    }

    const errors = validate();

    setFieldErrors(errors);

    if (Object.keys(errors).length > 0) {
      const firstId = errors.phone
        ? "phone"
        : errors.province
        ? "province"
        : errors.address
        ? "shippingAddress"
        : "payment-section";

      document.getElementById(firstId)?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });

      document.getElementById(firstId)?.focus();

      return;
    }

    try {
      setPlacingOrder(true);
      setErrorMessage(null);

      // ===================================================
            // The province name is added into the address text.
      // deliveryArea and paymentMethod are sent separately
      // so the backend can calculate shipping and save them.
      const areaLabel =
        deliveryArea === "PHNOM_PENH" ? "Phnom Penh" : province;

      const fullAddress = `${areaLabel}, ${shippingAddress.trim()}`;

      const order = await createOrder(
        fullAddress,
        phone.trim(),
        paymentMethod,
        deliveryArea
      );
      setOrderId(order?.id ?? order?.order?.id ?? null);
setOrderPlaced(true);
      try {
        await refreshCart();
      } catch (cartError) {
        console.error("⚠️ Order created, but cart refresh failed:", cartError);
      }

      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (error: any) {
      console.error("❌ Create order error:", error);
      console.error("📡 Backend response:", error?.response?.data);

      const status = error?.response?.status;

      if (status === 401 || status === 403) {
        localStorage.removeItem("customer_token");
        localStorage.removeItem("customer_user");

        navigate("/login", { replace: true });
        return;
      }

      const firstValidation = error?.response?.data?.errors?.[0]?.message;

      setErrorMessage(
        error?.response?.data?.message ||
          firstValidation ||
          error?.response?.data?.error ||
          t("checkout.toastFailedOrder")
      );
    } finally {
      setPlacingOrder(false);
    }
  };

  // =====================================================
  // LOADING
  // =====================================================

  if (loading) {
    return (
      <div className="min-h-screen bg-cream text-espresso">
        <Navbar />

        <div className="flex min-h-[70vh] items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <Loader2 size={28} className="animate-spin text-espresso/60" />

            <p className="text-sm text-muted">{t("checkout.loading")}</p>
          </div>
        </div>
      </div>
    );
  }

  // =====================================================
  // LOAD ERROR
  // =====================================================

  if (loadError) {
    return (
      <div className="min-h-screen bg-cream text-espresso">
        <Navbar />

        <main className="mx-auto flex min-h-[70vh] max-w-5xl items-center justify-center px-6">
          <div className="text-center">
            <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full border border-line bg-cream">
              <AlertCircle
                size={26}
                strokeWidth={1.5}
                className="text-red-400"
              />
            </div>

            <h1 className="font-serif text-3xl">{t("checkout.somethingWentWrong")}</h1>

            <p className="mt-3 text-sm text-muted">{loadError}</p>

            <button
              type="button"
              onClick={() => void loadCart()}
              className="mt-8 inline-flex items-center gap-2 rounded-full bg-espresso px-6 py-3.5 text-sm font-medium text-cream transition hover:bg-winter"
            >
              <RefreshCw size={16} />
              {t("checkout.tryAgain")}
            </button>
          </div>
        </main>
      </div>
    );
  }

  // =====================================================
  // ORDER SUCCESS
  // =====================================================

  if (orderPlaced) {
    return (
      <div className="min-h-screen bg-cream text-espresso">
        <Navbar />

        <main className="mx-auto flex min-h-[70vh] max-w-xl items-center justify-center px-6 py-12">
          <div className="w-full rounded-3xl border border-line bg-white p-8 text-center shadow-[0_20px_60px_rgba(52,31,26,0.08)] sm:p-12">
            <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-espresso text-cream">
              <Check size={28} strokeWidth={1.5} />
            </div>

            <p className="text-[10px] uppercase tracking-[0.3em] text-muted">
              {t("checkout.orderConfirmed")}
            </p>

            <h1 className="mt-3 font-serif text-4xl">{t("checkout.thankYou")}</h1>

            {orderId && (
              <p className="mt-3 text-sm text-muted">
                {t("checkout.orderNumber")}{" "}
                <span className="font-medium text-espresso">#{orderId}</span>
              </p>
            )}

            <p className="mt-4 text-sm leading-6 text-muted">
              {t("checkout.orderSuccessText")}{" "}
              <span className="font-medium text-espresso">{phone.trim()}</span>{" "}
              {t("checkout.confirmDelivery")}
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
              <Link
                to="/"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-espresso px-6 py-3.5 text-sm font-medium text-cream transition hover:opacity-85"
              >
                {t("checkout.continueShopping")}
                <ArrowRight size={16} />
              </Link>

              {/* ⚠️ កែ route នេះតាម "My Orders" page របស់អ្នក */}
                          <Link
                to="/my-orders"
                className="inline-flex items-center justify-center rounded-full border border-line px-6 py-3.5 text-sm font-medium transition hover:bg-cream-deep"
              >
                {t("checkout.viewMyOrders")}
              </Link>
            </div>
          </div>
        </main>
      </div>
    );
  }

  // =====================================================
  // EMPTY CART
  // =====================================================

  if (!cart?.items || cart.items.length === 0) {
    return (
      <div className="min-h-screen bg-cream text-espresso">
        <Navbar />

        <main className="mx-auto flex min-h-[70vh] max-w-5xl items-center justify-center px-6">
          <div className="text-center">
            <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full border border-line bg-white">
              <ShoppingBag
                size={30}
                strokeWidth={1.3}
                className="text-espresso/70"
              />
            </div>

            <h1 className="font-serif text-3xl">{t("checkout.emptyTitle")}</h1>

            <p className="mt-3 text-sm text-muted">
              {t("checkout.emptyText")}
            </p>

            <Link
              to="/"
              className="mt-8 inline-flex items-center gap-2 rounded-full bg-espresso px-6 py-3.5 text-sm font-medium text-cream transition hover:opacity-85"
            >
              {t("checkout.continueShopping")}
              <ArrowRight size={16} />
            </Link>
          </div>
        </main>
      </div>
    );
  }

  // =====================================================
  // TOTALS
  // =====================================================

  const originalSubtotal = Number(
    cart.originalSubtotal ?? cart.subtotal ?? 0
  );

  const discountAmount = Number(cart.discountAmount ?? 0);

   // Items total after discounts (before shipping)
  const itemsTotal = Number(cart.total ?? cart.subtotal ?? 0);

  // Shipping depends on the selected delivery area
  const shippingFee = calculateShippingFee(deliveryArea, itemsTotal);

  // Final amount to pay
  const total = Number((itemsTotal + shippingFee).toFixed(2));

  const itemCount = cart.items.reduce((sum, item) => sum + item.quantity, 0);

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <div className="min-h-screen bg-cream text-espresso">
      <Navbar />

      {/* =================================================
          ERROR TOAST
      ================================================= */}

      {errorMessage && (
        <div
          role="alert"
          className="fixed left-1/2 top-24 z-50 flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 items-start gap-3 rounded-2xl border border-red-100 bg-white px-4 py-3.5 text-sm shadow-xl"
        >
          <AlertCircle size={18} className="mt-0.5 shrink-0 text-red-500" />

          <span className="flex-1 text-espresso/70">{errorMessage}</span>

          <button
            type="button"
            onClick={() => setErrorMessage(null)}
            aria-label="Dismiss"
            className="text-muted transition hover:text-espresso"
          >
            <X size={16} />
          </button>
        </div>
      )}

      <main className="mx-auto max-w-7xl px-6 py-10 pb-32 sm:px-8 lg:px-10 lg:pb-14">
        {/* =================================================
            HEADER
        ================================================= */}

        <div className="mb-10">
          <Link
            to="/cart"
            className="mb-6 inline-flex items-center gap-2 text-sm text-muted transition hover:text-espresso"
          >
            <ArrowLeft size={16} strokeWidth={1.5} />
            {t("checkout.backToCart")}
          </Link>

          <p className="text-[10px] uppercase tracking-[0.3em] text-muted">
            {t("checkout.almostThere")}
          </p>

          <h1 className="mt-3 font-serif text-4xl sm:text-5xl">{t("checkout.title")}</h1>

          <p className="mt-3 text-sm text-muted">
            {t("checkout.subtitle")}
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-[1fr_400px]">
          {/* =================================================
              LEFT SIDE
          ================================================= */}

          <div className="space-y-6">
            {/* ---------- SHIPPING ---------- */}

            <section className="rounded-3xl border border-line bg-white p-6 sm:p-8">
              <div className="mb-7">
                <p className="text-[10px] uppercase tracking-[0.3em] text-muted">
                  {t("checkout.step1")}
                </p>

                <h2 className="mt-2 font-serif text-2xl">
                  {t("checkout.shippingInfo")}
                </h2>
              </div>

              <div className="space-y-5">
                {/* DELIVERY AREA */}

                <div>
                  <p className="mb-2 block text-xs font-medium uppercase tracking-[0.15em] text-espresso/70">
                    {t("checkout.deliveryArea")}
                  </p>

                  <div
                    role="radiogroup"
                    aria-label="Delivery area"
                    className="grid grid-cols-2 gap-3"
                  >
                    {(
                      [
                        { key: "PHNOM_PENH", label: t("checkout.phnomPenh") },
                        { key: "PROVINCE", label: t("checkout.province") },
                      ] as const
                    ).map(({ key, label }) => {
                      const selected = deliveryArea === key;

                      return (
                        <button
                          key={key}
                          type="button"
                          role="radio"
                          aria-checked={selected}
                          disabled={placingOrder}
                          onClick={() => handleAreaChange(key)}
                          className={`rounded-2xl border px-4 py-3.5 text-sm font-medium transition ${
                            selected
                              ? "border-espresso bg-espresso text-cream"
                              : "border-line bg-white hover:border-espresso/40"
                          }`}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>

                  {deliveryArea === "PROVINCE" && (
                    <div className="mt-3">
                      <select
                        id="province"
                        value={province}
                        onChange={(e) => {
                          setProvince(e.target.value);
                          setFieldErrors((prev) => ({
                            ...prev,
                            province: undefined,
                          }));
                        }}
                        disabled={placingOrder}
                        aria-invalid={Boolean(fieldErrors.province)}
                        className={`w-full rounded-2xl border bg-cream px-4 py-3.5 text-sm text-espresso outline-none transition focus:bg-white disabled:cursor-not-allowed disabled:opacity-60 ${
                          fieldErrors.province
                            ? "border-red-300 focus:border-red-400"
                            : "border-line focus:border-espresso"
                        }`}
                      >
                        <option value="">{t("checkout.selectProvince")}</option>

                        {PROVINCES.map((p) => (
                          <option key={p} value={p}>
                            {p}
                          </option>
                        ))}
                      </select>

                      {fieldErrors.province && (
                        <p className="mt-2 text-xs text-red-500">
                          {fieldErrors.province}
                        </p>
                      )}
                    </div>
                  )}
                </div>

                {/* PHONE */}

                <div>
                  <label
                    htmlFor="phone"
                    className="mb-2 block text-xs font-medium uppercase tracking-[0.15em] text-espresso/70"
                  >
                    {t("checkout.phoneNumber")}
                  </label>

                  <div className="relative">
                    <Phone
                      size={17}
                      strokeWidth={1.5}
                      className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted/70"
                    />

                    <input
                      id="phone"
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value);
                        setFieldErrors((prev) => ({
                          ...prev,
                          phone: undefined,
                        }));
                      }}
                      placeholder={t("checkout.phonePlaceholder")}
                      disabled={placingOrder}
                      aria-invalid={Boolean(fieldErrors.phone)}
                      aria-describedby="phone-help"
                      className={inputClass(Boolean(fieldErrors.phone))}
                    />
                  </div>

                  <p
                    id="phone-help"
                    className={`mt-2 text-xs ${
                      fieldErrors.phone ? "text-red-500" : "text-muted"
                    }`}
                  >
                    {fieldErrors.phone ||
                      t("checkout.phoneHelp")}
                  </p>
                </div>

                {/* ADDRESS */}

                <div>
                  <label
                    htmlFor="shippingAddress"
                    className="mb-2 block text-xs font-medium uppercase tracking-[0.15em] text-espresso/70"
                  >
                    {t("checkout.shippingAddress")}
                  </label>

                  <div className="relative">
                    <MapPin
                      size={17}
                      strokeWidth={1.5}
                      className="pointer-events-none absolute left-4 top-4 text-muted/70"
                    />

                    <textarea
                      id="shippingAddress"
                      value={shippingAddress}
                      onChange={(e) => {
                        setShippingAddress(e.target.value);
                        setFieldErrors((prev) => ({
                          ...prev,
                          address: undefined,
                        }));
                      }}
                      placeholder={t("checkout.addressPlaceholder")}
                      rows={4}
                      maxLength={500}
                      disabled={placingOrder}
                      aria-invalid={Boolean(fieldErrors.address)}
                      aria-describedby="address-help"
                      className={`${inputClass(
                        Boolean(fieldErrors.address)
                      )} resize-none`}
                    />
                  </div>

                  <div className="mt-2 flex items-start justify-between gap-4">
                    <p
                      id="address-help"
                      className={`text-xs ${
                        fieldErrors.address ? "text-red-500" : "text-muted"
                      }`}
                    >
                      {fieldErrors.address ||
                        t("checkout.addressHelp")}
                    </p>

                    <span className="shrink-0 text-xs text-muted/70">
                      {shippingAddress.length}/500
                    </span>
                  </div>
                </div>
              </div>
            </section>

            {/* ---------- PAYMENT ---------- */}

            <section
              id="payment-section"
              tabIndex={-1}
              className="rounded-3xl border border-line bg-white p-6 outline-none sm:p-8"
            >
              <div className="mb-7">
                <p className="text-[10px] uppercase tracking-[0.3em] text-muted">
                  {t("checkout.step2")}
                </p>

                <h2 className="mt-2 font-serif text-2xl">{t("checkout.paymentMethod")}</h2>
              </div>

              <div
                role="radiogroup"
                aria-label="Payment method"
                className="space-y-3"
              >
                {(
                  [
                    {
                      key: "COD" as const,
                      title: t("checkout.codTitle"),
                      desc: t("checkout.codDesc"),
                      icon: Package,
                    },
                    {
                      key: "ABA" as const,
                      title: t("checkout.abaTitle"),
                      desc: t("checkout.abaDesc"),
                      icon: QrCode,
                    },
                  ] as const
                ).map(({ key, title, desc, icon: Icon }) => {
                  const selected = paymentMethod === key;
                  const locked = key === "COD" && deliveryArea === "PROVINCE";

                  return (
                    <button
                      key={key}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      disabled={placingOrder || locked}
                      onClick={() => {
                        setPaymentMethod(key);
                        setFieldErrors((prev) => ({
                          ...prev,
                          payment: undefined,
                        }));
                      }}
                      className={`w-full rounded-2xl border p-4 text-left transition disabled:cursor-not-allowed disabled:opacity-50 ${
                        selected
                          ? "border-espresso bg-cream"
                          : "border-line bg-white hover:border-espresso/40 disabled:hover:border-line"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-4">
                        <div className="flex items-center gap-4">
                          <div
                            className={`flex h-11 w-11 items-center justify-center rounded-full ${
                              selected
                                ? "bg-espresso text-cream"
                                : "bg-winter/60 text-espresso/70"
                            }`}
                          >
                            <Icon size={18} strokeWidth={1.5} />
                          </div>

                          <div>
                            <p className="text-sm font-medium">{title}</p>

                            <p className="mt-0.5 text-xs text-muted">
                              {locked
                                ? t("checkout.codProvinceNote")
                                : desc}
                            </p>
                          </div>
                        </div>

                        <div
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                            selected
                              ? "border-espresso bg-espresso"
                              : "border-line"
                          }`}
                        >
                          {selected && (
                            <Check size={12} className="text-cream" />
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {deliveryArea === "PROVINCE" && (
                <p className="mt-3 text-xs leading-5 text-muted">
                  {t("checkout.provincePaymentNote")}
                </p>
              )}

              {/* ABA QR */}

              {paymentMethod === "ABA" && (
                <div className="mt-5 rounded-2xl bg-winter/60 p-5 sm:p-6">
                  <div className="text-center">
                    <p className="font-serif text-xl">{t("checkout.scanToPay")}</p>

                    <p className="mt-1 text-xs text-muted">
                      {t("checkout.abaInstructions")}
                    </p>

                    <div className="mx-auto mt-5 flex h-60 w-60 items-center justify-center rounded-2xl border border-line bg-white p-4">
                      {qrFailed ? (
                        <p className="text-xs leading-5 text-muted">
                          {t("checkout.qrUnavailable")}
                        </p>
                      ) : (
                        <img
                          src={ABA_QR_IMAGE}
                          alt="ABA QR payment code"
                          onError={() => setQrFailed(true)}
                          className="h-full w-full object-contain"
                        />
                      )}
                    </div>

                    <div className="mx-auto mt-5 max-w-xs rounded-2xl bg-white px-4 py-3">
                      <p className="text-[10px] uppercase tracking-[0.2em] text-muted">
                        {t("checkout.amountToPay")}
                      </p>

                      <p className="mt-1 font-serif text-3xl">
                        {money(total)}
                      </p>
                    </div>
                  </div>

                  <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-2xl bg-white p-4 text-left">
                    <input
                      type="checkbox"
                      checked={abaConfirmed}
                      disabled={placingOrder}
                      onChange={(e) => {
                        setAbaConfirmed(e.target.checked);
                        setFieldErrors((prev) => ({
                          ...prev,
                          payment: undefined,
                        }));
                      }}
                      className="mt-0.5 h-4 w-4 accent-espresso"
                    />

                    <span className="text-sm leading-5 text-espresso/70">
                      {t("checkout.abaConfirmCheckbox")}{" "}
                      <span className="font-medium text-espresso">
                        {money(total)}
                      </span>
                      .
                    </span>
                  </label>
                </div>
              )}

              {fieldErrors.payment && (
                <p className="mt-3 text-xs text-red-500">
                  {fieldErrors.payment}
                </p>
              )}
            </section>
          </div>

          {/* =================================================
              RIGHT SIDE — ORDER SUMMARY
          ================================================= */}

          <aside className="lg:sticky lg:top-24 lg:h-fit">
            <div className="rounded-3xl border border-line bg-white p-6 sm:p-8">
              <div className="mb-6 flex items-end justify-between">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.3em] text-muted">
                    {t("checkout.yourOrder")}
                  </p>

                  <h2 className="mt-2 font-serif text-2xl">{t("checkout.summary")}</h2>
                </div>

                <span className="rounded-full bg-winter/60 px-3 py-1 text-xs font-medium text-espresso/70">
                  {itemCount} {itemCount === 1 ? t("cart.item") : t("cart.items")}
                </span>
              </div>

              {/* PRODUCTS */}

              <div className="max-h-80 space-y-4 overflow-y-auto pr-1">
                {cart.items.map((item) => {
                                    const originalPrice = Number(
                    item.originalPrice ?? item.product?.price ?? 0
                  );
                  const paidPrice = Number(
                    item.discountedPrice ?? originalPrice
                  );               
                     const hasDiscount = originalPrice > paidPrice;

                  return (
                    <div key={item.id} className="flex gap-4">
                      <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-cream-deep">
                        {item.product?.image ? (
                          <img
                            src={item.product.image}
                            alt={item.product.name}
                            loading="lazy"
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center">
                            <ShoppingBag
                              size={20}
                              strokeWidth={1.3}
                              className="text-muted/50"
                            />
                          </div>
                        )}

                        <span className="absolute right-0 top-0 flex h-5 min-w-5 items-center justify-center rounded-bl-xl bg-espresso px-1 text-[10px] font-medium text-cream">
                          {item.quantity}
                        </span>
                      </div>

                      <div className="min-w-0 flex-1">
                        <h3 className="line-clamp-2 text-sm font-medium">
                          {item.product?.name || "Product"}
                        </h3>

                        <p className="mt-1 text-xs text-muted">
                          {money(paidPrice)} × {item.quantity}
                        </p>

                        <p className="mt-1 text-sm font-medium">
                          {money(paidPrice * item.quantity)}
                          {hasDiscount && (
                            <span className="ml-2 text-xs font-normal text-muted/70 line-through">
                              {money(originalPrice * item.quantity)}
                            </span>
                          )}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="my-6 border-t border-line" />

              {/* PRICE */}

              <div className="space-y-3 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-muted">{t("cart.subtotal")}</span>

                  <span className="font-medium">
                    {money(originalSubtotal)}
                  </span>
                </div>

                {discountAmount > 0 && (
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-muted">
                      <Tag size={14} />
                      {t("cart.discount")}
                    </span>

                    <span className="font-medium text-espresso">
                      −{money(discountAmount)}
                    </span>
                  </div>
                )}

                <div className="flex items-center justify-between">
                  <span className="text-muted">{t("cart.shipping")}</span>

                                   <span className="font-medium">
                    {shippingFee === 0 ? t("checkout.free") : money(shippingFee)}
                  </span>
                </div>
              </div>

              <div className="my-5 border-t border-line" />

              <div className="flex items-end justify-between">
                <span className="text-sm font-medium uppercase tracking-[0.15em] text-espresso/70">
                  {t("cart.total")}
                </span>

                <span className="font-serif text-4xl">{money(total)}</span>
              </div>

              <div className="mt-5 space-y-2 rounded-2xl bg-winter/60 px-4 py-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted">{t("checkout.delivery")}</span>

                  <span className="text-xs font-semibold">
                    {deliveryArea === "PHNOM_PENH"
                      ? t("checkout.phnomPenh")
                      : province || t("checkout.province")}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted">{t("checkout.payment")}</span>

                  <span className="text-xs font-semibold">
                    {paymentMethod === "COD" ? t("checkout.codTitle") : t("checkout.abaTitle")}
                  </span>
                </div>
              </div>

              {/* PLACE ORDER (desktop) */}

              <button
                type="button"
                onClick={handlePlaceOrder}
                disabled={placingOrder}
                className="group mt-6 hidden w-full items-center justify-between rounded-full bg-espresso px-6 py-4 text-sm font-medium text-cream transition hover:opacity-85 disabled:cursor-not-allowed disabled:bg-espresso/30 lg:flex"
              >
                <span>
                  {placingOrder ? t("checkout.placingOrder") : t("checkout.placeOrder")}
                </span>

                {placingOrder ? (
                  <Loader2 size={18} className="animate-spin" />
                ) : (
                  <ArrowRight
                    size={18}
                    strokeWidth={1.5}
                    className="transition-transform duration-300 group-hover:translate-x-1"
                  />
                )}
              </button>

              <p className="mt-5 text-center text-xs leading-5 text-muted">
                {t("checkout.confirmNotice")}
              </p>
            </div>
          </aside>
        </div>
      </main>

      {/* =================================================
          MOBILE STICKY BAR
      ================================================= */}

      <div
        className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-cream/95 px-6 pt-4 backdrop-blur-md lg:hidden"
        style={{ paddingBottom: "max(1rem, env(safe-area-inset-bottom))" }}
      >
        <div className="mx-auto flex max-w-xl items-center gap-4">
          <div className="shrink-0">
            <p className="text-[10px] uppercase tracking-[0.2em] text-muted">
              {t("cart.total")}
            </p>

            <p className="font-serif text-2xl leading-none">{money(total)}</p>
          </div>

          <button
            type="button"
            onClick={handlePlaceOrder}
            disabled={placingOrder}
            className="flex flex-1 items-center justify-center gap-2 rounded-full bg-espresso px-5 py-3.5 text-sm font-medium text-cream transition hover:opacity-85 disabled:cursor-not-allowed disabled:bg-espresso/30"
          >
            {placingOrder ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                {t("checkout.placingOrder")}
              </>
            ) : (
              <>
                {t("checkout.placeOrder")}
                <ArrowRight size={16} />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Checkout;