import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";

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
import Navbar from "../components/Navbar";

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
  items?: OrderItem[];
}

function MyOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadOrders = useCallback(async () => {
    try {
      setError("");

      const data = await getMyOrders();

      setOrders(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Failed to load orders:", error);

      setError(
        "Failed to load your orders. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOrders();

    const interval = setInterval(() => {
      loadOrders();
    }, 10000);

    return () => {
      clearInterval(interval);
    };
  }, [loadOrders]);

  /* =========================
     Loading
  ========================= */

  if (loading) {
    return (
      <div className="min-h-screen bg-[#faf9f7] text-black">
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
            Loading your orders...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#faf9f7] text-black">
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
              Your purchase history
            </p>
          </div>

          <div className="mt-3 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <h1 className="font-serif text-4xl leading-tight sm:text-5xl">
                My Orders
              </h1>

              <p className="mt-3 max-w-xl text-sm leading-6 text-black/50">
                View your previous purchases and keep track of
                your Chiro orders.
              </p>
            </div>

            <Link
              to="/"
              className="group flex w-fit items-center gap-2 rounded-full border border-black/10 bg-white px-5 py-3 text-sm font-medium transition hover:bg-black hover:text-white"
            >
              <ArrowLeft
                size={16}
                strokeWidth={1.5}
                className="transition-transform duration-300 group-hover:-translate-x-1"
              />

              Continue Shopping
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
              No orders yet
            </h2>

            <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-black/45">
              You haven't placed any orders yet. Discover
              something beautiful and make your first purchase.
            </p>

            <Link
              to="/"
              className="mt-7 inline-flex items-center gap-2 rounded-full bg-black px-6 py-3.5 text-sm font-medium text-white transition hover:bg-black/80"
            >
              Start Shopping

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
                          Order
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
                        Total
                      </p>

                      <p className="mt-1 font-serif text-2xl">
                        $
                        {Number(
                          order.totalAmount
                        ).toFixed(2)}
                      </p>

                      <span className="mt-3 inline-flex rounded-full bg-[#f3f1ee] px-4 py-2 text-[10px] font-medium uppercase tracking-[0.16em] text-black/65">
                        {order.status}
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
                      Order Items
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
                                "Product"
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
                                "Product"}
                            </p>

                            <p className="mt-1 text-xs text-black/40">
                              Quantity: {item.quantity}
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
                            Shipping Information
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
                      className="group inline-flex items-center gap-2 rounded-full border border-black/10 bg-white px-5 py-2.5 text-xs font-medium transition hover:bg-black hover:text-white"
                    >
                      <Eye
                        size={15}
                        strokeWidth={1.5}
                      />

                      View Details
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* =========================
            Bottom CTA
        ========================= */}

        {orders.length > 0 && (
          <div className="mt-10 overflow-hidden rounded-3xl bg-black p-7 text-white sm:p-10">
            <div className="flex flex-col justify-between gap-7 sm:flex-row sm:items-center">
              <div>
                <p className="text-[10px] uppercase tracking-[0.3em] text-white/40">
                  Keep gifting
                </p>

                <h2 className="mt-3 font-serif text-3xl">
                  Find something special.
                </h2>

                <p className="mt-2 max-w-md text-sm leading-6 text-white/45">
                  Discover more thoughtful gifts for the
                  people who mean the most to you.
                </p>
              </div>

              <Link
                to="/"
                className="flex w-fit items-center gap-2 rounded-full bg-white px-6 py-3.5 text-sm font-medium text-black transition hover:bg-white/85"
              >
                Shop Gifts

                <ArrowLeft
                  size={16}
                  strokeWidth={1.5}
                  className="rotate-180"
                />
              </Link>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}

      <footer className="border-t border-black/10 bg-white px-6 py-7">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 sm:flex-row">
          <p className="font-serif text-lg">
            chiro
          </p>

          <p className="text-xs text-black/40">
            © {new Date().getFullYear()} Chiro. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}

export default MyOrders;
