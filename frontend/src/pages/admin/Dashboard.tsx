import {
  useCallback,
  useRef,
  useState,
} from "react";

import {
  ArrowUpRight,
  Box,
  CheckCircle2,
  Clock3,
  DollarSign,
  Loader2,
  Package,
  ShoppingCart,
  Truck,
  Users,
  XCircle,
} from "lucide-react";

import {
  getDashboardStats,
  invalidateDashboardStatsCache,
  type DashboardStats,
} from "../../api/dashboard.api";
import { useToast } from "../../context/ToastContext";
import { useVisibilityPolling } from "../../hooks/useVisibilityPolling";

const Dashboard = () => {
  const { showToast } = useToast();
  const [dashboard, setDashboard] =
    useState<DashboardStats | null>(null);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] = useState("");
  const lastOrderCount = useRef<number | null>(null);
  const initialLoadDone = useRef(false);
  const requestGenerationRef = useRef(0);

  const applyDashboard = useCallback(
    (data: DashboardStats, notifyForNewOrders: boolean) => {
      const previousOrderCount = lastOrderCount.current;

      if (
        notifyForNewOrders &&
        previousOrderCount !== null &&
        data.summary.totalOrders > previousOrderCount
      ) {
        const newOrderCount =
          data.summary.totalOrders - previousOrderCount;

        showToast(
          `${newOrderCount} new customer order${newOrderCount === 1 ? "" : "s"} received.`,
        );
      }

      lastOrderCount.current = data.summary.totalOrders;
      setDashboard(data);
      setError("");
    },
    [showToast],
  );

  const loadDashboard = useCallback(
    async () => {
      const requestGeneration =
        ++requestGenerationRef.current;

      try {
        setLoading(true);
        setError("");
        invalidateDashboardStatsCache();

        const data =
          await getDashboardStats();

        if (requestGeneration !== requestGenerationRef.current) return;
        applyDashboard(data, true);
      } catch (error) {
        if (requestGeneration !== requestGenerationRef.current) return;

        console.error(
          "Failed to load dashboard:",
          error
        );

        setError(
          "Failed to load dashboard data."
        );
      } finally {
        if (requestGeneration === requestGenerationRef.current) {
          setLoading(false);
        }
      }
    },
    [applyDashboard]
  );

  const refreshDashboard = useCallback(async (signal: AbortSignal) => {
    const isInitialLoad = !initialLoadDone.current;
    const requestGeneration =
      ++requestGenerationRef.current;

    try {
      const data = await getDashboardStats(signal);

      if (
        signal.aborted ||
        requestGeneration !== requestGenerationRef.current
      ) return;
      applyDashboard(data, !isInitialLoad);
    } catch (error) {
      if (
        signal.aborted ||
        requestGeneration !== requestGenerationRef.current
      ) return;

      if (isInitialLoad) {
        console.error("Failed to load dashboard:", error);
        setError("Failed to load dashboard data.");
      } else {
        console.error("Failed to check for new orders:", error);
      }
    } finally {
      if (
        !signal.aborted &&
        requestGeneration === requestGenerationRef.current &&
        isInitialLoad
      ) {
        initialLoadDone.current = true;
        setLoading(false);
      }
    }
  }, [applyDashboard]);

  useVisibilityPolling(refreshDashboard, 60_000);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex items-center gap-3 text-muted">
          <Loader2
            size={20}
            className="animate-spin"
          />

          <span className="text-sm">
            Loading dashboard...
          </span>
        </div>
      </div>
    );
  }

  if (error || !dashboard) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
        <XCircle
          size={32}
          strokeWidth={1.4}
          className="text-muted"
        />

        <h2 className="mt-4 font-serif text-2xl">
          Unable to load dashboard
        </h2>

        <p className="mt-2 text-sm text-muted">
          {error}
        </p>

        <button
          onClick={loadDashboard}
          className="mt-6 rounded-full bg-espresso px-6 py-3 text-sm text-cream transition hover:bg-winter hover:text-espresso"
        >
          Try Again
        </button>
      </div>
    );
  }

  const {
    summary,
    statusSummary,
    recentOrders,
  } = dashboard;

  const cards = [
    {
      title: "Total Sales",
      value: `$${summary.totalSales.toFixed(2)}`,
      icon: DollarSign,
      description: "All non-cancelled orders",
    },
    {
      title: "Total Orders",
      value: summary.totalOrders,
      icon: ShoppingCart,
      description: "All orders",
    },
    {
      title: "Customers",
      value: summary.totalCustomers,
      icon: Users,
      description: "Registered customers",
    },
    {
      title: "Products",
      value: summary.totalProducts,
      icon: Box,
      description: "Products in store",
    },
  ];

  const statusItems = [
    {
      key: "PENDING",
      label: "Pending",
      value: statusSummary.PENDING,
      icon: Clock3,
    },
    {
      key: "CONFIRMED",
      label: "Confirmed",
      value: statusSummary.CONFIRMED,
      icon: CheckCircle2,
    },
    {
      key: "PROCESSING",
      label: "Processing",
      value: statusSummary.PROCESSING,
      icon: Package,
    },
    {
      key: "SHIPPED",
      label: "Shipped",
      value: statusSummary.SHIPPED,
      icon: Truck,
    },
    {
      key: "DELIVERED",
      label: "Delivered",
      value: statusSummary.DELIVERED,
      icon: CheckCircle2,
    },
    {
      key: "CANCELLED",
      label: "Cancelled",
      value: statusSummary.CANCELLED,
      icon: XCircle,
    },
  ];

  return (
    <div className="space-y-8">

      {/* =========================
          HEADER
      ========================= */}

      <div>
        <p className="text-[10px] uppercase tracking-[0.25em] text-muted">
          Overview
        </p>

        <div className="mt-2 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">

          <div>
            <h1 className="font-serif text-4xl tracking-tight text-espresso">
              Dashboard
            </h1>

            <p className="mt-2 text-sm text-muted">
              Welcome back. Here's what's
              happening with your store.
            </p>
          </div>

          <button
            onClick={loadDashboard}
            className="flex w-fit items-center gap-2 rounded-full border border-line bg-espresso px-4 py-2.5 text-xs text-cream transition hover:border-espresso hover:bg-winter hover:text-espresso"
          >
            <ArrowUpRight size={14} />

            Refresh
          </button>

        </div>
      </div>

      {/* =========================
          SUMMARY CARDS
      ========================= */}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

        {cards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.title}
              className="rounded-2xl border border-line bg-white/60 p-5 transition hover:border-espresso/40"
            >

              <div className="flex items-start justify-between">

                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-winter/60">

                  <Icon
                    size={19}
                    strokeWidth={1.5}
                  />

                </div>

                <ArrowUpRight
                  size={15}
                  strokeWidth={1.4}
                  className="text-muted/60"
                />

              </div>

              <p className="mt-6 text-xs uppercase tracking-[0.15em] text-muted">
                {card.title}
              </p>

              <p className="mt-2 font-serif text-3xl text-espresso">
                {card.value}
              </p>

              <p className="mt-2 text-xs text-muted">
                {card.description}
              </p>

            </div>
          );
        })}

      </div>

      {/* =========================
          STATUS + SALES
      ========================= */}

      <div className="grid gap-6 xl:grid-cols-[1fr_340px]">

        {/* ORDER STATUS */}

        <section className="rounded-2xl border border-line bg-white/60 p-6">

          <div className="flex items-center justify-between">

            <div>
              <p className="text-[10px] uppercase tracking-[0.22em] text-cream/60">
                Orders
              </p>

              <h2 className="mt-1 font-serif text-2xl">
                Order Status
              </h2>
            </div>

            <ShoppingCart
              size={20}
              strokeWidth={1.4}
              className="text-muted"
            />

          </div>

          <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">

            {statusItems.map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.key}
                  className="rounded-xl border border-line bg-cream/60 p-4"
                >

                  <div className="flex items-center justify-between">

                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-winter/60">

                      <Icon
                        size={17}
                        strokeWidth={1.4}
                      />

                    </div>

                    <span className="font-serif text-2xl">
                      {item.value}
                    </span>

                  </div>

                  <p className="mt-4 text-xs uppercase tracking-[0.12em] text-muted">
                    {item.label}
                  </p>

                </div>
              );
            })}

          </div>

        </section>

        {/* SALES */}

        <section className="rounded-2xl bg-espresso p-6 text-cream">

          <div className="flex items-start justify-between">

            <div>
              <p className="text-[10px] uppercase tracking-[0.22em] text-cream/60">
                Revenue
              </p>

              <h2 className="mt-2 font-serif text-3xl">
                ${summary.totalSales.toFixed(2)}
              </h2>
            </div>

            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-cream/10">

              <DollarSign
                size={18}
                strokeWidth={1.4}
              />

            </div>

          </div>

          <div className="mt-10 border-t border-cream/15 pt-5">

            <div className="flex items-center gap-2 text-sm">

              <ArrowUpRight size={15} />

              <span className="text-cream/70">
                Current total revenue
              </span>

            </div>

            <p className="mt-2 text-xs leading-5 text-cream/50">
              Cancelled orders are excluded from
              the total sales calculation.
            </p>

          </div>

        </section>

      </div>

      {/* =========================
          RECENT ORDERS
      ========================= */}

      <section className="overflow-hidden rounded-2xl border border-line bg-white/60">

        <div className="flex flex-col justify-between gap-4 border-b border-line p-6 sm:flex-row sm:items-center">

          <div>

            <p className="text-[10px] uppercase tracking-[0.22em] text-muted">
              Latest activity
            </p>

            <h2 className="mt-1 font-serif text-2xl">
              Recent Orders
            </h2>

          </div>

          <span className="rounded-full bg-winter/60 px-4 py-2 text-[10px] uppercase tracking-[0.15em] text-espresso">
            {recentOrders.length} Orders
          </span>

        </div>

        {recentOrders.length === 0 ? (

          <div className="flex min-h-48 flex-col items-center justify-center px-6 text-center">

            <ShoppingCart
              size={28}
              strokeWidth={1.3}
              className="text-muted/60"
            />

            <p className="mt-4 text-sm text-muted">
              No orders yet.
            </p>

          </div>

        ) : (

          <div className="overflow-x-auto">

            <table className="w-full min-w-175">

              <thead>

                <tr className="border-b border-line text-left">

                  <th className="px-6 py-4 text-[10px] font-medium uppercase tracking-[0.15em] text-muted">
                    Order
                  </th>

                  <th className="px-6 py-4 text-[10px] font-medium uppercase tracking-[0.15em] text-muted">
                    Customer
                  </th>

                  <th className="px-6 py-4 text-[10px] font-medium uppercase tracking-[0.15em] text-muted">
                    Items
                  </th>

                  <th className="px-6 py-4 text-[10px] font-medium uppercase tracking-[0.15em] text-muted">
                    Total
                  </th>

                  <th className="px-6 py-4 text-[10px] font-medium uppercase tracking-[0.15em] text-muted">
                    Status
                  </th>

                  <th className="px-6 py-4 text-[10px] font-medium uppercase tracking-[0.15em] text-muted">
                    Date
                  </th>

                </tr>

              </thead>

              <tbody>

                {recentOrders.map((order) => {

                  const itemCount =
                    order.items?.reduce(
                      (total, item) =>
                        total + item.quantity,
                      0
                    ) || 0;

                  return (
                    <tr
                      key={order.id}
                      className="border-b border-line/70 last:border-b-0"
                    >

                      <td className="px-6 py-5">
                        <span className="text-sm font-medium">
                          #{order.id}
                        </span>
                      </td>

                      <td className="px-6 py-5">

                        <div>

                          <p className="text-sm font-medium">
                            {order.user?.name ||
                              "Unknown Customer"}
                          </p>

                          <p className="mt-1 text-xs text-muted">
                            {order.user?.email ||
                              "No email"}
                          </p>

                        </div>

                      </td>

                      <td className="px-6 py-5">

                        <span className="text-sm text-muted">
                          {itemCount}
                        </span>

                      </td>

                      <td className="px-6 py-5">

                        <span className="font-serif text-lg">
                          $
                          {Number(
                            order.totalAmount
                          ).toFixed(2)}
                        </span>

                      </td>

                      <td className="px-6 py-5">

                        <span className="inline-flex rounded-full bg-winter/60 px-3 py-1.5 text-[10px] font-medium uppercase -tracking-widest text-espresso">
                          {order.status}
                        </span>

                      </td>

                      <td className="px-6 py-5">

                        <span className="text-xs text-muted">
                          {new Date(
                            order.createdAt
                          ).toLocaleDateString(
                            undefined,
                            {
                              year: "numeric",
                              month: "short",
                              day: "numeric",
                            }
                          )}
                        </span>

                      </td>

                    </tr>
                  );
                })}

              </tbody>

            </table>

          </div>
        )}

      </section>

    </div>
  );
};

export default Dashboard;
