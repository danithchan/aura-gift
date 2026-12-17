import { useCallback, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

import {
  ArrowLeft,
  CalendarDays,
  Eye,
  MapPin,
  Package,
  Phone,
  ShoppingBag,
  Sparkles,
} from "lucide-react";

import { getMyOrders } from "../api/order.api";
import type { PaginationMetadata } from "../api/pagination";
import Navbar from "../components/Navbar";
import { PaginationControls } from "../components/PaginationControls";
import { useVisibilityPolling } from "../hooks/useVisibilityPolling";

const ORDERS_PAGE_SIZE = 10;

interface OrderItem {
  id: number;
  quantity: number;
  price: number | string;
  product?: {
    id: number;
    name: string;
    image?: string | null;
  } | null;
}

interface Order {
  id: number;
  totalAmount: number | string;
  status: string;
  shippingAddress?: string | null;
  phone?: string | null;
  createdAt: string;
  shippingFee?: number | string;
  paymentMethod?: string;
  deliveryArea?: string | null;
  items?: OrderItem[];
}

function MyOrders() {
  const { t } = useTranslation();

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] =
    useState<PaginationMetadata>({
      page: 1,
      pageSize: ORDERS_PAGE_SIZE,
      totalRecords: 0,
      totalPages: 0,
    });

  const paymentLabel = (order: Order) =>
    order.paymentMethod === "ABA"
      ? t("checkout.abaTitle")
      : t("checkout.codTitle");

  const deliveryLabel = (order: Order) =>
    order.deliveryArea === "PROVINCE"
      ? t("checkout.province")
      : t("checkout.phnomPenh");

  const shippingLabel = (order: Order) =>
    Number(order.shippingFee ?? 0) === 0
      ? t("orders.free")
      : `$${Number(order.shippingFee).toFixed(2)}`;

  const loadOrders = useCallback(async (signal: AbortSignal) => {
    try {
      setError("");

      const result = await getMyOrders<Order>(
        signal,
        { page, pageSize: ORDERS_PAGE_SIZE },
      );

      if (signal.aborted) return;
      setOrders(result.data);
      setPagination(result.pagination);
      if (result.pagination.page !== page) {
        setPage(result.pagination.page);
      }
    } catch (error) {
      if (signal.aborted) return;

      console.error("Failed to load orders:", error);

      setError(t("orders.failedLoad"));
    } finally {
      if (!signal.aborted) {
        setLoading(false);
      }
    }
  }, [page, t]);

  useVisibilityPolling(loadOrders, 30_000);

  /* =========================
     Loading
  ========================= */

  if (loading) {
    return (
      <div className="min-h-screen bg-cream text-black">
        <Navbar />

        <div className="flex min-h-[60vh] flex-col items-center justify-center px-6">
          <div className="flex h-14 w-14 items-center justify-center rounded-full border border-black/10 bg-white">
            <Package
              size={22}
              strokeWidth={1.4}
              className="animate-pulse"
            />
          </div>

          <p className="mt-5 text-sm text-black/45">
            {t("orders.loading")}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream text-black">
      <Navbar />

      <main className="mx-auto max-w-7xl px-6 py-12 sm:py-16">
        {/* =========================
            Header
        ========================= */}

        <div className="mb-10">
          <div className="flex items-center gap-2 text-black/40">
            <Sparkles
              size={14}
              strokeWidth={1.4}
            />

            <p className="text-[10px] uppercase tracking-[0.3em]">
              {t("orders.historyBadge")}
            </p>
          </div>

          <div className="mt-3 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <h1 className="font-serif text-4xl leading-tight sm:text-5xl">
                {t("orders.title")}
              </h1>

              <p className="mt-3 max-w-xl text-sm leading-6 text-black/50">
                {t("orders.subtitle")}
              </p>
            </div>

            <Link
              to="/"
              className="group flex w-fit items-center gap-2 rounded-full border border-black/10 bg-espresso text-cream px-5 py-3 text-sm font-medium transition hover:bg-winter hover:text-espresso"
            >
              <ArrowLeft
                size={16}
                strokeWidth={1.5}
                className="transition-transform duration-300 group-hover:-translate-x-1"
              />

              {t("orders.continueShopping")}
            </Link>
          </div>
        </div>

        {/* =========================
            Error
        ========================= */}

        {error && (
          <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-600">
            {error}
          </div>
        )}

        {/* =========================
            Empty State
        ========================= */}

        {orders.length === 0 ? (
          <div className="rounded-3xl border border-black/10 bg-white px-6 py-20 text-center">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#f3f1ee]">
              <ShoppingBag
                size={28}
                strokeWidth={1.3}
                className="text-black/60"
              />
            </div>

            <h2 className="mt-6 font-serif text-3xl">
              {t("orders.emptyTitle")}
            </h2>

            <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-black/45">
              {t("orders.emptyText")}
            </p>

            <Link
              to="/"
              className="mt-7 inline-flex items-center gap-2 rounded-full bg-espresso px-6 py-3.5 text-sm font-medium text-white transition hover:bg-black/80"
            >
              {t("orders.startShopping")}

              <ShoppingBag
                size={17}
                strokeWidth={1.5}
              />
            </Link>
          </div>
        ) : (
          /* =========================
             Orders
          ========================= */

          <div className="space-y-6">
            {orders.map((order) => (
              <article
                key={order.id}
                className="overflow-hidden rounded-3xl border border-black/10 bg-white"
              >
                {/* =========================
                    Order Header
                ========================= */}

                <div className="p-6 sm:p-7">
                  <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
                    <div>
                      <div className="flex items-center gap-2 text-black/40">
                        <Package
                          size={15}
                          strokeWidth={1.4}
                        />

                        <p className="text-[10px] uppercase tracking-[0.22em]">
                          {t("orders.orderLabel")}
                        </p>
                      </div>

                      <h2 className="mt-2 font-serif text-2xl">
                        #{order.id}
                      </h2>

                      {order.createdAt && (
                        <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-black/40">
                          <span className="flex items-center gap-1.5">
                            <CalendarDays
                              size={14}
                              strokeWidth={1.4}
                            />

                            {new Date(
                              order.createdAt
                            ).toLocaleDateString()}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="sm:text-right">
                      <p className="text-[10px] uppercase tracking-[0.2em] text-black/40">
                        {t("orders.total")}
                      </p>

                      <p className="mt-1 font-serif text-2xl">
                        $
                        {Number(
                          order.totalAmount
                        ).toFixed(2)}
                      </p>

                      <span className="mt-3 inline-flex rounded-full bg-[#f3f1ee] px-4 py-2 text-[10px] font-medium uppercase tracking-[0.16em] text-black/65">
                        {t(`orderStatus.${order.status}`, {
                          defaultValue: order.status,
                        })}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="border-t border-black/10" />

                {/* =========================
                    Order Items
                ========================= */}

                <div className="p-6 sm:p-7">
                  <div className="mb-5 flex items-center gap-2">
                    <ShoppingBag
                      size={15}
                      strokeWidth={1.4}
                    />

                    <p className="text-[10px] uppercase tracking-[0.22em] text-black/40">
                      {t("orders.orderItems")}
                    </p>
                  </div>

                  <div className="space-y-4">
                    {order.items?.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-4 rounded-2xl bg-[#faf9f7] p-4"
                      >
                        <div className="flex min-w-0 items-center gap-4">
                          {/* Product Image */}

                          {item.product?.image ? (
                            <img
                              src={item.product.image}
                              alt={
                                item.product.name ||
                                t("orders.product")
                              }
                              className="h-14 w-14 shrink-0 rounded-xl object-cover"
                            />
                          ) : (
                            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[#f3f1ee]">
                              <ShoppingBag
                                size={18}
                                strokeWidth={1.3}
                                className="text-black/40"
                              />
                            </div>
                          )}

                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-black">
                              {item.product?.name ||
                                t("orders.product")}
                            </p>

                            <p className="mt-1 text-xs text-black/40">
                              {t("orders.quantity")}: {item.quantity}
                            </p>
                          </div>
                        </div>

                        <p className="shrink-0 font-serif text-base">
                          $
                          {(
                            Number(item.price) *
                            item.quantity
                          ).toFixed(2)}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* =========================
                    Shipping Information
                ========================= */}
                {order.shippingAddress && (
                  <>
                    <div className="border-t border-black/10" />

                    <div className="p-6 sm:p-7">
                      <div className="rounded-2xl bg-[#f3f1ee] p-5">
                        <div className="flex items-center gap-2">
                          <MapPin
                            size={16}
                            strokeWidth={1.4}
                          />

                          <p className="text-[10px] font-medium uppercase tracking-[0.22em]">
                            {t("orders.shippingInfo")}
                          </p>
                        </div>

                        <p className="mt-4 text-sm leading-6 text-black/65">
                          {order.shippingAddress}
                        </p>

                        {order.phone && (
                          <div className="mt-3 flex items-center gap-2 text-sm text-black/55">
                            <Phone
                              size={14}
                              strokeWidth={1.4}
                            />

                            <span>{order.phone}</span>
                          </div>
                        )}

                        <div className="mt-5 space-y-2 border-t border-black/10 pt-4 text-xs text-black/55">
                          <div className="flex items-center justify-between">
                            <span>{t("orders.payment")}</span>
                            <span className="font-medium text-black/70">
                              {paymentLabel(order)}
                            </span>
                          </div>

                          <div className="flex items-center justify-between">
                            <span>{t("orders.delivery")}</span>
                            <span className="font-medium text-black/70">
                              {deliveryLabel(order)}
                            </span>
                          </div>

                          <div className="flex items-center justify-between">
                            <span>{t("orders.shippingFee")}</span>
                            <span className="font-medium text-black/70">
                              {shippingLabel(order)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </>
                )}
                {/* =========================
                    View Details
                ========================= */}

                <div className="border-t border-black/10 px-6 py-4 sm:px-7">
                  <div className="flex justify-end">
                    <Link
                      to={`/orders/${order.id}`}
                      className="group inline-flex items-center gap-2 rounded-full border border-black/10 bg-espresso text-cream px-5 py-2.5 text-xs font-medium transition hover:bg-winter hover:text-espresso sm:text-sm"
                    >
                      <Eye
                        size={15}
                        strokeWidth={1.5}
                      />

                      {t("orders.viewDetails")}
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
        {orders.length > 0 && (
          <div className="mt-6 rounded-2xl border border-black/10 bg-white">
            <PaginationControls
              pagination={pagination}
              onPageChange={setPage}
            />
          </div>
        )}
      </main>

      {/* Footer */}

      <footer className="border-t border-black/10 bg-espresso px-6 py-7">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 sm:flex-row">
          <p className="font-serif text-lg text-cream/70">
            chiro
          </p>

          <p className="text-xs text-cream/70">
            © {new Date().getFullYear()} Chiro. {t("footer.rights")}
          </p>
        </div>
      </footer>
    </div>
  );
}

export default MyOrders;