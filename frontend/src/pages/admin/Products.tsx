import { useEffect, useState } from "react";

import {
  Edit,
  Eye,
  ImagePlus,
  Loader2,
  Package,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from "lucide-react";

import {
  getAdminProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  uploadProductImage,
  type Product,
  type ProductFormData,
} from "../../api/product.api";

import { getCategories } from "../../api/category.api";
import type { PaginationMetadata } from "../../api/pagination";
import { PaginationControls } from "../../components/PaginationControls";
import { useToast } from "../../context/ToastContext";
import { getApiErrorMessage } from "../../utils/apiError";

const PRODUCTS_PAGE_SIZE = 20;
interface Category {
  id: number;
  name: string;
  description?: string | null;
}

interface ProductFormState {
  name: string;
  description: string;
  price: string;
  stock: string;
  image: string;
  categoryId: string;
}

const emptyForm: ProductFormState = {
  name: "",
  description: "",
  price: "",
  stock: "0",
  image: "",
  categoryId: "",
};

const Products = () => {
  const { showToast } = useToast();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [page, setPage] = useState(1);
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [reloadVersion, setReloadVersion] = useState(0);
  const [pagination, setPagination] =
    useState<PaginationMetadata>({
      page: 1,
      pageSize: PRODUCTS_PAGE_SIZE,
      totalRecords: 0,
      totalPages: 0,
    });
  const [summary, setSummary] = useState({
    totalProducts: 0,
    inStockProducts: 0,
    outOfStockProducts: 0,
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [search, setSearch] = useState("");

  const [selectedProduct, setSelectedProduct] =
    useState<Product | null>(null);

  const [showForm, setShowForm] = useState(false);

  const [form, setForm] =
    useState<ProductFormState>(emptyForm);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 250);

    return () => window.clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    let isMounted = true;

    getCategories()
      .then((data) => {
        if (isMounted) {
          setCategories(Array.isArray(data) ? data : []);
        }
      })
      .catch((error) => {
        if (isMounted) {
          console.error("Failed to load categories:", error);
          showToast("Failed to load categories. Please try again.", "error");
        }
      });

    return () => {
      isMounted = false;
    };
  }, [showToast]);

  useEffect(() => {
    let isMounted = true;
    const controller = new AbortController();

    getAdminProducts(
      {
        page,
        pageSize: PRODUCTS_PAGE_SIZE,
        search: debouncedSearch,
      },
      controller.signal,
    )
      .then((result) => {
        if (!isMounted || controller.signal.aborted) return;

        setProducts(result.data);
        setPagination(result.pagination);
        setSummary(result.summary);
        if (result.pagination.page !== page) {
          setPage(result.pagination.page);
        }
      })
      .catch((error) => {
        if (!isMounted || controller.signal.aborted) return;

        console.error("Failed to load products:", error);
        showToast("Failed to load products. Please try again.", "error");
      })
      .finally(() => {
        if (isMounted && !controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
      controller.abort();
    };
  }, [debouncedSearch, page, reloadVersion, showToast]);

  const formatPrice = (
    price: number | string
  ) => {
    return Number(price).toFixed(2);
  };

  const openAddForm = () => {
    setSelectedProduct(null);
    setForm(emptyForm);
    setShowForm(true);
  };

  const openEditForm = (
    product: Product
  ) => {
    setSelectedProduct(product);

    setForm({
      name: product.name || "",
      description: product.description || "",
      price: String(product.price),
      stock: String(product.stock),
      image: product.image || "",
      categoryId: String(product.categoryId),
    });

    setShowForm(true);
  };

  const closeForm = () => {
    if (saving || uploading) {
      return;
    }

    setShowForm(false);
    setSelectedProduct(null);
    setForm(emptyForm);
  };

  const handleSearchChange = (value: string) => {
    setLoading(true);
    setSearch(value);
  };

  const handlePageChange = (nextPage: number) => {
    setLoading(true);
    setPage(nextPage);
  };

  const handleInputChange = (
    field: keyof ProductFormState,
    value: string
  ) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleImageUpload = async (
    file: File
  ) => {
    try {
      setUploading(true);

      const result =
        await uploadProductImage(file);

      if (!result?.imageUrl) {
        throw new Error(
          "Image URL was not returned."
        );
      }

      setForm((prev) => ({
        ...prev,
        image: result.imageUrl,
      }));
    } catch (error) {
      console.error(
        "Failed to upload product image:",
        error
      );

      showToast("Failed to upload image. Please try again.", "error");
    } finally {
      setUploading(false);
    }
  };

  // ==========================================
  // ✅ FIXED: handleSubmit with finally block
  // ==========================================
  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!form.name.trim()) {
      showToast("Please enter product name.", "error");
      return;
    }
    if (!form.price.trim()) {
      showToast("Please enter product price.", "error");
      return;
    }

    if (!form.categoryId) {
      showToast("Please select a category.", "error");
      return;
    }

    const price = Number(form.price);
    const stock = Number(form.stock);
    const categoryId = Number(
      form.categoryId
    );

    if (!Number.isFinite(price) || price < 0) {
      showToast("Price must be a valid non-negative number.", "error");
      return;
    }

    if (
      !Number.isInteger(stock) ||
      stock < 0
    ) {
      showToast(
        "Stock must be a valid non-negative integer.",
        "error"
      );
      return;
    }

    if (
      !Number.isInteger(categoryId) ||
      categoryId <= 0
    ) {
      showToast("Please select a valid category.", "error");
      return;
    }

    const data: ProductFormData = {
      name: form.name.trim(),
      description: form.description.trim(),
      price,
      stock,
      image: form.image,
      categoryId,
    };

    try {
      setSaving(true);

      if (selectedProduct) {
        await updateProduct(selectedProduct.id, data);
        showToast("Product updated successfully.");
      } else {
        await createProduct(data);
        setPage(1);
        showToast("Product created successfully.");
      }

      // ✅ លុប setLoading(true) ចេញ — reloadVersion គ្រប់គ្រាន់ហើយ
      setReloadVersion((version) => version + 1);
      closeForm();
    } catch (error: unknown) {
      console.error("Failed to save product:", error);
      showToast(
        getApiErrorMessage(
          error,
          "Failed to save product. Please try again."
        ),
        "error"
      );
    } finally {
      // ✅ បន្ថែម block នេះ — reset saving state ជានិច្ច
      setSaving(false);
    }
  };

  const handleDelete = async (
    product: Product
  ) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete "' +
        product.name +
        '"?'
    );

    if (!confirmed) {
      return;
    }

    try {
      await deleteProduct(product.id);

      setLoading(true);
      setReloadVersion((version) => version + 1);

      showToast("Product deleted successfully.");
    } catch (error: unknown) {
      console.error("Failed to delete product:", error);
      showToast(
        getApiErrorMessage(
          error,
          "This product cannot be deleted because it is already used in orders, cart items, or promotions."
        ),
        "error"
      );
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-espresso text-cream">
            <Package size={20} />
          </div>

          <div>
            <h1 className="text-2xl font-semibold">
              Products
            </h1>

            <p className="mt-1 text-sm text-muted">
              Manage your store products
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={openAddForm}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-espresso px-5 py-3 text-sm font-medium text-cream hover:bg-winter hover:text-espresso"
        >
          <Plus size={18} />
          Add Product
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-line bg-white/60 p-5 shadow-sm">
          <p className="text-sm text-muted">
            Total Products
          </p>

          <p className="mt-2 text-2xl font-semibold">
            {summary.totalProducts}
          </p>
        </div>

        <div className="rounded-2xl border border-line bg-white/60 p-5 shadow-sm">
          <p className="text-sm text-muted">
            In Stock
          </p>

          <p className="mt-2 text-2xl font-semibold">
            {summary.inStockProducts}
          </p>
        </div>

        <div className="rounded-2xl border border-line bg-white/60 p-5 shadow-sm">
          <p className="text-sm text-muted">
            Out of Stock
          </p>

          <p className="mt-2 text-2xl font-semibold">
            {summary.outOfStockProducts}
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-line bg-white/60 p-4 shadow-sm">
        <div className="relative">
          <Search
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-muted"
          />

          <input
            type="text"
            value={search}
            onChange={(event) =>
              handleSearchChange(event.target.value)
            }
            placeholder="Search products or categories..."
            className="w-full rounded-xl border border-line bg-cream py-3 pl-11 pr-4 text-sm outline-none focus:border-line"
          />
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-line bg-white/60 shadow-sm">
        {loading ? (
          <div className="flex min-h-75 items-center justify-center">
            <div className="flex items-center gap-3 text-sm text-muted">
              <Loader2 size={20} className="animate-spin" />
              Loading products...
            </div>
          </div>
        ) : products.length === 0 ? (
          <div className="flex min-h-75 flex-col items-center justify-center">
            <Package size={32} className="text-muted" />
            <h3 className="mt-4 font-semibold">No products found</h3>
            <p className="mt-1 text-sm text-muted">
              Try another search or add a product.
            </p>
          </div>
        ) : (
          <>
            {/* ✅ DESKTOP: Table (≥ md) */}
            <div className="hidden md:block">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-line bg-cream-deep text-left">
                      <th className="px-6 py-4 text-xs font-semibold uppercase text-espresso/40">Product</th>
                      <th className="px-6 py-4 text-xs font-semibold uppercase text-espresso/40">Category</th>
                      <th className="px-6 py-4 text-xs font-semibold uppercase text-espresso/40">Price</th>
                      <th className="px-6 py-4 text-xs font-semibold uppercase text-espresso/40">Stock</th>
                      <th className="px-6 py-4 text-right text-xs font-semibold uppercase text-espresso/40">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map((product) => (
                      <tr key={product.id} className="border-b border-line last:border-0">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-4">
                            <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-cream-deep">
                              {product.image ? (
                                <img src={product.image} alt={product.name} className="h-full w-full object-cover" />
                              ) : (
                                <div className="flex h-full w-full items-center justify-center">
                                  <ImagePlus size={20} className="text-muted" />
                                </div>
                              )}
                            </div>
                            <div>
                              <p className="text-sm font-semibold">{product.name}</p>
                              <p className="mt-1 max-w-70 truncate text-xs text-muted">
                                {product.description || "No description"}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="rounded-full bg-cream-deep px-3 py-1.5 text-xs font-medium text-muted">
                            {product.category?.name || "No category"}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm font-semibold">${formatPrice(product.price)}</td>
                        <td className="px-6 py-4">
                          {product.stock > 0 ? (
                            <span className="rounded-full bg-green-50 px-3 py-1.5 text-xs font-medium text-green-700">
                              {product.stock} in stock
                            </span>
                          ) : (
                            <span className="rounded-full bg-red-50 px-3 py-1.5 text-xs font-medium text-red-600">
                              Out of stock
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setSelectedProduct(product)}
                              className="flex h-9 w-9 items-center justify-center rounded-lg border border-line text-muted hover:bg-cream-deep"
                            >
                              <Eye size={16} />
                            </button>
                            <button
                              type="button"
                              onClick={() => openEditForm(product)}
                              className="flex h-9 w-9 items-center justify-center rounded-lg border border-line text-muted hover:bg-cream-deep"
                            >
                              <Edit size={16} />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(product)}
                              className="flex h-9 w-9 items-center justify-center rounded-lg border border-red-100 text-red-500 hover:bg-red-50"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* ✅ MOBILE: Horizontal swipe carousel (< md) */}
            <div className="hide-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-4 md:hidden">
              {products.map((product) => (
                <div
                  key={product.id}
                  className="w-[78%] max-w-75 shrink-0 snap-center overflow-hidden rounded-2xl border border-line bg-white shadow-sm"
                >
                  {/* Image */}
                  <div className="relative aspect-square w-full overflow-hidden bg-cream-deep">
                    {product.image ? (
                      <img src={product.image} alt={product.name} className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center">
                        <ImagePlus size={32} className="text-muted" />
                      </div>
                    )}

                    {/* Stock badge */}
                    <div className="absolute left-3 top-3">
                      {product.stock > 0 ? (
                        <span className="rounded-full bg-green-500 px-2.5 py-1 text-[10px] font-semibold text-white shadow">
                          {product.stock} in stock
                        </span>
                      ) : (
                        <span className="rounded-full bg-red-500 px-2.5 py-1 text-[10px] font-semibold text-white shadow">
                          Out of stock
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Info */}
                  <div className="p-4">
                    <p className="text-[10px] uppercase tracking-[0.15em] text-muted">
                      {product.category?.name || "No category"}
                    </p>
                    <h3 className="mt-1.5 truncate text-sm font-semibold text-espresso">
                      {product.name}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-xs text-muted">
                      {product.description || "No description"}
                    </p>
                    <p className="mt-3 text-lg font-bold text-espresso">
                      ${formatPrice(product.price)}
                    </p>

                    {/* Actions */}
                    <div className="mt-3 flex gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedProduct(product)}
                        className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-line bg-cream-deep py-2 text-xs font-medium text-espresso hover:bg-cream"
                      >
                        <Eye size={14} />
                        View
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditForm(product)}
                        className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-espresso py-2 text-xs font-medium text-cream hover:bg-espresso/80"
                      >
                        <Edit size={14} />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(product)}
                        className="flex h-9 w-9 items-center justify-center rounded-lg border border-red-100 text-red-500 hover:bg-red-50"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      <div className="rounded-2xl border border-line bg-white/60 shadow-sm">
        <PaginationControls
          pagination={pagination}
          onPageChange={handlePageChange}
        />
      </div>

      {selectedProduct && !showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-espresso/40 p-4">
          <div className="w-full max-w-lg rounded-3xl bg-cream p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">
                Product Details
              </h2>

              <button
                type="button"
                onClick={() =>
                  setSelectedProduct(null)
                }
                className="flex h-9 w-9 items-center justify-center rounded-full bg-espresso text-cream"
              >
                <X size={18} />
              </button>
            </div>

            {selectedProduct.image ? (
              <img
                src={selectedProduct.image}
                alt={selectedProduct.name}
                className="mt-5 h-64 w-full rounded-2xl object-cover"
              />
            ) : (
              <div className="mt-5 flex h-64 items-center justify-center rounded-2xl bg-cream-deep">
                <ImagePlus
                  size={40}
                  className="text-muted"
                />
              </div>
            )}

            <h3 className="mt-5 text-xl font-semibold">
              {selectedProduct.name}
            </h3>

            <p className="mt-2 text-sm text-muted">
              {selectedProduct.description ||
                "No description"}
            </p>

            <div className="mt-5 grid grid-cols-2 gap-4">
              <div className="rounded-2xl bg-espresso text-cream p-4">
                <p className="text-xs text-cream/80">
                  Price
                </p>

                <p className="mt-1 font-semibold">
                  $
                  {formatPrice(
                    selectedProduct.price
                  )}
                </p>
              </div>

              <div className="rounded-2xl bg-espresso text-cream p-4">
                <p className="text-xs text-cream/80">
                  Stock
                </p>

                <p className="mt-1 font-semibold">
                  {selectedProduct.stock}
                </p>
              </div>
            </div>

            <div className="mt-4 rounded-2xl bg-espresso text-cream p-4">
              <p className="text-xs text-cream/80">
                Category
              </p>

              <p className="mt-1 text-sm font-medium">
                {selectedProduct.category?.name ||
                  "No category"}
              </p>
            </div>
          </div>
        </div>
      )}

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-espresso/40 p-4">
          <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-cream shadow-2xl">
            <div className="flex items-center justify-between border-b border-line px-6 py-5">
              <div>
                <h2 className="text-lg font-semibold">
                  {selectedProduct
                    ? "Edit Product"
                    : "Add Product"}
                </h2>

                <p className="mt-1 text-sm text-muted">
                  {selectedProduct
                    ? "Update product information"
                    : "Create a new product"}
                </p>
              </div>

              <button
                type="button"
                onClick={closeForm}
                disabled={
                  saving || uploading
                }
                className="flex h-9 w-9 items-center justify-center rounded-full bg-espresso text-cream disabled:opacity-50"
              >
                <X size={18} />
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              className="space-y-5 p-6"
            >
              <div>
                <label className="mb-2 block text-sm font-medium">
                  Product Image
                </label>

                <div className="overflow-hidden rounded-2xl border border-dashed border-line bg-cream">
                  {form.image ? (
                    <div className="relative">
                      <img
                        src={form.image}
                        alt="Preview"
                        className="h-56 w-full object-cover"
                      />

                      <button
                        type="button"
                        onClick={() =>
                          handleInputChange(
                            "image",
                            ""
                          )
                        }
                        className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-espresso/70 text-cream"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  ) : (
                    <label className="flex h-56 cursor-pointer flex-col items-center justify-center">
                      {uploading ? (
                        <>
                          <Loader2
                            size={28}
                            className="animate-spin text-muted"
                          />

                          <p className="mt-3 text-sm text-muted">
                            Uploading image...
                          </p>
                        </>
                      ) : (
                        <>
                          <ImagePlus
                            size={30}
                            className="text-muted"
                          />

                          <p className="mt-3 text-sm font-medium">
                            Click to upload image
                          </p>

                          <p className="mt-1 text-xs text-muted">
                            PNG, JPG or WEBP • Max
                            5MB
                          </p>
                        </>
                      )}

                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        className="hidden"
                        disabled={uploading}
                        onChange={(event) => {
                          const file =
                            event.target
                              .files?.[0];

                          if (file) {
                            handleImageUpload(
                              file
                            );
                          }

                          event.target.value =
                            "";
                        }}
                      />
                    </label>
                  )}
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Product Name
                </label>

                <input
                  type="text"
                  value={form.name}
                  onChange={(event) =>
                    handleInputChange(
                      "name",
                      event.target.value
                    )
                  }
                  placeholder="Enter product name"
                  className="w-full rounded-xl border bg-cream-deep border-line px-4 py-3 text-sm outline-none focus:border-line"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Description
                </label>

                <textarea
                  value={form.description}
                  onChange={(event) =>
                    handleInputChange(
                      "description",
                      event.target.value
                    )
                  }
                  placeholder="Enter product description"
                  rows={4}
                  className="w-full resize-none rounded-xl border bg-cream-deep border-line px-4 py-3 text-sm outline-none focus:border-line"
                />
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Price ($)
                  </label>

                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.price}
                    onChange={(event) =>
                      handleInputChange(
                        "price",
                        event.target.value
                      )
                    }
                    placeholder="15.99"
                    className="w-full rounded-xl border bg-cream-deep border-line px-4 py-3 text-sm outline-none focus:border-line"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Stock
                  </label>

                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={form.stock}
                    onChange={(event) =>
                      handleInputChange(
                        "stock",
                        event.target.value
                      )
                    }
                    placeholder="20"
                    className="w-full rounded-xl border bg-cream-deep border-line px-4 py-3 text-sm outline-none focus:border-line"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Category
                </label>

                <select
                  value={form.categoryId}
                  onChange={(event) =>
                    handleInputChange(
                      "categoryId",
                      event.target.value
                    )
                  }
                  className="w-full rounded-xl border border-line bg-cream-deep px-4 py-3 text-sm outline-none focus:border-line"
                >
                  <option value="">
                    Select category
                  </option>

                  {categories.map(
                    (category) => (
                      <option
                        key={category.id}
                        value={category.id}
                      >
                        {category.name}
                      </option>
                    )
                  )}
                </select>
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-line pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeForm}
                  disabled={
                    saving || uploading
                  }
                  className="rounded-xl border border-line px-5 py-3 text-sm font-medium hover:bg-cream-deep"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={
                    saving || uploading
                  }
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-espresso px-6 py-3 text-sm font-medium text-cream hover:bg-espresso/80 hover:text-cream disabled:opacity-60"
                >
                  {saving ? (
                    <>
                      <Loader2
                        size={17}
                        className="animate-spin"
                      />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Upload size={17} />
                      {selectedProduct
                        ? "Update Product"
                        : "Create Product"}
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Products;