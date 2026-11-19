import { useEffect, useMemo, useRef, useState } from "react";

import {
  Plus,
  Pencil,
  Trash2,
  X,
  Tag,
  CalendarDays,
  Image as ImageIcon,
  Loader2,
  Upload,
  Search,
  AlertCircle,
  CheckCircle2,
  RefreshCw,
} from "lucide-react";

import {
  createPromotion,
  deletePromotion,
  getPromotions,
  updatePromotion,
  uploadPromotionImage,
  type Promotion,
  type PromotionFormData,
} from "../../api/promotionApi";

import { getProducts } from "../../api/product.api";

// ==============================
// Types
// ==============================

interface Product {
  id: number;
  name: string;
  price: number | string;
  stock: number;
  image?: string | null;
}

type PromoStatus = "active" | "scheduled" | "expired" | "inactive";
type FilterKey = "all" | PromoStatus;

interface ToastState {
  type: "success" | "error";
  message: string;
}

// ==============================
// Constants & Helpers
// ==============================

const emptyForm: PromotionFormData = {
  title: "",
  description: "",
  discount: "",
  image: "",
  productId: null,
  startDate: "",
  endDate: "",
  isActive: true,
};

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

const inputClass = `
  w-full rounded-xl border border-black/10 bg-white px-4 py-3
  text-sm outline-none transition
  focus:border-pink-300 focus:ring-2 focus:ring-pink-100
  disabled:cursor-not-allowed disabled:bg-gray-50
`;

const STATUS_STYLES: Record<PromoStatus, { label: string; className: string }> = {
  active: { label: "Active", className: "bg-emerald-100 text-emerald-700" },
  scheduled: { label: "Scheduled", className: "bg-sky-100 text-sky-700" },
  expired: { label: "Expired", className: "bg-gray-200 text-gray-600" },
  inactive: { label: "Inactive", className: "bg-black/70 text-white" },
};

const FILTERS: { key: FilterKey; label: string }[] = [
  { key: "all", label: "All" },
  { key: "active", label: "Active" },
  { key: "scheduled", label: "Scheduled" },
  { key: "expired", label: "Expired" },
  { key: "inactive", label: "Inactive" },
];

// Today as YYYY-MM-DD in local time
const getToday = () => new Date().toLocaleDateString("en-CA");

const getStatus = (promotion: Promotion): PromoStatus => {
  if (!promotion.isActive) return "inactive";

  const today = getToday();
  const start = promotion.startDate.slice(0, 10);
  const end = promotion.endDate.slice(0, 10);

  if (today < start) return "scheduled";
  if (today > end) return "expired";

  return "active";
};

// Parse YYYY-MM-DD without timezone shifting
const formatDate = (value: string) => {
  const [y, m, d] = value.slice(0, 10).split("-").map(Number);

  return new Date(y, m - 1, d).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

const formatPrice = (value: number | string) =>
  `$${Number(value).toFixed(2)}`;

// ==============================
// Component
// ==============================

const Promotions = () => {
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [products, setProducts] = useState<Product[]>([]);

  const [loading, setLoading] = useState(true);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [togglingId, setTogglingId] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<PromotionFormData>(emptyForm);
  const [formError, setFormError] = useState<string | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<Promotion | null>(null);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<FilterKey>("all");

  const [toast, setToast] = useState<ToastState | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // ==============================
  // Toast
  // ==============================

  const showToast = (type: ToastState["type"], message: string) => {
    setToast({ type, message });
  };

  useEffect(() => {
    if (!toast) return;

    const timer = window.setTimeout(() => setToast(null), 3500);

    return () => window.clearTimeout(timer);
  }, [toast]);

  // ==============================
  // Load Data
  // ==============================

  // silent = true → don't replace the list with a loading state
  const loadPromotions = async (silent = false) => {
    try {
      if (!silent) setLoading(true);

      setLoadError(null);

      const data = await getPromotions();

      setPromotions(data);
    } catch (error) {
      console.error("Failed to load promotions:", error);

      if (!silent) {
        setLoadError("Failed to load promotions. Please try again.");
      } else {
        showToast("error", "Failed to refresh promotions.");
      }
    } finally {
      if (!silent) setLoading(false);
    }
  };

  const loadProducts = async () => {
    try {
      setLoadingProducts(true);

      const data = await getProducts();

      setProducts(data);
    } catch (error) {
      console.error("Failed to load products:", error);
    } finally {
      setLoadingProducts(false);
    }
  };

  useEffect(() => {
    loadPromotions();
    loadProducts();
  }, []);

  // ==============================
  // Modal: Esc to close + lock scroll
  // ==============================

  const closeForm = () => {
    if (saving || uploadingImage) return;

    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);
    setFormError(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  useEffect(() => {
    if (!showForm && !deleteTarget) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;

      if (deleteTarget) {
        if (deletingId === null) setDeleteTarget(null);
      } else {
        closeForm();
      }
    };

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showForm, deleteTarget, saving, uploadingImage, deletingId]);

  // ==============================
  // Form Handlers
  // ==============================

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;

    setForm((prev) => ({ ...prev, [name]: value }));
    setFormError(null);
  };

  const openAddForm = () => {
    setEditingId(null);
    setForm({ ...emptyForm, startDate: getToday() });
    setFormError(null);
    setShowForm(true);
  };

  const openEditForm = (promotion: Promotion) => {
    setEditingId(promotion.id);

    setForm({
      title: promotion.title,
      description: promotion.description ?? "",
      discount: promotion.discount ?? "",
      image: promotion.image ?? "",
      productId: promotion.productId ?? null,
      startDate: promotion.startDate.slice(0, 10),
      endDate: promotion.endDate.slice(0, 10),
      isActive: promotion.isActive,
    });

    setFormError(null);
    setShowForm(true);
  };

  // ==============================
  // Upload Image
  // ==============================

  const handleImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setFormError("Please select an image file (PNG, JPG or WEBP).");
      e.target.value = "";
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      setFormError("Image size must be less than 5MB.");
      e.target.value = "";
      return;
    }

    try {
      setUploadingImage(true);
      setFormError(null);

      const result = await uploadPromotionImage(file);

      if (!result?.imageUrl) {
        throw new Error("Image URL was not returned from server.");
      }

      setForm((prev) => ({ ...prev, image: result.imageUrl }));
    } catch (error) {
      console.error("Failed to upload promotion image:", error);

      setFormError("Failed to upload image. Please try again.");
    } finally {
      setUploadingImage(false);
      e.target.value = ""; // allow selecting the same file again
    }
  };

  const handleRemoveImage = () => {
    setForm((prev) => ({ ...prev, image: "" }));

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // ==============================
  // Submit
  // ==============================

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const title = form.title.trim();

    if (!title) {
      setFormError("Please enter a promotion title.");
      return;
    }

    if (!form.startDate || !form.endDate) {
      setFormError("Please select a start date and an end date.");
      return;
    }

    if (form.endDate < form.startDate) {
      setFormError("End date must be on or after the start date.");
      return;
    }

    try {
      setSaving(true);
      setFormError(null);

      const submitData: PromotionFormData = {
        ...form,
        title,
        description: form.description?.trim() ?? "",
        discount: form.discount?.trim() ?? "",
        productId: form.productId ? Number(form.productId) : null,
      };

      if (editingId !== null) {
        await updatePromotion(editingId, submitData);
      } else {
        await createPromotion(submitData);
      }

      await loadPromotions(true);

      showToast(
        "success",
        editingId !== null
          ? "Promotion updated successfully."
          : "Promotion created successfully."
      );

      setShowForm(false);
      setEditingId(null);
      setForm(emptyForm);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    } catch (error: any) {
      console.error("Failed to save promotion:", error);

      setFormError(
        error?.response?.data?.message ||
          "Failed to save promotion. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  // ==============================
  // Delete
  // ==============================

  const confirmDelete = async () => {
    if (!deleteTarget) return;

    try {
      setDeletingId(deleteTarget.id);

      await deletePromotion(deleteTarget.id);

      setPromotions((prev) =>
        prev.filter((item) => item.id !== deleteTarget.id)
      );

      showToast("success", "Promotion deleted.");
      setDeleteTarget(null);
    } catch (error) {
      console.error("Failed to delete promotion:", error);

      showToast("error", "Failed to delete promotion.");
    } finally {
      setDeletingId(null);
    }
  };

  // ==============================
  // Toggle Active
  // ==============================

  const handleToggleStatus = async (promotion: Promotion) => {
    if (togglingId !== null) return;

    try {
      setTogglingId(promotion.id);

      const updatedData: PromotionFormData = {
        title: promotion.title,
        description: promotion.description ?? "",
        discount: promotion.discount ?? "",
        image: promotion.image ?? "",
        productId: promotion.productId ?? null,
        startDate: promotion.startDate.slice(0, 10),
        endDate: promotion.endDate.slice(0, 10),
        isActive: !promotion.isActive,
      };

      const result = await updatePromotion(promotion.id, updatedData);

      if (result?.promotion) {
        setPromotions((prev) =>
          prev.map((item) =>
            item.id === promotion.id ? result.promotion : item
          )
        );
      } else {
        await loadPromotions(true);
      }

      showToast(
        "success",
        promotion.isActive ? "Promotion deactivated." : "Promotion activated."
      );
    } catch (error) {
      console.error("Failed to update promotion status:", error);

      showToast("error", "Failed to update promotion status.");
    } finally {
      setTogglingId(null);
    }
  };

  // ==============================
  // Derived Data
  // ==============================

  const counts = useMemo(() => {
    const base: Record<FilterKey, number> = {
      all: promotions.length,
      active: 0,
      scheduled: 0,
      expired: 0,
      inactive: 0,
    };

    promotions.forEach((item) => {
      base[getStatus(item)] += 1;
    });

    return base;
  }, [promotions]);

  const filteredPromotions = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return promotions.filter((item) => {
      if (filter !== "all" && getStatus(item) !== filter) return false;

      if (!keyword) return true;

      return (
        item.title.toLowerCase().includes(keyword) ||
        item.product?.name?.toLowerCase().includes(keyword)
      );
    });
  }, [promotions, search, filter]);

  const selectedProduct = products.find(
    (product) => product.id === Number(form.productId)
  );

  // ==============================
  // Render
  // ==============================

  return (
    <div className="mx-auto max-w-7xl">
      {/* ==============================
          Toast
      ============================== */}

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`
            fixed right-4 top-4 z-200 flex max-w-sm items-center gap-3
            rounded-xl border bg-white px-4 py-3 text-sm shadow-lg
            ${
              toast.type === "success"
                ? "border-emerald-200 text-emerald-700"
                : "border-red-200 text-red-600"
            }
          `}
        >
          {toast.type === "success" ? (
            <CheckCircle2 size={18} />
          ) : (
            <AlertCircle size={18} />
          )}

          <span>{toast.message}</span>

          <button
            onClick={() => setToast(null)}
            aria-label="Dismiss notification"
            className="ml-1 text-gray-400 hover:text-black"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* ==============================
          Header
      ============================== */}

      <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-2 text-xs uppercase tracking-[0.25em] text-pink-400">
            Marketing
          </p>

          <h1 className="font-serif text-3xl sm:text-4xl">Promotions</h1>

          <p className="mt-2 text-sm text-gray-500">
            Create and manage special offers for Chiro.
          </p>
        </div>

        <button
          onClick={openAddForm}
          className="flex items-center justify-center gap-2 rounded-xl bg-black px-5 py-3 text-sm font-medium text-white transition hover:bg-pink-500"
        >
          <Plus size={18} />
          Add Promotion
        </button>
      </div>

      {/* ==============================
          Stats
      ============================== */}

      <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: "Total", value: counts.all, icon: Tag },
          { label: "Active", value: counts.active, icon: Tag },
          { label: "Scheduled", value: counts.scheduled, icon: CalendarDays },
          { label: "Expired", value: counts.expired, icon: CalendarDays },
        ].map(({ label, value, icon: Icon }) => (
          <div
            key={label}
            className="rounded-2xl border border-black/10 bg-white p-5"
          >
            <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-pink-50">
              <Icon size={19} />
            </div>

            <p className="text-sm text-gray-500">{label}</p>

            <p className="mt-1 font-serif text-3xl">{value}</p>
          </div>
        ))}
      </div>

      {/* ==============================
          Search & Filters
      ============================== */}

      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-sm">
          <Search
            size={17}
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
          />

          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title or product..."
            aria-label="Search promotions"
            className={`${inputClass} pl-11`}
          />
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1">
          {FILTERS.map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setFilter(key)}
              className={`
                whitespace-nowrap rounded-full border px-4 py-2 text-xs font-medium transition
                ${
                  filter === key
                    ? "border-black bg-black text-white"
                    : "border-black/10 bg-white text-gray-600 hover:border-pink-200 hover:bg-pink-50"
                }
              `}
            >
              {label}
              <span className="ml-1.5 opacity-60">{counts[key]}</span>
            </button>
          ))}
        </div>
      </div>

      {/* ==============================
          Promotions List
      ============================== */}

      {loading ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="animate-pulse overflow-hidden rounded-2xl border border-black/10 bg-white"
            >
              <div className="aspect-4/3 bg-pink-50" />

              <div className="space-y-3 p-5">
                <div className="h-5 w-2/3 rounded bg-gray-100" />
                <div className="h-3 w-full rounded bg-gray-100" />
                <div className="h-3 w-4/5 rounded bg-gray-100" />
                <div className="h-16 rounded-xl bg-pink-50/60" />
              </div>
            </div>
          ))}
        </div>
      ) : loadError ? (
        <div className="rounded-2xl border border-red-100 bg-white px-6 py-14 text-center">
          <AlertCircle size={32} className="mx-auto mb-4 text-red-300" />

          <h2 className="font-serif text-xl">Something went wrong</h2>

          <p className="mt-2 text-sm text-gray-500">{loadError}</p>

          <button
            onClick={() => loadPromotions()}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-black px-5 py-2.5 text-sm text-white transition hover:bg-pink-500"
          >
            <RefreshCw size={15} />
            Try again
          </button>
        </div>
      ) : promotions.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-black/15 bg-white px-6 py-16 text-center">
          <Tag size={32} className="mx-auto mb-4 text-gray-300" />

          <h2 className="font-serif text-xl">No promotions yet</h2>

          <p className="mt-2 text-sm text-gray-400">
            Create your first Chiro promotion.
          </p>

          <button
            onClick={openAddForm}
            className="mt-5 rounded-xl bg-pink-100 px-5 py-2.5 text-sm text-black transition hover:bg-pink-200"
          >
            Create Promotion
          </button>
        </div>
      ) : filteredPromotions.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-black/15 bg-white px-6 py-14 text-center">
          <Search size={30} className="mx-auto mb-4 text-gray-300" />

          <h2 className="font-serif text-xl">No matching promotions</h2>

          <p className="mt-2 text-sm text-gray-400">
            Try a different search or filter.
          </p>

          <button
            onClick={() => {
              setSearch("");
              setFilter("all");
            }}
            className="mt-5 rounded-xl border border-black/10 px-5 py-2.5 text-sm transition hover:bg-gray-50"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredPromotions.map((promotion) => {
            const status = getStatus(promotion);
            const statusStyle = STATUS_STYLES[status];
            const isToggling = togglingId === promotion.id;

            return (
              <div
                key={promotion.id}
                className={`
                  overflow-hidden rounded-2xl border border-black/10 bg-white
                  transition duration-300 hover:-translate-y-1 hover:border-pink-200
                  ${status === "expired" ? "opacity-80" : ""}
                `}
              >
                {/* Image */}

                <div className="relative aspect-4/3 overflow-hidden bg-pink-50">
                  {promotion.image ? (
                    <img
                      src={promotion.image}
                      alt={promotion.title}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center">
                      <ImageIcon size={36} className="text-pink-200" />
                    </div>
                  )}

                  {promotion.discount && (
                    <span className="absolute left-4 top-4 rounded-full bg-white px-3 py-1.5 text-xs font-medium shadow-sm">
                      {promotion.discount}
                    </span>
                  )}

                  <span
                    className={`absolute right-4 top-4 rounded-full px-3 py-1.5 text-xs font-medium backdrop-blur ${statusStyle.className}`}
                  >
                    {statusStyle.label}
                  </span>
                </div>

                {/* Content */}

                <div className="p-5">
                  <h2 className="font-serif text-xl">{promotion.title}</h2>

                  {promotion.description && (
                    <p className="mt-2 line-clamp-2 text-sm leading-6 text-gray-500">
                      {promotion.description}
                    </p>
                  )}

                  {/* Product */}

                  <div className="mt-4 rounded-xl bg-pink-50/60 p-3">
                    <p className="text-[10px] uppercase tracking-[0.18em] text-pink-400">
                      Promotion Product
                    </p>

                    {promotion.product ? (
                      <div className="mt-2 flex items-center gap-3">
                        {promotion.product.image ? (
                          <img
                            src={promotion.product.image}
                            alt={promotion.product.name}
                            className="h-12 w-12 rounded-lg object-cover"
                          />
                        ) : (
                          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-white">
                            <Tag size={16} className="text-pink-300" />
                          </div>
                        )}

                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium">
                            {promotion.product.name}
                          </p>

                          <p className="mt-0.5 text-xs text-gray-500">
                            {formatPrice(promotion.product.price)}
                          </p>
                        </div>
                      </div>
                    ) : (
                      <p className="mt-2 text-xs text-gray-400">
                        No product selected
                      </p>
                    )}
                  </div>

                  {/* Dates */}

                  <div className="mt-4 flex items-center gap-2 text-xs text-gray-400">
                    <CalendarDays size={14} />

                    <span>
                      {formatDate(promotion.startDate)} —{" "}
                      {formatDate(promotion.endDate)}
                    </span>
                  </div>

                  {/* Active Switch */}

                  <div className="mt-4 flex items-center justify-between rounded-xl border border-black/10 px-4 py-3">
                    <span className="text-sm text-gray-600">
                      Show on website
                    </span>

                    <button
                      type="button"
                      role="switch"
                      aria-checked={promotion.isActive}
                      aria-label={`Toggle ${promotion.title}`}
                      disabled={isToggling}
                      onClick={() => handleToggleStatus(promotion)}
                      className={`
                        relative h-6 w-11 rounded-full transition
                        disabled:cursor-not-allowed disabled:opacity-60
                        ${promotion.isActive ? "bg-pink-400" : "bg-gray-300"}
                      `}
                    >
                      <span
                        className={`
                          absolute top-0.5 flex h-5 w-5 items-center justify-center
                          rounded-full bg-white shadow transition-all
                          ${promotion.isActive ? "left-5.5" : "left-0.5"}
                        `}
                      >
                        {isToggling && (
                          <Loader2
                            size={12}
                            className="animate-spin text-gray-500"
                          />
                        )}
                      </span>
                    </button>
                  </div>

                  {/* Actions */}

                  <div className="mt-4 flex gap-2 border-t border-black/10 pt-4">
                    <button
                      onClick={() => openEditForm(promotion)}
                      className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-black/10 py-2.5 text-sm transition hover:border-pink-200 hover:bg-pink-50"
                    >
                      <Pencil size={15} />
                      Edit
                    </button>

                    <button
                      onClick={() => setDeleteTarget(promotion)}
                      aria-label={`Delete ${promotion.title}`}
                      className="flex items-center justify-center rounded-xl border border-black/10 px-4 py-2.5 text-gray-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-500"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ==============================
          Delete Confirm Modal
      ============================== */}

      {deleteTarget && (
        <div
          className="fixed inset-0 z-100 flex items-center justify-center bg-black/30 p-4 backdrop-blur-sm"
          onClick={() => deletingId === null && setDeleteTarget(null)}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl border border-black/10 bg-[#fffdfb] p-6 shadow-xl"
          >
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-500">
              <Trash2 size={20} />
            </div>

            <h2 id="delete-title" className="font-serif text-2xl">
              Delete promotion?
            </h2>

            <p className="mt-2 text-sm leading-6 text-gray-500">
              “{deleteTarget.title}” will be permanently removed. This action
              cannot be undone.
            </p>

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                onClick={() => setDeleteTarget(null)}
                disabled={deletingId !== null}
                className="rounded-xl border border-black/10 px-5 py-3 text-sm transition hover:bg-gray-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                onClick={confirmDelete}
                disabled={deletingId !== null}
                className="flex items-center justify-center gap-2 rounded-xl bg-red-500 px-5 py-3 text-sm font-medium text-white transition hover:bg-red-600 disabled:opacity-50"
              >
                {deletingId !== null && (
                  <Loader2 size={16} className="animate-spin" />
                )}
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==============================
          Form Modal
      ============================== */}

      {showForm && (
        <div
          className="fixed inset-0 z-100 flex items-center justify-center bg-black/30 p-4 backdrop-blur-sm"
          onClick={closeForm}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="promotion-form-title"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-black/10 bg-[#fffdfb] shadow-xl"
          >
            {/* Modal Header */}

            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-black/10 bg-[#fffdfb] px-5 py-5 sm:px-6">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-pink-400">
                  Chiro
                </p>

                <h2
                  id="promotion-form-title"
                  className="mt-1 font-serif text-2xl"
                >
                  {editingId !== null ? "Edit Promotion" : "Add Promotion"}
                </h2>
              </div>

              <button
                onClick={closeForm}
                aria-label="Close"
                className="rounded-full p-2 text-gray-500 transition hover:bg-pink-50 hover:text-black"
              >
                <X size={20} />
              </button>
            </div>

            {/* Form */}

            <form onSubmit={handleSubmit} className="space-y-5 p-5 sm:p-6">
              {formError && (
                <div
                  role="alert"
                  className="flex items-start gap-3 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600"
                >
                  <AlertCircle size={18} className="mt-0.5 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              {/* Title */}

              <div>
                <label
                  htmlFor="promo-title"
                  className="mb-2 block text-sm font-medium"
                >
                  Title <span className="text-red-400">*</span>
                </label>

                <input
                  id="promo-title"
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  placeholder="Birthday Special"
                  maxLength={80}
                  required
                  className={inputClass}
                />
              </div>

              {/* Description */}

              <div>
                <label
                  htmlFor="promo-description"
                  className="mb-2 block text-sm font-medium"
                >
                  Description
                </label>

                <textarea
                  id="promo-description"
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Get special discount on selected gifts..."
                  rows={3}
                  maxLength={300}
                  className={`${inputClass} resize-none`}
                />

                <p className="mt-1 text-right text-xs text-gray-400">
                  {form.description?.length ?? 0}/300
                </p>
              </div>

              {/* Discount */}

              <div>
                <label
                  htmlFor="promo-discount"
                  className="mb-2 block text-sm font-medium"
                >
                  Discount
                </label>

                <input
                  id="promo-discount"
                  name="discount"
                  value={form.discount}
                  onChange={handleChange}
                  placeholder="15% OFF"
                  maxLength={30}
                  className={inputClass}
                />
              </div>

              {/* Product */}

              <div>
                <label
                  htmlFor="promo-product"
                  className="mb-2 block text-sm font-medium"
                >
                  Promotion Product
                </label>

                <select
                  id="promo-product"
                  name="productId"
                  value={form.productId ?? ""}
                  onChange={(e) => {
                    const value = e.target.value;

                    setForm((prev) => ({
                      ...prev,
                      productId: value ? Number(value) : null,
                    }));
                  }}
                  disabled={loadingProducts}
                  className={inputClass}
                >
                  <option value="">
                    {loadingProducts
                      ? "Loading products..."
                      : "Select a product"}
                  </option>

                  {products.map((product) => (
                    <option key={product.id} value={product.id}>
                      {product.name} — {formatPrice(product.price)}
                    </option>
                  ))}
                </select>

                {selectedProduct && (
                  <div className="mt-3 flex items-center gap-3 rounded-xl border border-black/10 bg-pink-50/50 p-3">
                    {selectedProduct.image ? (
                      <img
                        src={selectedProduct.image}
                        alt={selectedProduct.name}
                        className="h-14 w-14 rounded-lg object-cover"
                      />
                    ) : (
                      <div className="flex h-14 w-14 items-center justify-center rounded-lg bg-white">
                        <Tag size={18} className="text-pink-300" />
                      </div>
                    )}

                    <div>
                      <p className="text-sm font-medium">
                        {selectedProduct.name}
                      </p>

                      <p className="mt-1 text-xs text-gray-500">
                        Price: {formatPrice(selectedProduct.price)}
                      </p>

                      <p className="text-xs text-gray-400">
                        Stock: {selectedProduct.stock}
                      </p>
                    </div>
                  </div>
                )}

                <p className="mt-2 text-xs text-gray-400">
                  Select the product customers can add to their cart from this
                  promotion.
                </p>
              </div>

              {/* Image Upload */}

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Promotion Image
                </label>

                {form.image ? (
                  <div className="relative overflow-hidden rounded-2xl border border-black/10 bg-pink-50">
                    <img
                      src={form.image}
                      alt="Promotion preview"
                      className="aspect-video w-full object-cover"
                    />

                    <button
                      type="button"
                      onClick={handleRemoveImage}
                      disabled={uploadingImage}
                      className="absolute right-3 top-3 flex items-center gap-1.5 rounded-full bg-black/70 px-3 py-1.5 text-xs text-white backdrop-blur transition hover:bg-red-500 disabled:opacity-50"
                    >
                      <X size={14} />
                      Remove
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploadingImage}
                    className="flex w-full flex-col items-center justify-center rounded-2xl border border-dashed border-black/15 bg-white px-6 py-10 text-center transition hover:border-pink-300 hover:bg-pink-50/50 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {uploadingImage ? (
                      <>
                        <Loader2
                          size={30}
                          className="mb-3 animate-spin text-pink-400"
                        />

                        <p className="text-sm font-medium">
                          Uploading image...
                        </p>

                        <p className="mt-1 text-xs text-gray-400">
                          Please wait
                        </p>
                      </>
                    ) : (
                      <>
                        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-pink-50 text-pink-400">
                          <Upload size={21} />
                        </div>

                        <p className="text-sm font-medium">Upload an image</p>

                        <p className="mt-1 text-xs text-gray-400">
                          PNG, JPG or WEBP · Max 5MB
                        </p>
                      </>
                    )}
                  </button>
                )}

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/jpg,image/webp"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </div>

              {/* Dates */}

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="promo-start"
                    className="mb-2 block text-sm font-medium"
                  >
                    Start Date <span className="text-red-400">*</span>
                  </label>

                  <input
                    id="promo-start"
                    type="date"
                    name="startDate"
                    value={form.startDate}
                    onChange={handleChange}
                    required
                    className={inputClass}
                  />
                </div>

                <div>
                  <label
                    htmlFor="promo-end"
                    className="mb-2 block text-sm font-medium"
                  >
                    End Date <span className="text-red-400">*</span>
                  </label>

                  <input
                    id="promo-end"
                    type="date"
                    name="endDate"
                    value={form.endDate}
                    min={form.startDate || undefined}
                    onChange={handleChange}
                    required
                    className={inputClass}
                  />
                </div>
              </div>

              {/* Active */}

              <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-black/10 bg-white p-4">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      isActive: e.target.checked,
                    }))
                  }
                  className="h-4 w-4 accent-pink-400"
                />

                <div>
                  <p className="text-sm font-medium">Active Promotion</p>

                  <p className="mt-0.5 text-xs text-gray-400">
                    Show this promotion on the Chiro website.
                  </p>
                </div>
              </label>

              {/* Buttons */}

              <div className="flex flex-col-reverse gap-3 border-t border-black/10 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeForm}
                  disabled={saving || uploadingImage}
                  className="rounded-xl border border-black/10 px-5 py-3 text-sm transition hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving || uploadingImage}
                  className="flex items-center justify-center gap-2 rounded-xl bg-black px-5 py-3 text-sm font-medium text-white transition hover:bg-pink-500 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving && <Loader2 size={16} className="animate-spin" />}

                  {editingId !== null ? "Save Changes" : "Create Promotion"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Promotions;