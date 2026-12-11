import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  CalendarDays,
  ChevronDown,
  Eye,
  Loader2,
  MapPin,
  Package,
  Phone,
  Search,
  ShoppingBag,
  User,
  X,
} from "lucide-react";

import {
  getAllOrders,
  updateOrderStatus,
} from "../../api/order.api";
import { useToast } from "../../context/ToastContext";
import { getApiErrorMessage } from "../../utils/apiError";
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

interface OrderUser {
  id: number;
  name: string;
  email: string;
  phone?: string | null;
}

interface Order {
  id: number;
  userId: number;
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

  user?: OrderUser | null;

  items?: OrderItem[];
}

interface InitialOrdersRequest {
  controller: AbortController;
  promise: Promise<unknown>;
  abortTimer: number | null;
}

const ORDER_STATUSES = [
  "PENDING",
  "CONFIRMED",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
];

const isFinalOrderStatus = (status: string) =>
  status === "DELIVERED" || status === "CANCELLED";

const getOrderStatusOptions = (order: Order) => {
  if (isFinalOrderStatus(order.status)) {
    return [order.status];
  }

  return order.paymentStatus === "UNPAID"
    ? ORDER_STATUSES
    : ORDER_STATUSES.filter((status) => status !== "CANCELLED");
};

const statusStyles: Record<string, string> = {
  PENDING:
    "bg-yellow-50 text-yellow-700 border-yellow-100",

  CONFIRMED:
    "bg-blue-50 text-blue-700 border-blue-100",

  PROCESSING:
    "bg-purple-50 text-purple-700 border-purple-100",

  SHIPPED:
    "bg-indigo-50 text-indigo-700 border-indigo-100",

  DELIVERED:
    "bg-green-50 text-green-700 border-green-100",

  CANCELLED:
    "bg-red-50 text-red-600 border-red-100",
};

const Orders = () => {
  const [orders, setOrders] = useState<Order[]>(
    []
  );
const { showToast } = useToast();
  const [loading, setLoading] =
    useState(true);

  const [updatingId, setUpdatingId] =
    useState<number | null>(null);

  const [selectedOrder, setSelectedOrder] =
    useState<Order | null>(null);

  const [statusFilter, setStatusFilter] =
    useState("ALL");

  const [search, setSearch] =
    useState("");

  const isMountedRef = useRef(false);
  const ordersRequestGenerationRef = useRef(0);
  const initialOrdersRequestRef =
    useRef<InitialOrdersRequest | null>(null);
  const refreshControllersRef = useRef(new Set<AbortController>());

  // ==============================
  // Load Orders
  // ==============================

  const loadOrders = useCallback(async () => {
    if (!isMountedRef.current) return;

    const requestGeneration =
      ++ordersRequestGenerationRef.current;
    const controller = new AbortController();
    refreshControllersRef.current.add(controller);

    try {
      const data = await getAllOrders(controller.signal);

      if (
        controller.signal.aborted ||
        !isMountedRef.current ||
        requestGeneration !== ordersRequestGenerationRef.current
      ) {
        return;
      }

      setOrders(Array.isArray(data) ? data : []);
    } catch (error) {
      if (
        controller.signal.aborted ||
        !isMountedRef.current ||
        requestGeneration !== ordersRequestGenerationRef.current
      ) {
        return;
      }

      console.error("Failed to load orders:", error);
      showToast("Failed to load orders. Please try again.", "error");
    } finally {
      refreshControllersRef.current.delete(controller);
    }
  }, [showToast]);

  useEffect(() => {
    isMountedRef.current = true;
    let isActive = true;

    let request = initialOrdersRequestRef.current;
    if (request?.abortTimer !== null && request) {
      window.clearTimeout(request.abortTimer);
      request.abortTimer = null;
    }

    if (!request || request.controller.signal.aborted) {
      const controller = new AbortController();
      request = {
        controller,
        promise: getAllOrders(controller.signal),
        abortTimer: null,
      };
      initialOrdersRequestRef.current = request;
    }

    const currentRequest = request;
    const requestGeneration =
      ++ordersRequestGenerationRef.current;

    void currentRequest.promise
      .then((data) => {
        if (
          isActive &&
          isMountedRef.current &&
          !currentRequest.controller.signal.aborted &&
          requestGeneration === ordersRequestGenerationRef.current
        ) {
          setOrders(Array.isArray(data) ? data : []);
        }
      })
      .catch((error) => {
        if (
          !isActive ||
          !isMountedRef.current ||
          currentRequest.controller.signal.aborted ||
          requestGeneration !== ordersRequestGenerationRef.current
        ) {
          return;
        }

        console.error("Failed to load orders:", error);
        showToast("Failed to load orders. Please try again.", "error");
      })
      .finally(() => {
        if (
          isActive &&
          isMountedRef.current &&
          !currentRequest.controller.signal.aborted &&
          requestGeneration === ordersRequestGenerationRef.current
        ) {
          setLoading(false);
        }
      });

    return () => {
      isActive = false;
      isMountedRef.current = false;
      refreshControllersRef.current.forEach((controller) =>
        controller.abort()
      );
      refreshControllersRef.current.clear();

      if (initialOrdersRequestRef.current === currentRequest) {
        currentRequest.abortTimer = window.setTimeout(() => {
          if (initialOrdersRequestRef.current === currentRequest) {
            currentRequest.controller.abort();
            initialOrdersRequestRef.current = null;
          }
        }, 0);
      }
    };
  }, [showToast]);

  // ==============================
  // Update Status
  // ==============================

  const handleStatusChange = async (
    order: Order,
    newStatus: string
  ) => {
    if (
      order.status === newStatus ||
      updatingId === order.id
    ) {
      return;
    }

    if (isFinalOrderStatus(order.status)) {
      showToast(
        `A ${order.status.toLowerCase()} order cannot be changed.`,
        "error"
      );
      return;
    }

    if (newStatus === "CANCELLED" && order.paymentStatus !== "UNPAID") {
      showToast(
        "This order is already paid. Refund the customer manually before cancelling.",
        "error"
      );
      return;
    }

    try {
      setUpdatingId(order.id);
      ordersRequestGenerationRef.current += 1;

      const result =
        await updateOrderStatus(
          order.id,
          newStatus
        );

      const updatedOrder =
        result?.order ?? result;

      ordersRequestGenerationRef.current += 1;
      setOrders((prev) =>
        prev.map((item) =>
          item.id === order.id
            ? {
                ...item,
                ...updatedOrder,
                status: newStatus,
              }
            : item
        )
      );

      setSelectedOrder((prev) =>
        prev?.id === order.id
          ? {
              ...prev,
              ...updatedOrder,
              status: newStatus,
            }
          : prev
      );
      showToast(`Order #${order.id} updated to ${newStatus}.`);
    } catch (error: unknown) {
      console.error(
        "Failed to update order status:",
        error
      );

      showToast(
        getApiErrorMessage(
          error,
          "Failed to update order status. Please try again."
        ),
        "error"
      );

      // Reload so the list shows the real current status
      loadOrders();
    } finally {
      setUpdatingId(null);
    }
  };

  // ==============================
  // Stats
  // ==============================

  const totalOrders = orders.length;

  const pendingOrders =
    orders.filter(
      (order) =>
        order.status === "PENDING"
    ).length;

  const processingOrders =
    orders.filter(
      (order) =>
        order.status === "PROCESSING"
    ).length;

  const deliveredOrders =
    orders.filter(
      (order) =>
        order.status === "DELIVERED"
    ).length;

  // ==============================
  // Search + Filter
  // ==============================

  const filteredOrders = useMemo(() => {
    const keyword =
      search.trim().toLowerCase();

    return orders.filter((order) => {
      const matchesStatus =
        statusFilter === "ALL" ||
        order.status === statusFilter;

      const customerName =
        order.user?.name?.toLowerCase() ||
        "";

      const customerEmail =
        order.user?.email?.toLowerCase() ||
        "";

      const orderId =
        String(order.id);

      const matchesSearch =
        !keyword ||
        orderId.includes(keyword) ||
        customerName.includes(keyword) ||
        customerEmail.includes(keyword);

      return (
        matchesStatus &&
        matchesSearch
      );
    });
  }, [
    orders,
    statusFilter,
    search,
  ]);

  // ==============================
  // Helpers
  // ==============================
  const getPaymentLabel = (order: Order) =>
    order.paymentMethod === "ABA" ? "ABA QR" : "Cash on delivery";

  const getDeliveryLabel = (order: Order) =>
    order.deliveryArea === "PROVINCE" ? "Province" : "Phnom Penh";
  const getCustomerName = (
    order: Order
  ) => {
    return (
      order.user?.name ||
      `Customer #${order.userId}`
    );
  };

  const getCustomerEmail = (
    order: Order
  ) => {
    return (
      order.user?.email ||
      "No email"
    );
  };

  const getItemCount = (
    order: Order
  ) => {
    return (
      order.items?.reduce(
        (total, item) =>
          total + item.quantity,
        0
      ) || 0
    );
  };

  const formatDate = (
    date: string
  ) => {
    return new Date(
      date
    ).toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const formatDateTime = (
    date: string
  ) => {
    return new Date(
      date
    ).toLocaleString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // ==============================
  // UI
  // ==============================

  return (
    <div className="mx-auto max-w-7xl">
      {/* ==============================
          Header
      ============================== */}

      <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-2 text-xs uppercase tracking-[0.25em] text-muted">
            Sales
          </p>

          <h1 className="font-serif text-3xl sm:text-4xl">
            Orders
          </h1>

          <p className="mt-2 text-sm text-muted">
            Manage and track customer orders
            for Chiro.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-line/10 bg-cream px-4 py-3">
          <ShoppingBag
            size={17}
            strokeWidth={1.5}
          />

          <span className="text-sm">
            {totalOrders} Orders
          </span>
        </div>
      </div>

      {/* ==============================
          Stats
      ============================== */}

      <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-line/90 bg-white/60 p-5">
          <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-winter">
            <ShoppingBag size={19} />
          </div>

          <p className="text-sm text-muted">
            Total Orders
          </p>

          <p className="mt-1 font-serif text-3xl">
            {totalOrders}
          </p>
        </div>

        <div className="rounded-2xl border border-line/90 bg-white/60 p-5">
          <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-winter">
            <Package size={19} />
          </div>

          <p className="text-sm text-muted">
            Pending
          </p>

          <p className="mt-1 font-serif text-3xl">
            {pendingOrders}
          </p>
        </div>

        <div className="rounded-2xl border border-line/90 bg-white/60 p-5">
          <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-winter">
            <Loader2 size={19} />
          </div>

          <p className="text-sm text-muted">
            Processing
          </p>

          <p className="mt-1 font-serif text-3xl">
            {processingOrders}
          </p>
        </div>

        <div className="rounded-2xl border border-line/90 bg-white/60 p-5">
          <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-winter">
            <Package size={19} />
          </div>

          <p className="text-sm text-muted">
            Delivered
          </p>

          <p className="mt-1 font-serif text-3xl">
            {deliveredOrders}
          </p>
        </div>
      </div>

      {/* ==============================
          Filter + Search
      ============================== */}

      <div className="mb-5 flex flex-col gap-4">
        <div>
          <h2 className="font-serif text-2xl">
            Customer Orders
          </h2>

          <p className="mt-1 text-sm text-muted">
            View and manage all orders.
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          {/* Search */}

          <div className="relative w-full sm:max-w-md">
            <Search
              size={16}
              strokeWidth={1.5}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted"
            />

            <input
              type="text"
              value={search}
              onChange={(e) =>
                setSearch(
                  e.target.value
                )
              }
              placeholder="Search order, customer, or email..."
              className="
                w-full
                rounded-xl
                border border-line/90
                bg-white/60
                py-3
                pl-11
                pr-4
                text-sm
                outline-none
                transition
                placeholder:text-muted
                focus:border-espresso
                focus:ring-2
                focus:ring-espresso/40
              "
            />
          </div>

          {/* Status Filter */}

          <div className="relative w-full sm:w-48">
            <select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(
                  e.target.value
                )
              }
              className="
                w-full
                appearance-none
                rounded-xl
                border border-line/10
                bg-espresso/5
                px-4
                py-3
                pr-10
                text-sm
                outline-none
                transition
                focus:border-espresso
                focus:ring-2
                focus:ring-espresso/40
              "
            >
              <option value="ALL">
                All Orders
              </option>

              {ORDER_STATUSES.map(
                (status) => (
                  <option
                    key={status}
                    value={status}
                  >
                    {status}
                  </option>
                )
              )}
            </select>

            <ChevronDown
              size={16}
              className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-muted"
            />
          </div>
        </div>

        {/* Result count */}

        <div className="flex items-center justify-between">
          <p className="text-xs text-muted">
            Showing{" "}
            <span className="font-medium text-muted">
              {filteredOrders.length}
            </span>{" "}
            of{" "}
            <span className="font-medium text-muted">
              {orders.length}
            </span>{" "}
            orders
          </p>

          {(search ||
            statusFilter !==
              "ALL") && (
            <button
              onClick={() => {
                setSearch("");
                setStatusFilter("ALL");
              }}
              className="text-xs text-muted transition hover:text-espresso"
            >
              Clear filters
            </button>
          )}
        </div>
      </div>

      {/* ==============================
          Orders
      ============================== */}

      {loading ? (
        <div className="flex min-h-60 items-center justify-center">
          <Loader2
            size={28}
            className="animate-spin text-muted"
          />
        </div>
      ) : filteredOrders.length ===
        0 ? (
        <div className="rounded-2xl border border-dashed border-line/15 bg-cream px-6 py-16 text-center">
          <Package
            size={34}
            className="mx-auto mb-4 text-muted"
          />

          <h2 className="font-serif text-xl">
            No orders found
          </h2>

          <p className="mt-2 text-sm text-muted">
            Try changing your search or
            status filter.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-line/10 bg-cream">
          {/* ==============================
              Desktop Table
          ============================== */}

          <div className="hidden overflow-x-auto md:block">
            <table className="w-full bg-white/60">
              <thead>
                <tr className="border-b border-line/90 bg-cream-deep text-left">
                  <th className="px-5 py-4 text-[10px] uppercase tracking-[0.18em] text-muted">
                    Order
                  </th>

                  <th className="px-5 py-4 text-[10px] uppercase tracking-[0.18em] text-muted">
                    Customer
                  </th>

                  <th className="px-5 py-4 text-[10px] uppercase tracking-[0.18em] text-muted">
                    Date
                  </th>

                  <th className="px-5 py-4 text-[10px] uppercase tracking-[0.18em] text-muted">
                    Items
                  </th>

                  <th className="px-5 py-4 text-[10px] uppercase tracking-[0.18em] text-muted">
                    Total
                  </th>

                  <th className="px-5 py-4 text-[10px] uppercase tracking-[0.18em] text-muted">
                    Status
                  </th>

                  <th className="px-5 py-4 text-right text-[10px] uppercase tracking-[0.18em] text-muted">
                    Action
                  </th>
                </tr>
              </thead>

              <tbody>
                {filteredOrders.map(
                  (order) => (
                    <tr
                      key={order.id}
                      className="border-b border-line/10 last:border-0 "
                    >
                      <td className="px-5 py-5">
                        <p className="font-serif text-lg">
                          #{order.id}
                        </p>
                      </td>

                      <td className="px-5 py-5">
                        <p className="text-sm font-medium">
                          {getCustomerName(
                            order
                          )}
                        </p>

                        <p className="mt-1 text-xs text-muted">
                          {getCustomerEmail(
                            order
                          )}
                        </p>
                      </td>

                      <td className="px-5 py-5">
                        <div className="flex items-center gap-2 text-sm text-muted">
                          <CalendarDays
                            size={14}
                            strokeWidth={1.4}
                          />

                          {formatDate(
                            order.createdAt
                          )}
                        </div>
                      </td>

                      <td className="px-5 py-5">
                        <span className="text-sm text-muted">
                          {getItemCount(
                            order
                          )}
                        </span>
                      </td>

                      <td className="px-5 py-5">
                        <p className="font-serif text-lg">
                          $
                          {Number(
                            order.totalAmount
                          ).toFixed(2)}
                        </p>
                      </td>

                      <td className="px-5 py-5">
                        <div className="relative w-36">
                          <select
                            value={
                              order.status
                            }
                            disabled={
                              updatingId === order.id ||
                              isFinalOrderStatus(order.status)
                            }
                            onChange={(e) =>
                              handleStatusChange(
                                order,
                                e.target.value
                              )
                            }
                            className={`
                              w-full
                              appearance-none
                              rounded-full
                              border
                              px-3
                              py-2
                              pr-8
                              text-[10px]
                              font-medium
                              uppercase
                              tracking-[0.12em]
                              outline-none
                              disabled:cursor-not-allowed
                              disabled:opacity-60
                              ${
                                statusStyles[
                                  order.status
                                ] ||
                                "bg-cream-deep text-muted border-line"
                              }
                            `}
                          >
                            {getOrderStatusOptions(order).map(
                              (status) => (
                                <option
                                  key={status}
                                  value={
                                    status
                                  }
                                >
                                  {status}
                                </option>
                              )
                            )}
                          </select>

                          <ChevronDown
                            size={13}
                            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2"
                          />
                        </div>
                      </td>

                      <td className="px-5 py-5 text-right">
                        <button
                          onClick={() =>
                            setSelectedOrder(
                              order
                            )
                          }
                          className="
                            inline-flex
                            items-center
                            gap-2
                            rounded-xl
                            border border-line/10
                            px-3.5
                            py-2
                            text-xs
                            transition
                            hover:border-winter
                            hover:bg-winter
                          "
                        >
                          <Eye size={15} />

                          View
                        </button>
                      </td>
                    </tr>
                  )
                )}
              </tbody>
            </table>
          </div>

          {/* ==============================
              Mobile Cards
          ============================== */}

          <div className="divide-y divide-black/10 md:hidden">
            {filteredOrders.map(
              (order) => (
                <div
                  key={order.id}
                  className="p-5"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.2em] text-muted">
                        Order
                      </p>

                      <h3 className="mt-1 font-serif text-2xl">
                        #{order.id}
                      </h3>
                    </div>

                    <span
                      className={`
                        rounded-full
                        border
                        px-3
                        py-1.5
                        text-[9px]
                        font-medium
                        uppercase
                        tracking-[0.12em]
                        ${
                          statusStyles[
                            order.status
                          ] ||
                          "bg-cream-deep text-muted border-line"
                        }
                      `}
                    >
                      {order.status}
                    </span>
                  </div>

                  <div className="mt-5 grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.16em] text-muted">
                        Customer
                      </p>

                      <p className="mt-1 truncate text-sm font-medium">
                        {getCustomerName(
                          order
                        )}
                      </p>
                    </div>

                    <div>
                      <p className="text-[10px] uppercase tracking-[0.16em] text-muted">
                        Total
                      </p>

                      <p className="mt-1 font-serif text-lg">
                        $
                        {Number(
                          order.totalAmount
                        ).toFixed(2)}
                      </p>
                    </div>

                    <div>
                      <p className="text-[10px] uppercase tracking-[0.16em] text-muted">
                        Date
                      </p>

                      <p className="mt-1 text-sm text-muted">
                        {formatDate(
                          order.createdAt
                        )}
                      </p>
                    </div>

                    <div>
                      <p className="text-[10px] uppercase tracking-[0.16em] text-muted">
                        Items
                      </p>

                      <p className="mt-1 text-sm text-muted">
                        {getItemCount(
                          order
                        )}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 flex gap-2">
                    <div className="relative flex-1">
                      <select
                        value={
                          order.status
                        }
                        disabled={
                          updatingId === order.id ||
                          isFinalOrderStatus(order.status)
                        }
                        onChange={(e) =>
                          handleStatusChange(
                            order,
                            e.target.value
                          )
                        }
                        className="
                          w-full
                          appearance-none
                          rounded-xl
                          border border-line/10
                          bg-cream
                          px-4
                          py-2.5
                          pr-9
                          text-xs
                          outline-none
                          focus:border-winter
                          focus:ring-2
                          focus:ring-winter
                          disabled:cursor-not-allowed
                          disabled:opacity-60
                        "
                      >
                        {getOrderStatusOptions(order).map(
                          (status) => (
                            <option
                              key={status}
                              value={
                                status
                              }
                            >
                              {status}
                            </option>
                          )
                        )}
                      </select>

                      <ChevronDown
                        size={14}
                        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted"
                      />
                    </div>

                    <button
                      onClick={() =>
                        setSelectedOrder(
                          order
                        )
                      }
                      className="
                        flex
                        items-center
                        gap-2
                        rounded-xl
                        border border-line/10
                        px-4
                        py-2.5
                        text-xs
                        transition
                        hover:border-winter
                        hover:bg-winter
                      "
                    >
                      <Eye size={15} />

                      View
                    </button>
                  </div>
                </div>
              )
            )}
          </div>
        </div>
      )}

      {/* ==============================
          Order Details Modal
      ============================== */}

      {selectedOrder && (
        <div className="fixed inset-0 z-100 flex items-center justify-center bg-espresso/30 p-4 backdrop-blur-sm">
          <div
            className="
              max-h-[90vh]
              w-full
              max-w-2xl
              overflow-y-auto
              rounded-2xl
              border border-line/10
              bg-cream
              shadow-xl
            "
          >
            {/* Modal Header */}

            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-line/10 bg-cream px-5 py-5 sm:px-6">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-muted">
                  Chiro
                </p>

                <h2 className="mt-1 font-serif text-2xl">
                  Order #
                  {selectedOrder.id}
                </h2>
              </div>

              <button
                onClick={() =>
                  setSelectedOrder(null)
                }
                className="
                  rounded-full
                  p-2
                  text-muted
                  transition
                  hover:bg-winter
                  hover:text-espresso
                "
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-6 p-5 sm:p-6">
              {/* Customer */}

              <div className="rounded-2xl border border-line/90 bg-white/60 p-5">
                <div className="flex items-center gap-2">
                  <User
                    size={16}
                    strokeWidth={1.4}
                  />

                  <p className="text-[10px] uppercase tracking-[0.22em] text-muted">
                    Customer
                  </p>
                </div>

                <div className="mt-4">
                  <p className="font-medium">
                    {getCustomerName(
                      selectedOrder
                    )}
                  </p>

                  <p className="mt-1 text-sm text-muted">
                    {getCustomerEmail(
                      selectedOrder
                    )}
                  </p>

                  {selectedOrder.phone && (
                    <div className="mt-3 flex items-center gap-2 text-sm text-muted">
                      <Phone
                        size={14}
                        strokeWidth={1.4}
                      />

                      {selectedOrder.phone}
                    </div>
                  )}
                </div>
              </div>

              {/* Order Info */}

              <div className="rounded-2xl border border-line/90 bg-white/60 p-5">
                <div className="grid gap-5 sm:grid-cols-3">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.18em] text-muted">
                      Date
                    </p>

                    <p className="mt-2 text-sm">
                      {formatDateTime(
                        selectedOrder.createdAt
                      )}
                    </p>
                  </div>

                  <div>
                    <p className="text-[10px] uppercase tracking-[0.18em] text-muted">
                      Items
                    </p>

                    <p className="mt-2 text-sm">
                      {getItemCount(
                        selectedOrder
                      )}
                    </p>
                  </div>

                  <div>
                    <p className="text-[10px] uppercase tracking-[0.18em] text-muted">
                      Total
                    </p>

                    <p className="mt-1 font-serif text-xl">
                      $
                      {Number(
                        selectedOrder.totalAmount
                      ).toFixed(2)}
                    </p>
                  </div>
                </div>
              </div>
              {/* Payment & Delivery */}

              <div className="rounded-2xl border border-line/90 bg-white/60 p-5">
                <div className="grid gap-5 sm:grid-cols-3">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.18em] text-muted">
                      Payment
                    </p>

                    <p className="mt-2 text-sm">
                      {getPaymentLabel(selectedOrder)}
                    </p>
                  </div>

                  <div>
                    <p className="text-[10px] uppercase tracking-[0.18em] text-muted">
                      Delivery
                    </p>

                    <p className="mt-2 text-sm">
                      {getDeliveryLabel(selectedOrder)}
                    </p>
                  </div>

                  <div>
                    <p className="text-[10px] uppercase tracking-[0.18em] text-muted">
                      Shipping fee
                    </p>

                    <p className="mt-2 text-sm">
                      {Number(selectedOrder.shippingFee ?? 0) === 0
                        ? "Free"
                        : `$${Number(selectedOrder.shippingFee).toFixed(2)}`}
                    </p>
                  </div>
                </div>

                {selectedOrder.paymentMethod === "ABA" && (
                  <p className="mt-4 rounded-xl bg-cream-deep px-4 py-3 text-xs leading-5 text-espresso/55">
                    ABA order: check your ABA app and make sure the
                    payment arrived before you confirm this order.
                  </p>
                )}
              </div>
              {/* Items */}

              <div className="rounded-2xl border border-line/90 bg-white/60 p-5">
                <div className="mb-4 flex items-center gap-2">
                  <ShoppingBag
                    size={16}
                    strokeWidth={1.4}
                  />

                  <p className="text-[10px] uppercase tracking-[0.22em] text-muted">
                    Order Items
                  </p>
                </div>

                <div className="space-y-3">
                  {selectedOrder.items?.map(
                    (item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-4 rounded-xl bg-espresso/10 p-3"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          {item.product?.image ? (
                            <img
                              src={
                                item.product
                                  .image
                              }
                              alt={
                                item.product
                                  .name
                              }
                              className="h-12 w-12 shrink-0 rounded-lg object-cover"
                            />
                          ) : (
                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-winter">
                              <ShoppingBag
                                size={16}
                                className="text-muted"
                              />
                            </div>
                          )}

                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium">
                              {item.product
                                ?.name ||
                                "Product"}
                            </p>

                            <p className="mt-1 text-xs text-muted">
                              Qty:{" "}
                              {
                                item.quantity
                              }
                            </p>
                          </div>
                        </div>

                        <p className="shrink-0 font-serif">
                          $
                          {(
                            Number(
                              item.price
                            ) *
                            item.quantity
                          ).toFixed(2)}
                        </p>
                      </div>
                    )
                  )}
                </div>
              </div>

              {/* Shipping */}

              <div className="rounded-2xl border border-line/90 bg-white/60 p-5">
                <div className="flex items-center gap-2">
                  <MapPin
                    size={16}
                    strokeWidth={1.4}
                  />

                  <p className="text-[10px] uppercase tracking-[0.22em] text-muted">
                    Shipping Information
                  </p>
                </div>

                <p className="mt-4 text-sm leading-6 text-muted">
                  {selectedOrder.shippingAddress ||
                    "No shipping address"}
                </p>

                {selectedOrder.phone && (
                  <div className="mt-3 flex items-center gap-2 text-sm text-muted">
                    <Phone
                      size={14}
                      strokeWidth={1.4}
                    />

                    {selectedOrder.phone}
                  </div>
                )}
              </div>

              {/* Status */}

              <div className="border-t border-line/10 pt-5">
                <label className="mb-2 block text-sm font-medium">
                  Order Status
                </label>

                <div className="relative">
                  <select
                    value={
                      selectedOrder.status
                    }
                    disabled={
                      updatingId === selectedOrder.id ||
                      isFinalOrderStatus(selectedOrder.status)
                    }
                    onChange={(e) =>
                      handleStatusChange(
                        selectedOrder,
                        e.target.value
                      )
                    }
                    className="
                      w-full
                      appearance-none
                      rounded-xl
                      border border-line/90
                      bg-white/60
                      px-4
                      py-3
                      pr-10
                      text-sm
                      outline-none
                      transition
                      focus:border-espresso/50
                      focus:ring-espresso/50
                      disabled:cursor-not-allowed
                      disabled:opacity-60
                    "
                  >
                    {getOrderStatusOptions(selectedOrder).map(
                      (status) => (
                        <option
                          key={status}
                          value={status}
                        >
                          {status}
                        </option>
                      )
                    )}
                  </select>

                  <ChevronDown
                    size={16}
                    className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-muted"
                  />
                </div>

                {updatingId ===
                  selectedOrder.id && (
                  <div className="mt-3 flex items-center gap-2 text-xs text-muted">
                    <Loader2
                      size={14}
                      className="animate-spin"
                    />

                    Updating order status...
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Orders;