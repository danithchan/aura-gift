import { useCallback, useEffect, useState } from "react";

import {
  Eye,
  Mail,
  MapPin,
  Phone,
  Search,
  Shield,
  ShoppingBag,
  User as UserIcon,
  Users as UsersIcon,
  X,
} from "lucide-react";
import { useToast } from "../../context/ToastContext";
import {
  getUsers,
  getUserById,
  type User,
} from "../../api/user.api";
import type { PaginationMetadata } from "../../api/pagination";
import { PaginationControls } from "../../components/PaginationControls";
import { useVisibilityPolling } from "../../hooks/useVisibilityPolling";

const USERS_PAGE_SIZE = 20;

function Users() {
  const { showToast } = useToast();
  const [users, setUsers] = useState<User[]>([]);
  const [page, setPage] = useState(1);
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [pagination, setPagination] =
    useState<PaginationMetadata>({
      page: 1,
      pageSize: USERS_PAGE_SIZE,
      totalRecords: 0,
      totalPages: 0,
    });
  const [summary, setSummary] = useState({
    totalUsers: 0,
    adminUsers: 0,
    customerUsers: 0,
    totalOrders: 0,
  });

  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");

  const [selectedUser, setSelectedUser] =
    useState<User | null>(null);

  const [viewLoading, setViewLoading] =
    useState(false);

  // ==========================================
  // LOAD USERS
  // ==========================================

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 250);

    return () => window.clearTimeout(timer);
  }, [search]);

  const loadUsers = useCallback(async (signal: AbortSignal) => {
      try {
        const result = await getUsers(signal, {
          page,
          pageSize: USERS_PAGE_SIZE,
          search: debouncedSearch,
        });

        if (signal.aborted) return;
        setUsers(result.data);
        setPagination(result.pagination);
        setSummary(result.summary);
        if (result.pagination.page !== page) {
          setPage(result.pagination.page);
        }
      } catch (error) {
        if (signal.aborted) return;

        console.error(
          "Failed to load users:",
          error
        );
      } finally {
        if (!signal.aborted) {
          setLoading(false);
        }
      }
  }, [debouncedSearch, page]);

  useVisibilityPolling(loadUsers, 60_000);

  // ==========================================
  // SEARCH
  // ==========================================

  const filteredUsers = users;

  // ==========================================
  // VIEW USER
  // ==========================================

  const handleViewUser = async (
    user: User
  ) => {
    try {
      setViewLoading(true);

      const data = await getUserById(
        user.id
      );

      setSelectedUser(data);
    } catch (error) {
      console.error(
        "Failed to load user:",
        error
      );

     showToast("Failed to load user details.", "error");
    } finally {
      setViewLoading(false);
    }
  };

  // ==========================================
  // FORMAT DATE
  // ==========================================

  const formatDate = (
    date: string
  ) => {
    return new Date(
      date
    ).toLocaleDateString(
      "en-US",
      {
        year: "numeric",
        month: "short",
        day: "numeric",
      }
    );
  };

  return (
    <div className="space-y-6">

      {/* ========================================
          HEADER
      ======================================== */}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">

        <div>
          <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.25em] text-espresso/40">
            Administration
          </p>

          <h1 className="font-serif text-3xl tracking-[-0.03em] sm:text-4xl">
            Users
          </h1>

          <p className="mt-2 text-sm text-espresso/45">
            Manage customers and user accounts.
          </p>
        </div>

        {/* Search */}

        <div className="relative w-full sm:w-72">

          <Search
            size={16}
            strokeWidth={1.5}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-espresso/35"
          />

          <input
            type="text"
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
            placeholder="Search users..."
            className="h-11 w-full rounded-xl border border-line/10 bg-cream pl-10 pr-4 text-sm outline-none transition focus:border-line/30"
          />

        </div>

      </div>

      {/* ========================================
          STATS
      ======================================== */}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">

        {/* Total Users */}

        <div className="rounded-2xl border border-line/10 bg-cream p-4 sm:p-5">

          <div className="flex items-center justify-between">

            <div>
              <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-espresso/35">
                Total Users
              </p>

              <p className="mt-2 text-2xl font-semibold tracking-tight">
                {summary.totalUsers}
              </p>
            </div>

            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-espresso text-cream">
              <UsersIcon
                size={18}
                strokeWidth={1.5}
              />
            </div>

          </div>

        </div>

        {/* Customers */}

        <div className="rounded-2xl border border-line/10 bg-cream p-4 sm:p-5">

          <div className="flex items-center justify-between">

            <div>
              <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-espresso/35">
                Customers
              </p>

              <p className="mt-2 text-2xl font-semibold tracking-tight">
                {summary.customerUsers}
              </p>
            </div>

            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-espresso/5 text-espresso">
              <UserIcon
                size={18}
                strokeWidth={1.5}
              />
            </div>

          </div>

        </div>

        {/* Admins */}

        <div className="rounded-2xl border border-line/10 bg-cream p-4 sm:p-5">

          <div className="flex items-center justify-between">

            <div>
              <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-espresso/35">
                Admins
              </p>

              <p className="mt-2 text-2xl font-semibold tracking-tight">
                {summary.adminUsers}
              </p>
            </div>

            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-espresso/5 text-espresso">
              <Shield
                size={18}
                strokeWidth={1.5}
              />
            </div>

          </div>

        </div>

        {/* Orders */}

        <div className="rounded-2xl border border-line/10 bg-cream p-4 sm:p-5">

          <div className="flex items-center justify-between">

            <div>
              <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-espresso/35">
                Total Orders
              </p>

              <p className="mt-2 text-2xl font-semibold tracking-tight">
                {summary.totalOrders}
              </p>
            </div>

            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-espresso/5 text-espresso">
              <ShoppingBag
                size={18}
                strokeWidth={1.5}
              />
            </div>

          </div>

        </div>

      </div>

      {/* ========================================
          USERS TABLE
      ======================================== */}

      <div className="overflow-hidden rounded-2xl border border-line/10 bg-cream">

        {/* Desktop */}

        <div className="hidden overflow-x-auto md:block">

          <table className="w-full min-w-200">

            <thead>
              <tr className="border-b border-line/10 bg-cream-deep">

                <th className="px-5 py-4 text-left text-[9px] font-semibold uppercase tracking-[0.16em] text-espresso/40">
                  User
                </th>

                <th className="px-5 py-4 text-left text-[9px] font-semibold uppercase tracking-[0.16em] text-espresso/40">
                  Contact
                </th>

                <th className="px-5 py-4 text-left text-[9px] font-semibold uppercase tracking-[0.16em] text-espresso/40">
                  Role
                </th>

                <th className="px-5 py-4 text-left text-[9px] font-semibold uppercase tracking-[0.16em] text-espresso/40">
                  Orders
                </th>

                <th className="px-5 py-4 text-left text-[9px] font-semibold uppercase tracking-[0.16em] text-espresso/40">
                  Joined
                </th>

                <th className="px-5 py-4 text-right text-[9px] font-semibold uppercase tracking-[0.16em] text-espresso/40">
                  Action
                </th>

              </tr>
            </thead>

            <tbody>

              {loading ? (

                Array.from({
                  length: 5,
                }).map((_, index) => (

                  <tr
                    key={index}
                    className="border-b border-line/5"
                  >

                    <td
                      colSpan={6}
                      className="px-5 py-5"
                    >
                      <div className="h-5 w-full animate-pulse rounded bg-espresso/5" />
                    </td>

                  </tr>

                ))

              ) : filteredUsers.length === 0 ? (

                <tr>

                  <td
                    colSpan={6}
                    className="px-5 py-16 text-center"
                  >

                    <UsersIcon
                      size={28}
                      strokeWidth={1.2}
                      className="mx-auto text-espresso/20"
                    />

                    <p className="mt-3 text-sm text-espresso/45">
                      No users found.
                    </p>

                  </td>

                </tr>

              ) : (

                filteredUsers.map((user) => (

                  <tr
                    key={user.id}
                    className="border-b border-line/5 transition-colors last:border-0 hover:bg-espresso/1.5"
                  >

                    {/* User */}

                    <td className="px-5 py-4">

                      <div className="flex items-center gap-3">

                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-espresso text-sm font-medium text-cream">
                          {user.name
                            ?.charAt(0)
                            .toUpperCase()}
                        </div>

                        <div className="min-w-0">

                          <p className="truncate text-sm font-medium">
                            {user.name}
                          </p>

                          <p className="mt-0.5 text-[10px] text-espresso/35">
                            ID #{user.id}
                          </p>

                        </div>

                      </div>

                    </td>

                    {/* Contact */}

                    <td className="px-5 py-4">

                      <p className="text-xs text-espresso/70">
                        {user.email}
                      </p>

                      {user.phone && (

                        <p className="mt-1 text-[10px] text-espresso/35">
                          {user.phone}
                        </p>

                      )}

                    </td>

                    {/* Role */}

                    <td className="px-5 py-4">

                      {user.role === "ADMIN" ? (

                        <span className="inline-flex items-center gap-1.5 rounded-full bg-espresso px-2.5 py-1 text-[8px] font-semibold uppercase tracking-[0.12em] text-cream">
                          <Shield
                            size={10}
                          />
                          Admin
                        </span>

                      ) : (

                        <span className="inline-flex rounded-full bg-espresso/5 px-2.5 py-1 text-[8px] font-semibold uppercase tracking-[0.12em] text-espresso/55">
                          Customer
                        </span>

                      )}

                    </td>

                    {/* Orders */}

                    <td className="px-5 py-4">

                      <span className="text-sm font-medium">
                        {user._count?.orders ??
                          0}
                      </span>

                    </td>

                    {/* Joined */}

                    <td className="px-5 py-4">

                      <span className="text-xs text-espresso/50">
                        {formatDate(
                          user.createdAt
                        )}
                      </span>

                    </td>

                    {/* Action */}

                    <td className="px-5 py-4 text-right">

                      <button
                        type="button"
                        onClick={() =>
                          handleViewUser(
                            user
                          )
                        }
                        className="inline-flex h-9 items-center gap-2 rounded-lg border border-line/10 px-3 text-[9px] font-semibold uppercase tracking-[0.12em] transition hover:bg-espresso hover:text-cream"
                      >
                        <Eye size={13} />
                        View
                      </button>

                    </td>

                  </tr>

                ))

              )}

            </tbody>

          </table>

        </div>

        {/* ======================================
            MOBILE
        ====================================== */}

        <div className="md:hidden">

          {loading ? (

            <div className="space-y-3 p-4">

              {Array.from({
                length: 5,
              }).map((_, index) => (

                <div
                  key={index}
                  className="h-24 animate-pulse rounded-xl bg-espresso/5"
                />

              ))}

            </div>

          ) : filteredUsers.length === 0 ? (

            <div className="px-5 py-16 text-center">

              <UsersIcon
                size={28}
                strokeWidth={1.2}
                className="mx-auto text-espresso/20"
              />

              <p className="mt-3 text-sm text-espresso/45">
                No users found.
              </p>

            </div>

          ) : (

            <div className="divide-y divide-black/5">

              {filteredUsers.map((user) => (

                <div
                  key={user.id}
                  className="p-4"
                >

                  <div className="flex items-start justify-between gap-3">

                    <div className="flex min-w-0 items-center gap-3">

                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-espresso text-sm font-medium text-cream">
                        {user.name
                          ?.charAt(0)
                          .toUpperCase()}
                      </div>

                      <div className="min-w-0">

                        <p className="truncate text-sm font-medium">
                          {user.name}
                        </p>

                        <p className="mt-0.5 truncate text-[10px] text-espresso/40">
                          {user.email}
                        </p>

                      </div>

                    </div>

                    {user.role ===
                    "ADMIN" ? (

                      <span className="shrink-0 rounded-full bg-espresso px-2 py-1 text-[7px] font-semibold uppercase tracking-widest text-cream">
                        Admin
                      </span>

                    ) : (

                      <span className="shrink-0 rounded-full bg-espresso/5 px-2 py-1 text-[7px] font-semibold uppercase tracking-widest text-espresso/50">
                        User
                      </span>

                    )}

                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3">

                    <div>
                      <p className="text-[8px] font-semibold uppercase tracking-[0.12em] text-espresso/30">
                        Orders
                      </p>

                      <p className="mt-1 text-xs font-medium">
                        {user._count?.orders ??
                          0}
                      </p>
                    </div>

                    <div>
                      <p className="text-[8px] font-semibold uppercase tracking-[0.12em] text-espresso/30">
                        Joined
                      </p>

                      <p className="mt-1 text-xs text-espresso/50">
                        {formatDate(
                          user.createdAt
                        )}
                      </p>
                    </div>

                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      handleViewUser(
                        user
                      )
                    }
                    className="mt-4 flex h-9 w-full items-center justify-center gap-2 rounded-lg border border-line/10 text-[9px] font-semibold uppercase tracking-[0.12em] transition hover:bg-espresso hover:text-cream"
                  >
                    <Eye size={13} />
                    View Details
                  </button>

                </div>

              ))}

            </div>

          )}

        </div>

      </div>

      <div className="rounded-2xl border border-line/10 bg-cream">
        <PaginationControls
          pagination={pagination}
          onPageChange={setPage}
        />
      </div>

      {/* ========================================
          USER DETAILS MODAL
      ======================================== */}

      {(selectedUser || viewLoading) && (

        <div className="fixed inset-0 z-50 flex items-center justify-center bg-espresso/40 p-4 backdrop-blur-sm">

          <div className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-cream shadow-2xl">

            {/* Close */}

            <button
              type="button"
              onClick={() =>
                setSelectedUser(null)
              }
              className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-line/10 bg-cream transition hover:bg-espresso hover:text-cream"
            >
              <X size={16} />
            </button>

            {viewLoading ? (

              <div className="flex min-h-100 items-center justify-center">

                <div className="text-center">

                  <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-line/10 border-t-black" />

                  <p className="mt-4 text-xs text-espresso/40">
                    Loading user...
                  </p>

                </div>

              </div>

            ) : selectedUser ? (

              <div className="p-6 sm:p-8">

                {/* Profile */}

                <div className="text-center">

                  <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-espresso text-2xl font-medium text-cream">
                    {selectedUser.name
                      ?.charAt(0)
                      .toUpperCase()}
                  </div>

                  <h2 className="mt-4 font-serif text-2xl">
                    {selectedUser.name}
                  </h2>

                  <p className="mt-1 text-xs text-espresso/40">
                    User ID #{selectedUser.id}
                  </p>

                  <div className="mt-3">

                    {selectedUser.role ===
                    "ADMIN" ? (

                      <span className="inline-flex items-center gap-1.5 rounded-full bg-espresso px-3 py-1.5 text-[8px] font-semibold uppercase tracking-[0.12em] text-cream">
                        <Shield
                          size={10}
                        />
                        Administrator
                      </span>

                    ) : (

                      <span className="inline-flex rounded-full bg-espresso/5 px-3 py-1.5 text-[8px] font-semibold uppercase tracking-[0.12em] text-espresso/55">
                        Customer
                      </span>

                    )}

                  </div>

                </div>

                {/* Information */}

                <div className="mt-8 space-y-3">

                  {/* Email */}

                  <div className="flex items-center gap-4 rounded-2xl bg-cream-deep p-4">

                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cream">
                      <Mail
                        size={16}
                        strokeWidth={1.5}
                      />
                    </div>

                    <div className="min-w-0">

                      <p className="text-[8px] font-semibold uppercase tracking-[0.15em] text-espresso/30">
                        Email
                      </p>

                      <p className="mt-1 break-all text-sm">
                        {selectedUser.email}
                      </p>

                    </div>

                  </div>

                  {/* Phone */}

                  <div className="flex items-center gap-4 rounded-2xl bg-cream-deep p-4">

                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cream">
                      <Phone
                        size={16}
                        strokeWidth={1.5}
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[8px] font-semibold uppercase tracking-[0.15em] text-espresso/30">
                        Phone
                      </p>
                      <p className="mt-1 text-sm">
                        {selectedUser.phone ||
                          "Not provided"}
                      </p>

                    </div>

                  </div>

                  {/* Address */}

                  <div className="flex items-start gap-4 rounded-2xl bg-cream-deep p-4">

                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cream">
                      <MapPin
                        size={16}
                        strokeWidth={1.5}
                      />
                    </div>

                    <div className="min-w-0">

                      <p className="text-[8px] font-semibold uppercase tracking-[0.15em] text-espresso/30">
                        Address
                      </p>

                      <p className="mt-1 text-sm leading-6">
                        {selectedUser.address ||
                          "Not provided"}
                      </p>

                    </div>

                  </div>

                  {/* Orders */}

                  <div className="flex items-center gap-4 rounded-2xl bg-cream-deep p-4">

                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cream">
                      <ShoppingBag
                        size={16}
                        strokeWidth={1.5}
                      />
                    </div>

                    <div>

                      <p className="text-[8px] font-semibold uppercase tracking-[0.15em] text-espresso/30">
                        Orders
                      </p>

                      <p className="mt-1 text-sm">
                        {selectedUser._count
                          ?.orders ?? 0}{" "}
                        orders
                      </p>

                    </div>

                  </div>

                </div>

                {/* Footer info */}

                <div className="mt-6 border-t border-line/5 pt-5 text-center">

                  <p className="text-[9px] uppercase tracking-[0.15em] text-espresso/30">
                    Joined{" "}
                    {formatDate(
                      selectedUser.createdAt
                    )}
                  </p>

                </div>

              </div>

            ) : null}

          </div>

        </div>

      )}

    </div>
  );
}

export default Users;
