import {
  useCallback,
  useEffect,
  useMemo,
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

  user?: OrderUser | null;

  items?: OrderItem[];
}

const ORDER_STATUSES = [
  "PENDING",
  "CONFIRMED",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
];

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

  // ==============================
  // Load Orders
  // ==============================

  const loadOrders = useCallback(
    async (showLoading = false) => {
      try {
        if (showLoading) {
          setLoading(true);
        }

        const data =
          await getAllOrders();

        setOrders(
          Array.isArray(data)
            ? data
            : []
        );
      } catch (error) {
        console.error(
          "Failed to load orders:",
          error
        );

        if (showLoading) {
          alert(
            "Failed to load orders. Please try again."
          );
        }
      } finally {
        if (showLoading) {
          setLoading(false);
        }
      }
    },
    []
  );

useEffect(() => {
  loadOrders(true);
}, [loadOrders]);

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

    try {
      setUpdatingId(order.id);

      const result =
        await updateOrderStatus(
          order.id,
          newStatus
        );

      const updatedOrder =
        result?.order ?? result;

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
    } catch (error) {
      console.error(
        "Failed to update order status:",
        error
      );

      alert(
        "Failed to update order status. Please try again."
      );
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
          <p className="mb-2 text-xs uppercase tracking-[0.25em] text-pink-400">
            Sales
          </p>

          <h1 className="font-serif text-3xl sm:text-4xl">
            Orders
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Manage and track customer orders
            for Chiro.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-black/10 bg-white px-4 py-3">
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
        <div className="rounded-2xl border border-black/10 bg-white p-5">
          <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-pink-50">
            <ShoppingBag size={19} />
          </div>

          <p className="text-sm text-gray-500">
            Total Orders
          </p>

          <p className="mt-1 font-serif text-3xl">
            {totalOrders}
          </p>
        </div>

        <div className="rounded-2xl border border-black/10 bg-white p-5">
          <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-pink-50">
            <Package size={19} />
          </div>

          <p className="text-sm text-gray-500">
            Pending
          </p>

          <p className="mt-1 font-serif text-3xl">
            {pendingOrders}
          </p>
        </div>

        <div className="rounded-2xl border border-black/10 bg-white p-5">
          <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-pink-50">
            <Loader2 size={19} />
          </div>

          <p className="text-sm text-gray-500">
            Processing
          </p>

          <p className="mt-1 font-serif text-3xl">
            {processingOrders}
          </p>
        </div>

        <div className="rounded-2xl border border-black/10 bg-white p-5">
          <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-pink-50">
            <Package size={19} />
          </div>

          <p className="text-sm text-gray-500">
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

          <p className="mt-1 text-sm text-gray-400">
            View and manage all orders.
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          {/* Search */}

          <div className="relative w-full sm:max-w-md">
            <Search
              size={16}
              strokeWidth={1.5}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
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
                border border-black/10
                bg-white
                py-3
                pl-11
                pr-4
                text-sm
                outline-none
                transition
                placeholder:text-gray-400
                focus:border-pink-300
                focus:ring-2
                focus:ring-pink-100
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
                border border-black/10
                bg-white
                px-4
                py-3
                pr-10
                text-sm
                outline-none
                transition
                focus:border-pink-300
                focus:ring-2
                focus:ring-pink-100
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
              className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"
            />
          </div>
        </div>

        {/* Result count */}

        <div className="flex items-center justify-between">
          <p className="text-xs text-gray-400">
            Showing{" "}
            <span className="font-medium text-gray-600">
              {filteredOrders.length}
            </span>{" "}
            of{" "}
            <span className="font-medium text-gray-600">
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
              className="text-xs text-gray-400 transition hover:text-black"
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
            className="animate-spin text-pink-400"
          />
        </div>
      ) : filteredOrders.length ===
        0 ? (
        <div className="rounded-2xl border border-dashed border-black/15 bg-white px-6 py-16 text-center">
          <Package
            size={34}
            className="mx-auto mb-4 text-gray-300"
          />

          <h2 className="font-serif text-xl">
            No orders found
          </h2>

          <p className="mt-2 text-sm text-gray-400">
            Try changing your search or
            status filter.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-black/10 bg-white">
          {/* ==============================
              Desktop Table
          ============================== */}

          <div className="hidden overflow-x-auto md:block">
            <table className="w-full">
              <thead>
                <tr className="border-b border-black/10 bg-[#fffdfb] text-left">
                  <th className="px-5 py-4 text-[10px] uppercase tracking-[0.18em] text-gray-400">
                    Order
                  </th>

                  <th className="px-5 py-4 text-[10px] uppercase tracking-[0.18em] text-gray-400">
                    Customer
                  </th>

                  <th className="px-5 py-4 text-[10px] uppercase tracking-[0.18em] text-gray-400">
                    Date
                  </th>

                  <th className="px-5 py-4 text-[10px] uppercase tracking-[0.18em] text-gray-400">
                    Items
                  </th>

                  <th className="px-5 py-4 text-[10px] uppercase tracking-[0.18em] text-gray-400">
                    Total
                  </th>

                  <th className="px-5 py-4 text-[10px] uppercase tracking-[0.18em] text-gray-400">
                    Status
                  </th>

                  <th className="px-5 py-4 text-right text-[10px] uppercase tracking-[0.18em] text-gray-400">
                    Action
                  </th>
                </tr>
              </thead>

              <tbody>
                {filteredOrders.map(
                  (order) => (
                    <tr
                      key={order.id}
                      className="border-b border-black/10 last:border-0 hover:bg-[#fffdfb]"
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

                        <p className="mt-1 text-xs text-gray-400">
                          {getCustomerEmail(
                            order
                          )}
                        </p>
                      </td>

                      <td className="px-5 py-5">
                        <div className="flex items-center gap-2 text-sm text-gray-500">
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
                        <span className="text-sm text-gray-500">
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
                              updatingId ===
                              order.id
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
                                "bg-gray-50 text-gray-600 border-gray-100"
                              }
                            `}
                          >
                            {ORDER_STATUSES.map(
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
                            border border-black/10
                            px-3.5
                            py-2
                            text-xs
                            transition
                            hover:border-pink-200
                            hover:bg-pink-50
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
                      <p className="text-[10px] uppercase tracking-[0.2em] text-gray-400">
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
                          "bg-gray-50 text-gray-600 border-gray-100"
                        }
                      `}
                    >
                      {order.status}
                    </span>
                  </div>

                  <div className="mt-5 grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.16em] text-gray-400">
                        Customer
                      </p>

                      <p className="mt-1 truncate text-sm font-medium">
                        {getCustomerName(
                          order
                        )}
                      </p>
                    </div>

                    <div>
                      <p className="text-[10px] uppercase tracking-[0.16em] text-gray-400">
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
                      <p className="text-[10px] uppercase tracking-[0.16em] text-gray-400">
                        Date
                      </p>

                      <p className="mt-1 text-sm text-gray-500">
                        {formatDate(
                          order.createdAt
                        )}
                      </p>
                    </div>

                    <div>
                      <p className="text-[10px] uppercase tracking-[0.16em] text-gray-400">
                        Items
                      </p>

                      <p className="mt-1 text-sm text-gray-500">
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
                          updatingId ===
                          order.id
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
                          border border-black/10
                          bg-white
                          px-4
                          py-2.5
                          pr-9
                          text-xs
                          outline-none
                          focus:border-pink-300
                          focus:ring-2
                          focus:ring-pink-100
                          disabled:cursor-not-allowed
                          disabled:opacity-60
                        "
                      >
                        {ORDER_STATUSES.map(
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
                        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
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
                        border border-black/10
                        px-4
                        py-2.5
                        text-xs
                        transition
                        hover:border-pink-200
                        hover:bg-pink-50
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
        <div className="fixed inset-0 z-100 flex items-center justify-center bg-black/30 p-4 backdrop-blur-sm">
          <div
            className="
              max-h-[90vh]
              w-full
              max-w-2xl
              overflow-y-auto
              rounded-2xl
              border border-black/10
              bg-[#fffdfb]
              shadow-xl
            "
          >
            {/* Modal Header */}

            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-black/10 bg-[#fffdfb] px-5 py-5 sm:px-6">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-pink-400">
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
                  text-gray-500
                  transition
                  hover:bg-pink-50
                  hover:text-black
                "
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-6 p-5 sm:p-6">
              {/* Customer */}

              <div className="rounded-2xl border border-black/10 bg-white p-5">
                <div className="flex items-center gap-2">
                  <User
                    size={16}
                    strokeWidth={1.4}
                  />

                  <p className="text-[10px] uppercase tracking-[0.22em] text-gray-400">
                    Customer
                  </p>
                </div>

                <div className="mt-4">
                  <p className="font-medium">
                    {getCustomerName(
                      selectedOrder
                    )}
                  </p>

                  <p className="mt-1 text-sm text-gray-500">
                    {getCustomerEmail(
                      selectedOrder
                    )}
                  </p>

                  {selectedOrder.phone && (
                    <div className="mt-3 flex items-center gap-2 text-sm text-gray-500">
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

              <div className="rounded-2xl border border-black/10 bg-white p-5">
                <div className="grid gap-5 sm:grid-cols-3">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.18em] text-gray-400">
                      Date
                    </p>

                    <p className="mt-2 text-sm">
                      {formatDateTime(
                        selectedOrder.createdAt
                      )}
                    </p>
                  </div>

                  <div>
                    <p className="text-[10px] uppercase tracking-[0.18em] text-gray-400">
                      Items
                    </p>

                    <p className="mt-2 text-sm">
                      {getItemCount(
                        selectedOrder
                      )}
                    </p>
                  </div>

                  <div>
                    <p className="text-[10px] uppercase tracking-[0.18em] text-gray-400">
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

              {/* Items */}

              <div className="rounded-2xl border border-black/10 bg-white p-5">
                <div className="mb-4 flex items-center gap-2">
                  <ShoppingBag
                    size={16}
                    strokeWidth={1.4}
                  />

                  <p className="text-[10px] uppercase tracking-[0.22em] text-gray-400">
                    Order Items
                  </p>
                </div>

                <div className="space-y-3">
                  {selectedOrder.items?.map(
                    (item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-4 rounded-xl bg-[#faf9f7] p-3"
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
                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-pink-50">
                              <ShoppingBag
                                size={16}
                                className="text-pink-300"
                              />
                            </div>
                          )}

                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium">
                              {item.product
                                ?.name ||
                                "Product"}
                            </p>

                            <p className="mt-1 text-xs text-gray-400">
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

              <div className="rounded-2xl border border-black/10 bg-white p-5">
                <div className="flex items-center gap-2">
                  <MapPin
                    size={16}
                    strokeWidth={1.4}
                  />

                  <p className="text-[10px] uppercase tracking-[0.22em] text-gray-400">
                    Shipping Information
                  </p>
                </div>

                <p className="mt-4 text-sm leading-6 text-gray-600">
                  {selectedOrder.shippingAddress ||
                    "No shipping address"}
                </p>

                {selectedOrder.phone && (
                  <div className="mt-3 flex items-center gap-2 text-sm text-gray-500">
                    <Phone
                      size={14}
                      strokeWidth={1.4}
                    />

                    {selectedOrder.phone}
                  </div>
                )}
              </div>

              {/* Status */}

              <div className="border-t border-black/10 pt-5">
                <label className="mb-2 block text-sm font-medium">
                  Order Status
                </label>

                <div className="relative">
                  <select
                    value={
                      selectedOrder.status
                    }
                    disabled={
                      updatingId ===
                      selectedOrder.id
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
                      border border-black/10
                      bg-white
                      px-4
                      py-3
                      pr-10
                      text-sm
                      outline-none
                      transition
                      focus:border-pink-300
                      focus:ring-2
                      focus:ring-pink-100
                      disabled:cursor-not-allowed
                      disabled:opacity-60
                    "
                  >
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
                    className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"
                  />
                </div>

                {updatingId ===
                  selectedOrder.id && (
                  <div className="mt-3 flex items-center gap-2 text-xs text-gray-400">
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