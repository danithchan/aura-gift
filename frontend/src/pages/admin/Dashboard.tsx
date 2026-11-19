import {
  useCallback,
  useEffect,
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
  type DashboardStats,
} from "../../api/dashboard.api";

const Dashboard = () => {
  const [dashboard, setDashboard] =
    useState<DashboardStats | null>(null);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] = useState("");

  const loadDashboard = useCallback(
    async () => {
      try {
        setError("");

        const data =
          await getDashboardStats();

        setDashboard(data);
      } catch (error) {
        console.error(
          "Failed to load dashboard:",
          error
        );

        setError(
          "Failed to load dashboard data."
        );
      } finally {
        setLoading(false);
      }
    },
    []
  );

  // Load dashboard once when page opens
  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex items-center gap-3 text-black/45">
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
          className="text-black/40"
        />

        <h2 className="mt-4 font-serif text-2xl">
          Unable to load dashboard
        </h2>

        <p className="mt-2 text-sm text-black/45">
          {error}
        </p>

        <button
          onClick={loadDashboard}
          className="mt-6 rounded-full bg-black px-6 py-3 text-sm text-white transition hover:bg-black/80"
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
        <p className="text-[10px] uppercase tracking-[0.25em] text-gray-400">
          Overview
        </p>

        <div className="mt-2 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">

          <div>
            <h1 className="font-serif text-4xl tracking-tight text-black">
              Dashboard
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              Welcome back. Here's what's
              happening with your store.
            </p>
          </div>

          <button
            onClick={loadDashboard}
            className="flex w-fit items-center gap-2 rounded-full border border-black/10 bg-white px-4 py-2.5 text-xs text-gray-600 transition hover:border-black/20 hover:text-black"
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
              className="rounded-2xl border border-black/10 bg-white p-5 transition hover:border-black/20"
            >

              <div className="flex items-start justify-between">

                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f8f5f2]">

                  <Icon
                    size={19}
                    strokeWidth={1.5}
                  />

                </div>

                <ArrowUpRight
                  size={15}
                  strokeWidth={1.4}
                  className="text-black/25"
                />

              </div>

              <p className="mt-6 text-xs uppercase tracking-[0.15em] text-gray-400">
                {card.title}
              </p>

              <p className="mt-2 font-serif text-3xl text-black">
                {card.value}
              </p>

              <p className="mt-2 text-xs text-gray-400">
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

        <section className="rounded-2xl border border-black/10 bg-white p-6">

          <div className="flex items-center justify-between">

            <div>
              <p className="text-[10px] uppercase tracking-[0.22em] text-gray-400">
                Orders
              </p>

              <h2 className="mt-1 font-serif text-2xl">
                Order Status
              </h2>
            </div>

            <ShoppingCart
              size={20}
              strokeWidth={1.4}
              className="text-black/30"
            />

          </div>

          <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">

            {statusItems.map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.key}
                  className="rounded-xl bg-[#faf9f7] p-4"
                >

                  <div className="flex items-center justify-between">

                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white">

                      <Icon
                        size={17}
                        strokeWidth={1.4}
                      />

                    </div>

                    <span className="font-serif text-2xl">
                      {item.value}
                    </span>

                  </div>

                  <p className="mt-4 text-xs uppercase tracking-[0.12em] text-gray-500">
                    {item.label}
                  </p>

                </div>
              );
            })}

          </div>

        </section>

        {/* SALES */}

        <section className="rounded-2xl bg-black p-6 text-white">

          <div className="flex items-start justify-between">

            <div>
              <p className="text-[10px] uppercase tracking-[0.22em] text-white/40">
                Revenue
              </p>

              <h2 className="mt-2 font-serif text-3xl">
                ${summary.totalSales.toFixed(2)}
              </h2>
            </div>

            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10">

              <DollarSign
                size={18}
                strokeWidth={1.4}
              />

            </div>

          </div>

          <div className="mt-10 border-t border-white/10 pt-5">

            <div className="flex items-center gap-2 text-sm">

              <ArrowUpRight size={15} />

              <span className="text-white/60">
                Current total revenue
              </span>

            </div>

            <p className="mt-2 text-xs leading-5 text-white/35">
              Cancelled orders are excluded from
              the total sales calculation.
            </p>

          </div>

        </section>

      </div>

      {/* =========================
          RECENT ORDERS
      ========================= */}

      <section className="overflow-hidden rounded-2xl border border-black/10 bg-white">

        <div className="flex flex-col justify-between gap-4 border-b border-black/10 p-6 sm:flex-row sm:items-center">

          <div>

            <p className="text-[10px] uppercase tracking-[0.22em] text-gray-400">
              Latest activity
            </p>

            <h2 className="mt-1 font-serif text-2xl">
              Recent Orders
            </h2>

          </div>

          <span className="rounded-full bg-[#f8f5f2] px-4 py-2 text-[10px] uppercase tracking-[0.15em] text-gray-500">
            {recentOrders.length} Orders
          </span>

        </div>

        {recentOrders.length === 0 ? (

          <div className="flex min-h-48 flex-col items-center justify-center px-6 text-center">

            <ShoppingCart
              size={28}
              strokeWidth={1.3}
              className="text-black/25"
            />

            <p className="mt-4 text-sm text-gray-400">
              No orders yet.
            </p>

          </div>

        ) : (

          <div className="overflow-x-auto">

            <table className="w-full min-w-175">

              <thead>

                <tr className="border-b border-black/10 text-left">

                  <th className="px-6 py-4 text-[10px] font-medium uppercase tracking-[0.15em] text-gray-400">
                    Order
                  </th>

                  <th className="px-6 py-4 text-[10px] font-medium uppercase tracking-[0.15em] text-gray-400">
                    Customer
                  </th>

                  <th className="px-6 py-4 text-[10px] font-medium uppercase tracking-[0.15em] text-gray-400">
                    Items
                  </th>

                  <th className="px-6 py-4 text-[10px] font-medium uppercase tracking-[0.15em] text-gray-400">
                    Total
                  </th>

                  <th className="px-6 py-4 text-[10px] font-medium uppercase tracking-[0.15em] text-gray-400">
                    Status
                  </th>

                  <th className="px-6 py-4 text-[10px] font-medium uppercase tracking-[0.15em] text-gray-400">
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
                      className="border-b border-black/5 last:border-b-0"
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

                          <p className="mt-1 text-xs text-gray-400">
                            {order.user?.email ||
                              "No email"}
                          </p>

                        </div>

                      </td>

                      <td className="px-6 py-5">

                        <span className="text-sm text-gray-600">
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

                        <span className="inline-flex rounded-full bg-[#f8f5f2] px-3 py-1.5 text-[10px] font-medium uppercase -tracking-widest text-gray-600">
                          {order.status}
                        </span>

                      </td>

                      <td className="px-6 py-5">

                        <span className="text-xs text-gray-400">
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
