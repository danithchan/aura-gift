import { useEffect, useMemo, useState } from "react";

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
  getProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  uploadProductImage,
  type Product,
  type ProductFormData,
} from "../../api/product.api";

import { getCategories } from "../../api/category.api";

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
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [search, setSearch] = useState("");

  const [selectedProduct, setSelectedProduct] =
    useState<Product | null>(null);

  const [showForm, setShowForm] = useState(false);

  const [form, setForm] =
    useState<ProductFormState>(emptyForm);

  const loadData = async () => {
    try {
      setLoading(true);

      const productsData = await getProducts();
      const categoriesData = await getCategories();

      setProducts(
        Array.isArray(productsData)
          ? productsData
          : []
      );

      setCategories(
        Array.isArray(categoriesData)
          ? categoriesData
          : []
      );
    } catch (error) {
      console.error(
        "Failed to load products/categories:",
        error
      );

      alert(
        "Failed to load products. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const filteredProducts = useMemo(() => {
    const keyword = search
      .trim()
      .toLowerCase();

    if (!keyword) {
      return products;
    }

    return products.filter((product) => {
      const productName =
        product.name?.toLowerCase() || "";

      const categoryName =
        product.category?.name?.toLowerCase() || "";

      return (
        productName.includes(keyword) ||
        categoryName.includes(keyword)
      );
    });
  }, [products, search]);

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

      alert(
        "Failed to upload image. Please try again."
      );
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!form.name.trim()) {
      alert("Please enter product name.");
      return;
    }

    if (!form.price.trim()) {
      alert("Please enter product price.");
      return;
    }

    if (!form.categoryId) {
      alert("Please select a category.");
      return;
    }

    const price = Number(form.price);
    const stock = Number(form.stock);
    const categoryId = Number(
      form.categoryId
    );

    if (!Number.isFinite(price) || price < 0) {
      alert(
        "Price must be a valid non-negative number."
      );
      return;
    }

    if (
      !Number.isInteger(stock) ||
      stock < 0
    ) {
      alert(
        "Stock must be a valid non-negative integer."
      );
      return;
    }

    if (
      !Number.isInteger(categoryId) ||
      categoryId <= 0
    ) {
      alert("Please select a valid category.");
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
        const updated =
          await updateProduct(
            selectedProduct.id,
            data
          );

        const updatedProduct =
          updated?.product ?? updated;

        setProducts((prev) =>
          prev.map((product) =>
            product.id === selectedProduct.id
              ? updatedProduct
              : product
          )
        );

        alert(
          "Product updated successfully."
        );
      } else {
        const created =
          await createProduct(data);

        const createdProduct =
          created?.product ?? created;

        setProducts((prev) => [
          createdProduct,
          ...prev,
        ]);

        alert(
          "Product created successfully."
        );
      }

      closeForm();
    } catch (error) {
      console.error(
        "Failed to save product:",
        error
      );

      alert(
        "Failed to save product. Please try again."
      );
    } finally {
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

      setProducts((prev) =>
        prev.filter(
          (item) => item.id !== product.id
        )
      );

      alert(
        "Product deleted successfully."
      );
    } catch (error) {
      console.error(
        "Failed to delete product:",
        error
      );

      alert(
        "This product cannot be deleted because it is already used in orders, cart items, or promotions."
      );
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-black text-white">
            <Package size={20} />
          </div>

          <div>
            <h1 className="text-2xl font-semibold">
              Products
            </h1>

            <p className="mt-1 text-sm text-gray-500">
              Manage your store products
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={openAddForm}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-black px-5 py-3 text-sm font-medium text-white hover:bg-gray-800"
        >
          <Plus size={18} />
          Add Product
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">
            Total Products
          </p>

          <p className="mt-2 text-2xl font-semibold">
            {products.length}
          </p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">
            In Stock
          </p>

          <p className="mt-2 text-2xl font-semibold">
            {
              products.filter(
                (product) => product.stock > 0
              ).length
            }
          </p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">
            Out of Stock
          </p>

          <p className="mt-2 text-2xl font-semibold">
            {
              products.filter(
                (product) => product.stock === 0
              ).length
            }
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
        <div className="relative">
          <Search
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
          />

          <input
            type="text"
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
            placeholder="Search products or categories..."
            className="w-full rounded-xl border border-gray-200 bg-[#fffdfb] py-3 pl-11 pr-4 text-sm outline-none focus:border-gray-400"
          />
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        {loading ? (
          <div className="flex min-h-75 items-center justify-center">
            <div className="flex items-center gap-3 text-sm text-gray-500">
              <Loader2
                size={20}
                className="animate-spin"
              />
              Loading products...
            </div>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="flex min-h-75] flex-col items-center justify-center">
            <Package
              size={32}
              className="text-gray-300"
            />

            <h3 className="mt-4 font-semibold">
              No products found
            </h3>

            <p className="mt-1 text-sm text-gray-500">
              Try another search or add a product.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100 bg-[#fffdfb] text-left">
                  <th className="px-6 py-4 text-xs font-semibold uppercase text-gray-500">
                    Product
                  </th>

                  <th className="px-6 py-4 text-xs font-semibold uppercase text-gray-500">
                    Category
                  </th>

                  <th className="px-6 py-4 text-xs font-semibold uppercase text-gray-500">
                    Price
                  </th>

                  <th className="px-6 py-4 text-xs font-semibold uppercase text-gray-500">
                    Stock
                  </th>

                  <th className="px-6 py-4 text-right text-xs font-semibold uppercase text-gray-500">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody>
                {filteredProducts.map(
                  (product) => (
                    <tr
                      key={product.id}
                      className="border-b border-gray-50 last:border-0 hover:bg-[#fffdfb]"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-4">
                          <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-gray-50">
                            {product.image ? (
                              <img
                                src={
                                  product.image
                                }
                                alt={
                                  product.name
                                }
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center">
                                <ImagePlus
                                  size={20}
                                  className="text-gray-300"
                                />
                              </div>
                            )}
                          </div>

                          <div>
                            <p className="text-sm font-semibold">
                              {product.name}
                            </p>

                            <p className="mt-1 max-w-70 truncate text-xs text-gray-500">
                              {product.description ||
                                "No description"}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <span className="rounded-full bg-gray-50 px-3 py-1.5 text-xs font-medium text-gray-600">
                          {product.category
                            ?.name ||
                            "No category"}
                        </span>
                      </td>

                      <td className="px-6 py-4 text-sm font-semibold">
                        $
                        {formatPrice(
                          product.price
                        )}
                      </td>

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
                            onClick={() =>
                              setSelectedProduct(
                                product
                              )
                            }
                            className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50"
                          >
                            <Eye size={16} />
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              openEditForm(
                                product
                              )
                            }
                            className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50"
                          >
                            <Edit size={16} />
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              handleDelete(
                                product
                              )
                            }
                            className="flex h-9 w-9 items-center justify-center rounded-lg border border-red-100 text-red-500 hover:bg-red-50"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedProduct && !showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">
                Product Details
              </h2>

              <button
                type="button"
                onClick={() =>
                  setSelectedProduct(null)
                }
                className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-50"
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
              <div className="mt-5 flex h-64 items-center justify-center rounded-2xl bg-gray-50">
                <ImagePlus
                  size={40}
                  className="text-gray-300"
                />
              </div>
            )}

            <h3 className="mt-5 text-xl font-semibold">
              {selectedProduct.name}
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              {selectedProduct.description ||
                "No description"}
            </p>

            <div className="mt-5 grid grid-cols-2 gap-4">
              <div className="rounded-2xl bg-gray-50 p-4">
                <p className="text-xs text-gray-500">
                  Price
                </p>

                <p className="mt-1 font-semibold">
                  $
                  {formatPrice(
                    selectedProduct.price
                  )}
                </p>
              </div>

              <div className="rounded-2xl bg-gray-50 p-4">
                <p className="text-xs text-gray-500">
                  Stock
                </p>

                <p className="mt-1 font-semibold">
                  {selectedProduct.stock}
                </p>
              </div>
            </div>

            <div className="mt-4 rounded-2xl bg-gray-50 p-4">
              <p className="text-xs text-gray-500">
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-100 px-6 py-5">
              <div>
                <h2 className="text-lg font-semibold">
                  {selectedProduct
                    ? "Edit Product"
                    : "Add Product"}
                </h2>

                <p className="mt-1 text-sm text-gray-500">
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
                className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-50 disabled:opacity-50"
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

                <div className="overflow-hidden rounded-2xl border border-dashed border-gray-300 bg-[#fffdfb]">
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
                        className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-black/70 text-white"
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
                            className="animate-spin text-gray-400"
                          />

                          <p className="mt-3 text-sm text-gray-500">
                            Uploading image...
                          </p>
                        </>
                      ) : (
                        <>
                          <ImagePlus
                            size={30}
                            className="text-gray-400"
                          />

                          <p className="mt-3 text-sm font-medium">
                            Click to upload image
                          </p>

                          <p className="mt-1 text-xs text-gray-400">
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
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-gray-400"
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
                  className="w-full resize-none rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-gray-400"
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
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-gray-400"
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
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-gray-400"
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
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-gray-400"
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

              <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeForm}
                  disabled={
                    saving || uploading
                  }
                  className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-medium hover:bg-gray-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={
                    saving || uploading
                  }
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-black px-6 py-3 text-sm font-medium text-white hover:bg-gray-800 disabled:opacity-60"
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
