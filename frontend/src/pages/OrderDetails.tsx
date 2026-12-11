import {
  useCallback,
  useRef,
  useState,
} from "react";

import {
  Link,
  useNavigate,
  useParams,
} from "react-router-dom";

import {
  ArrowLeft,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock3,
  MapPin,
  Package,
  Phone,
  ShoppingBag,
  Sparkles,
  Truck,
  XCircle,
} from "lucide-react";

import {cancelMyOrder, getOrderById } from "../api/order.api";
import Navbar from "../components/Navbar";
import { useVisibilityPolling } from "../hooks/useVisibilityPolling";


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
  updatedAt?: string;
    shippingFee?: number | string;
  paymentMethod?: string;
  paymentStatus?: string;
  deliveryArea?: string | null;
  items?: OrderItem[];
}

const statusSteps = [
  {
    key: "PENDING",
    label: "Pending",
    description: "Your order has been received.",
    icon: Clock3,
  },
  {
    key: "CONFIRMED",
    label: "Confirmed",
    description: "Your order has been confirmed.",
    icon: Check,
  },
  {
    key: "PROCESSING",
    label: "Processing",
    description: "Your order is being prepared.",
    icon: Package,
  },
  {
    key: "SHIPPED",
    label: "Shipped",
    description: "Your order is on the way.",
    icon: Truck,
  },
  {
    key: "DELIVERED",
    label: "Delivered",
    description: "Your order has been delivered.",
    icon: CheckCircle2,
  },
];

function OrderDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [order, setOrder] = useState<Order | null>(
    null
  );

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");
  const [cancelling, setCancelling] = useState(false);
  const [cancelError, setCancelError] = useState("");
  const requestGenerationRef = useRef(0);
  /*
  =========================
  Load Order
  =========================
  */

  const loadOrder = useCallback(async (signal?: AbortSignal) => {
    const requestGeneration =
      ++requestGenerationRef.current;
    const isCurrentRequest = () =>
      !signal?.aborted &&
      requestGeneration === requestGenerationRef.current;

    if (!id) {
      if (isCurrentRequest()) {
        setError("Order not found.");
        setLoading(false);
      }
      return;
    }

    try {
      setError("");

      const data = await getOrderById(Number(id), signal);

      if (!isCurrentRequest()) return;
      setOrder(data);
    } catch (error) {
      if (!isCurrentRequest()) return;

      console.error(
        "Failed to load order:",
        error
      );

      setError(
        "Failed to load this order. Please try again."
      );
    } finally {
      if (isCurrentRequest()) {
        setLoading(false);
      }
    }
  }, [id]);

  /*
  =========================
  Initial Load + Auto Refresh
  =========================
  */

  useVisibilityPolling(loadOrder, 30_000);

  /*
  =========================
  Loading
  =========================
  */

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
            Loading order details...
          </p>
        </div>
      </div>
    );
  }

  /*
  =========================
  Error
  =========================
  */

  if (error || !order) {
    return (
      <div className="min-h-screen bg-[#faf9f7] text-black">
        <Navbar />

        <main className="mx-auto flex min-h-[60vh] max-w-2xl flex-col items-center justify-center px-6 text-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#f3f1ee]">
            <Package
              size={30}
              strokeWidth={1.3}
              className="text-black/50"
            />
          </div>

          <h1 className="mt-6 font-serif text-3xl">
            Order not found
          </h1>

          <p className="mt-3 max-w-md text-sm leading-6 text-black/45">
            {error ||
              "We couldn't find the order you're looking for."}
          </p>

          <button
            onClick={() =>
              navigate("/my-orders")
            }
            className="mt-7 inline-flex items-center gap-2 rounded-full bg-black px-6 py-3.5 text-sm font-medium text-white transition hover:bg-black/80"
          >
            <ArrowLeft
              size={16}
              strokeWidth={1.5}
            />

            Back to My Orders
          </button>
        </main>
      </div>
    );
  }

  /*
  =========================
  Order Calculations
  =========================
  */

  const totalAmount = Number(
    order.totalAmount
  );

  const currentStatus =
    order.status?.toUpperCase();

  const currentStepIndex =
    statusSteps.findIndex(
      (step) => step.key === currentStatus
    );

  const isCancelled =
    currentStatus === "CANCELLED";
  const shippingFee = Number(order.shippingFee ?? 0);
  const itemsTotal = totalAmount - shippingFee;

  // Customers can cancel only COD orders that are still PENDING
  const canCancel =
    currentStatus === "PENDING" &&
    order.paymentMethod === "COD" &&
    order.paymentStatus === "UNPAID";

  const isAbaOrder = order.paymentMethod === "ABA";

  const handleCancel = async () => {
    if (cancelling) return;

    const confirmed = window.confirm(
      "Are you sure you want to cancel this order?"
    );

    if (!confirmed) return;

    try {
      setCancelling(true);
      setCancelError("");

      await cancelMyOrder(order.id);
      await loadOrder();
    } catch (err: any) {
      console.error("Failed to cancel order:", err);

      setCancelError(
        err?.response?.data?.message ||
          "Failed to cancel this order. Please try again."
      );
    } finally {
      setCancelling(false);
    }
  };
  /*
  =========================
  Render
  =========================
  */

  return (
    <div className="min-h-screen bg-[#faf9f7] text-black">
      <Navbar />

      <main className="mx-auto max-w-5xl px-6 py-12 sm:py-16">
        {/* =========================
            Back
        ========================= */}

        <Link
          to="/my-orders"
          className="group mb-8 inline-flex items-center gap-2 text-sm text-black/50 transition hover:text-black"
        >
          <ArrowLeft
            size={16}
            strokeWidth={1.5}
            className="transition-transform duration-300 group-hover:-translate-x-1"
          />

          Back to My Orders
        </Link>

        {/* =========================
            Header
        ========================= */}

        <div className="mb-8">
          <div className="flex items-center gap-2 text-black/40">
            <Sparkles
              size={14}
              strokeWidth={1.4}
            />

            <p className="text-[10px] uppercase tracking-[0.3em]">
              Order details
            </p>
          </div>

          <div className="mt-3 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <h1 className="font-serif text-4xl sm:text-5xl">
                Order #{order.id}
              </h1>

              {order.createdAt && (
                <div className="mt-3 flex items-center gap-2 text-sm text-black/45">
                  <CalendarDays
                    size={15}
                    strokeWidth={1.4}
                  />

                  {new Date(
                    order.createdAt
                  ).toLocaleDateString(
                    undefined,
                    {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    }
                  )}
                </div>
              )}
            </div>

            <div className="flex items-center gap-3">
              <span className="rounded-full bg-[#f3f1ee] px-4 py-2 text-[10px] font-medium uppercase tracking-[0.16em] text-black/65">
                {order.status}
              </span>
            </div>
          </div>
        </div>

        {/* =========================
            Status Timeline
        ========================= */}

        <div className="mb-6 rounded-3xl border border-black/10 bg-white p-6 sm:p-7">
          <div className="mb-7 flex items-center gap-3">
            {isCancelled ? (
              <XCircle
                size={22}
                strokeWidth={1.4}
                className="text-black/60"
              />
            ) : currentStatus ===
              "DELIVERED" ? (
              <CheckCircle2
                size={22}
                strokeWidth={1.4}
              />
            ) : (
              <Clock3
                size={22}
                strokeWidth={1.4}
              />
            )}

            <div>
              <p className="text-[10px] uppercase tracking-[0.22em] text-black/40">
                Order Status
              </p>

              <p className="mt-1 font-serif text-xl">
                {isCancelled
                  ? "CANCELLED"
                  : order.status}
              </p>
            </div>
          </div>

          {isCancelled ? (
            <div className="rounded-2xl bg-[rgba(247,25,25,0.8)] p-5">
              <div className="flex items-center gap-3 text-white">
                <XCircle
                  size={18}
                  strokeWidth={1.4}
                />

                <div>
                  <p className="text-sm font-medium text-white">
                    Order Cancelled
                  </p>

                  <p className="mt-1 text-xs text-white">
                    This order has been cancelled.
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              {statusSteps.map(
                (step, index) => {
                  const Icon = step.icon;

                  const isCompleted =
                    currentStepIndex >= index;

                  const isCurrent =
                    currentStatus === step.key;

                  const isLast =
                    index ===
                    statusSteps.length - 1;

                  return (
                    <div
                      key={step.key}
                      className="relative flex items-start gap-4"
                    >
                      {!isLast && (
                        <div
                          className={`absolute left-5.15 top-11 h-7 w-px ${
                            currentStepIndex >
                            index
                              ? "bg-black"
                              : "bg-black/10"
                          }`}
                        />
                      )}

                      <div
                        className={`relative z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-full border ${
                          isCompleted
                            ? "border-black bg-black text-white"
                            : "border-black/10 bg-[#f3f1ee] text-black/35"
                        }`}
                      >
                        <Icon
                          size={17}
                          strokeWidth={
                            isCurrent
                              ? 2
                              : 1.4
                          }
                        />
                      </div>

                      <div className="pt-1">
                        <p
                          className={`text-sm font-medium ${
                            isCompleted
                              ? "text-black"
                              : "text-black/35"
                          }`}
                        >
                          {step.label}
                        </p>

                        <p
                          className={`mt-1 text-xs ${
                            isCompleted
                              ? "text-black/45"
                              : "text-black/25"
                          }`}
                        >
                          {step.description}
                        </p>
                      </div>
                    </div>
                  );
                }
              )}
            </div>
          )}
        </div>
        {/* =========================
            Cancel Order
        ========================= */}

        {canCancel && (
          <div className="mb-6 rounded-3xl border border-black/10 bg-white p-6 sm:p-7">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <p className="text-sm font-medium">Changed your mind?</p>

                <p className="mt-1 text-xs text-black/45">
                  You can cancel this order until it is confirmed.
                </p>
              </div>

              <button
                type="button"
                onClick={handleCancel}
                disabled={cancelling}
                className="inline-flex w-fit items-center gap-2 rounded-full border border-black/15 px-5 py-2.5 text-xs font-medium transition hover:bg-black hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                <XCircle size={15} strokeWidth={1.5} />
                {cancelling ? "Cancelling..." : "Cancel order"}
              </button>
            </div>

            {cancelError && (
              <p className="mt-3 text-xs text-red-500">{cancelError}</p>
            )}
          </div>
        )}

        {isAbaOrder && currentStatus === "PENDING" && (
          <div className="mb-6 rounded-3xl bg-[#f3f1ee] p-5 text-xs leading-5 text-black/55">
            To cancel an ABA order, please contact us.
          </div>
        )}
        {/* =========================
            Main Grid
        ========================= */}

        <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
          {/* =========================
              Products
          ========================= */}

          <section className="overflow-hidden rounded-3xl border border-black/10 bg-white">
            <div className="border-b border-black/10 p-6 sm:p-7">
              <div className="flex items-center gap-2">
                <ShoppingBag
                  size={16}
                  strokeWidth={1.4}
                />

                <p className="text-[10px] uppercase tracking-[0.22em] text-black/40">
                  Order Items
                </p>
              </div>
            </div>

            <div className="divide-y divide-black/10">
              {order.items?.map((item) => {
                const itemTotal =
                  Number(item.price) *
                  item.quantity;

                return (
                  <div
                    key={item.id}
                    className="flex gap-4 p-6 sm:p-7"
                  >
                    {/* Product Image */}

                    {item.product?.image ? (
                      <img
                        src={
                          item.product.image
                        }
                        alt={
                          item.product.name ||
                          "Product"
                        }
                        className="h-20 w-20 shrink-0 rounded-2xl object-cover"
                      />
                    ) : (
                      <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-[#f3f1ee]">
                        <ShoppingBag
                          size={22}
                          strokeWidth={1.3}
                          className="text-black/40"
                        />
                      </div>
                    )}

                    <div className="flex min-w-0 flex-1 flex-col justify-between gap-3 sm:flex-row sm:items-center">
                      <div className="min-w-0">
                        <h3 className="truncate text-sm font-medium">
                          {item.product?.name ||
                            "Product"}
                        </h3>

                        <p className="mt-1 text-xs text-black/40">
                          Quantity:{" "}
                          {item.quantity}
                        </p>

                        <p className="mt-1 text-xs text-black/40">
                          Unit price: $
                          {Number(
                            item.price
                          ).toFixed(2)}
                        </p>
                      </div>

                      <p className="shrink-0 font-serif text-lg">
                        $
                        {itemTotal.toFixed(2)}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* =========================
              Summary
          ========================= */}

          <aside className="space-y-6">
                       {/* Total */}

            <div className="rounded-3xl border border-black/10 bg-white p-6 sm:p-7">
              <p className="text-[10px] uppercase tracking-[0.22em] text-black/40">
                Order Total
              </p>

              <p className="mt-3 font-serif text-4xl">
                ${totalAmount.toFixed(2)}
              </p>

              <div className="mt-6 border-t border-black/10 pt-5">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-black/45">Items</span>

                  <span>
                    {order.items?.reduce(
                      (total, item) => total + item.quantity,
                      0
                    ) || 0}
                  </span>
                </div>

                <div className="mt-3 flex items-center justify-between text-sm">
                  <span className="text-black/45">Status</span>

                  <span className="text-xs uppercase tracking-wider">
                    {order.status}
                  </span>
                </div>

                <div className="mt-3 flex items-center justify-between text-sm">
                  <span className="text-black/45">Subtotal</span>
                  <span>${itemsTotal.toFixed(2)}</span>
                </div>

                <div className="mt-3 flex items-center justify-between text-sm">
                  <span className="text-black/45">Shipping</span>
                  <span>
                    {shippingFee === 0 ? "Free" : `$${shippingFee.toFixed(2)}`}
                  </span>
                </div>

                <div className="mt-3 flex items-center justify-between text-sm">
                  <span className="text-black/45">Payment</span>
                  <span className="text-xs uppercase tracking-wider">
                    {order.paymentMethod === "ABA" ? "ABA QR" : "Cash on delivery"}
                  </span>
                </div>
              </div>
            </div>

            {/* Shipping */}

            <div className="rounded-3xl border border-black/10 bg-white p-6 sm:p-7">
              <div className="flex items-center gap-2">
                <MapPin
                  size={16}
                  strokeWidth={1.4}
                />

                <p className="text-[10px] uppercase tracking-[0.22em] text-black/40">
                  Shipping Information
                </p>
              </div>

              <div className="mt-5">
                <p className="text-sm leading-6 text-black/65">
                  {order.shippingAddress ||
                    "No shipping address"}
                </p>

                {order.phone && (
                  <div className="mt-4 flex items-center gap-2 text-sm text-black/55">
                    <Phone
                      size={14}
                      strokeWidth={1.4}
                    />

                    <span>
                      {order.phone}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Order Information */}

            <div className="rounded-3xl border border-black/10 bg-white p-6 sm:p-7">
              <div className="flex items-center gap-2">
                <Package
                  size={16}
                  strokeWidth={1.4}
                />

                <p className="text-[10px] uppercase tracking-[0.22em] text-black/40">
                  Order Information
                </p>
              </div>

              <div className="mt-5 space-y-4">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-sm text-black/45">
                    Order ID
                  </span>

                  <span className="text-sm font-medium">
                    #{order.id}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-4">
                  <span className="text-sm text-black/45">
                    Date
                  </span>

                  <span className="text-sm font-medium">
                    {new Date(
                      order.createdAt
                    ).toLocaleDateString()}
                  </span>
                </div>

                {order.updatedAt && (
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-sm text-black/45">
                      Updated
                    </span>

                    <span className="text-sm font-medium">
                      {new Date(
                        order.updatedAt
                      ).toLocaleDateString()}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </aside>
        </div>
      </main>

      {/* =========================
          Footer
      ========================= */}

      <footer className="border-t border-black/10 bg-espresso px-6 py-7">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-3 sm:flex-row">
          <p className="font-serif text-lg text-cream">
            chiro
          </p>

          <p className="text-xs text-cream/70">
            © {new Date().getFullYear()} Chiro.
            All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}

export default OrderDetails;
