import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  FolderOpen,
  Package,
  Loader2,
} from "lucide-react";

import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  type Category,
} from "../../api/category.api";

interface CategoryFormState {
  name: string;
  description: string;
}

const emptyForm: CategoryFormState = {
  name: "",
  description: "",
};

function Categories() {
  const [categories, setCategories] =
    useState<Category[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [saving, setSaving] =
    useState(false);

  const [deletingId, setDeletingId] =
    useState<number | null>(null);

  const [search, setSearch] =
    useState("");

  const [showForm, setShowForm] =
    useState(false);

  const [editingCategory, setEditingCategory] =
    useState<Category | null>(null);

  const [form, setForm] =
    useState<CategoryFormState>(emptyForm);

  // ==========================================
  // LOAD CATEGORIES
  // ==========================================

  const loadCategories = async (
    showLoading = false
  ) => {
    try {
      if (showLoading) {
        setLoading(true);
      }

      const data = await getCategories();

      setCategories(data);
    } catch (error) {
      console.error(
        "Failed to load categories:",
        error
      );

      if (showLoading) {
        alert(
          "Failed to load categories."
        );
      }
    } finally {
      if (showLoading) {
        setLoading(false);
      }
    }
  };

  // ==========================================
  // INITIAL LOAD + AUTO REFRESH
  // ==========================================

  useEffect(() => {
    let isMounted = true;

    const refreshCategories = async () => {
      try {
        const data = await getCategories();

        if (isMounted) {
          setCategories(data);
        }
      } catch (error) {
        console.error(
          "Failed to refresh categories:",
          error
        );
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    // Load immediately
    refreshCategories();

    // Refresh every 5 seconds
    const interval = window.setInterval(() => {
      refreshCategories();
    }, 5000);

    return () => {
      isMounted = false;
      window.clearInterval(interval);
    };
  }, []);

  // ==========================================
  // FILTER
  // ==========================================

  const filteredCategories = useMemo(() => {
    const keyword = search
      .trim()
      .toLowerCase();

    if (!keyword) {
      return categories;
    }

    return categories.filter((category) =>
      category.name
        .toLowerCase()
        .includes(keyword)
    );
  }, [categories, search]);

  // ==========================================
  // TOTAL PRODUCTS
  // ==========================================

  const totalProducts = useMemo(() => {
    return categories.reduce(
      (total, category) =>
        total +
        (category._count?.products || 0),
      0
    );
  }, [categories]);

  // ==========================================
  // OPEN ADD FORM
  // ==========================================

  const openAddForm = () => {
    setEditingCategory(null);
    setForm(emptyForm);
    setShowForm(true);
  };

  // ==========================================
  // OPEN EDIT FORM
  // ==========================================

  const openEditForm = (
    category: Category
  ) => {
    setEditingCategory(category);

    setForm({
      name: category.name,
      description:
        category.description || "",
    });

    setShowForm(true);
  };

  // ==========================================
  // CLOSE FORM
  // ==========================================

  const closeForm = () => {
    if (saving) {
      return;
    }

    setShowForm(false);
    setEditingCategory(null);
    setForm(emptyForm);
  };

  // ==========================================
  // HANDLE INPUT
  // ==========================================

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement
    >
  ) => {
    const {
      name,
      value,
    } = e.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  // ==========================================
  // SAVE CATEGORY
  // ==========================================

  const handleSubmit = async (
    e: React.FormEvent
  ) => {
    e.preventDefault();

    const categoryName =
      form.name.trim();

    const categoryDescription =
      form.description.trim();

    if (!categoryName) {
      alert(
        "Category name is required."
      );

      return;
    }

    try {
      setSaving(true);

      if (editingCategory) {
        await updateCategory(
          editingCategory.id,
          {
            name: categoryName,
            description:
              categoryDescription,
          }
        );

        alert(
          "Category updated successfully."
        );
      } else {
        await createCategory({
          name: categoryName,
          description:
            categoryDescription,
        });

        alert(
          "Category created successfully."
        );
      }

      setShowForm(false);
      setEditingCategory(null);
      setForm(emptyForm);

      // Refresh after create/update
      await loadCategories(false);
    } catch (error: any) {
      console.error(
        "Save category error:",
        error
      );

      alert(
        error?.response?.data?.message ||
          "Failed to save category."
      );
    } finally {
      setSaving(false);
    }
  };

  // ==========================================
  // DELETE CATEGORY
  // ==========================================

  const handleDelete = async (
    category: Category
  ) => {
    const productCount =
      category._count?.products || 0;

    if (productCount > 0) {
      alert(
        `This category contains ${productCount} product${
          productCount > 1
            ? "s"
            : ""
        }. Please remove or move the products first.`
      );

      return;
    }

    const confirmed =
      window.confirm(
        `Are you sure you want to delete "${category.name}"?`
      );

    if (!confirmed) {
      return;
    }

    try {
      setDeletingId(category.id);

      await deleteCategory(
        category.id
      );

      setCategories((current) =>
        current.filter(
          (item) =>
            item.id !== category.id
        )
      );

      alert(
        "Category deleted successfully."
      );
    } catch (error: any) {
      console.error(
        "Delete category error:",
        error
      );

      alert(
        error?.response?.data?.message ||
          "Failed to delete category."
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">

      {/* ==========================================
          HEADER
      ========================================== */}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

        <div>
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-black/40">
            Product Management
          </p>

          <h1 className="mt-1 font-serif text-3xl tracking-[-0.03em] sm:text-4xl">
            Categories
          </h1>

          <p className="mt-2 text-sm text-black/45">
            Manage your product categories.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddForm}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-black px-4 py-3 text-sm font-medium text-white transition hover:bg-black/80"
        >
          <Plus size={17} />

          Add Category
        </button>

      </div>

      {/* ==========================================
          SEARCH
      ========================================== */}

      <div className="rounded-2xl border border-black/8 bg-white p-4">

        <div className="relative">

          <Search
            size={17}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-black/35"
          />

          <input
            type="text"
            value={search}
            onChange={(e) =>
              setSearch(
                e.target.value
              )
            }
            placeholder="Search categories..."
            className="w-full rounded-xl border border-black/10 bg-[#fffdfb] py-3 pl-10 pr-4 text-sm outline-none transition placeholder:text-black/30 focus:border-black/30"
          />

        </div>

      </div>

      {/* ==========================================
          STATS
      ========================================== */}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">

        {/* Total */}

        <div className="rounded-2xl border border-black/8 bg-white p-4">

          <div className="flex items-center justify-between">

            <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-black/40">
              Total
            </p>

            <FolderOpen
              size={17}
              className="text-black/35"
            />

          </div>

          <p className="mt-3 font-serif text-2xl">
            {categories.length}
          </p>

        </div>

        {/* Products */}

        <div className="rounded-2xl border border-black/8 bg-white p-4">

          <div className="flex items-center justify-between">

            <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-black/40">
              Products
            </p>

            <Package
              size={17}
              className="text-black/35"
            />

          </div>

          <p className="mt-3 font-serif text-2xl">
            {totalProducts}
          </p>

        </div>

        {/* Showing */}

        <div className="col-span-2 rounded-2xl border border-black/8 bg-white p-4 sm:col-span-1">

          <div className="flex items-center justify-between">

            <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-black/40">
              Showing
            </p>

            <FolderOpen
              size={17}
              className="text-black/35"
            />

          </div>

          <p className="mt-3 font-serif text-2xl">
            {filteredCategories.length}
          </p>

        </div>

      </div>

      {/* ==========================================
          CATEGORY LIST
      ========================================== */}

      <div className="overflow-hidden rounded-2xl border border-black/8 bg-white">

        {loading ? (

          <div className="flex items-center justify-center py-16">

            <Loader2
              size={24}
              className="animate-spin text-black/40"
            />

          </div>

        ) : filteredCategories.length ===
          0 ? (

          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">

            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-black/5">

              <FolderOpen
                size={24}
                className="text-black/30"
              />

            </div>

            <h3 className="mt-4 font-serif text-xl">
              No categories found
            </h3>

            <p className="mt-2 max-w-sm text-sm text-black/40">
              {search
                ? "Try a different search keyword."
                : "Create your first category to get started."}
            </p>

            {!search && (
              <button
                type="button"
                onClick={
                  openAddForm
                }
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-black px-4 py-2.5 text-sm font-medium text-white"
              >
                <Plus size={16} />

                Add Category
              </button>
            )}

          </div>

        ) : (

          <>

            {/* =====================================
                DESKTOP TABLE
            ===================================== */}

            <div className="hidden overflow-x-auto md:block">

              <table className="w-full">

                <thead>

                  <tr className="border-b border-black/8 bg-[#fffdfb]">

                    <th className="px-6 py-4 text-left text-[10px] font-semibold uppercase tracking-[0.16em] text-black/40">
                      Category
                    </th>

                    <th className="px-6 py-4 text-left text-[10px] font-semibold uppercase tracking-[0.16em] text-black/40">
                      Description
                    </th>

                    <th className="px-6 py-4 text-left text-[10px] font-semibold uppercase tracking-[0.16em] text-black/40">
                      Products
                    </th>

                    <th className="px-6 py-4 text-right text-[10px] font-semibold uppercase tracking-[0.16em] text-black/40">
                      Actions
                    </th>

                  </tr>

                </thead>

                <tbody>

                  {filteredCategories.map(
                    (category) => (

                      <tr
                        key={
                          category.id
                        }
                        className="border-b border-black/5 last:border-b-0"
                      >

                        {/* Category */}

                        <td className="px-6 py-5">

                          <div className="flex items-center gap-3">

                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-black/5">

                              <FolderOpen
                                size={17}
                                className="text-black/50"
                              />

                            </div>

                            <div>

                              <p className="font-medium">
                                {
                                  category.name
                                }
                              </p>

                              <p className="mt-0.5 text-[11px] text-black/35">
                                ID #
                                {
                                  category.id
                                }
                              </p>

                            </div>

                          </div>

                        </td>

                        {/* Description */}

                        <td className="max-w-md px-6 py-5">

                          <p className="line-clamp-2 text-sm text-black/50">
                            {category.description ||
                              "No description"}
                          </p>

                        </td>

                        {/* Products */}

                        <td className="px-6 py-5">

                          <span className="inline-flex items-center gap-1.5 rounded-full bg-black/5 px-3 py-1.5 text-xs">

                            <Package
                              size={13}
                            />

                            {category._count
                              ?.products ||
                              0}

                          </span>

                        </td>

                        {/* Actions */}

                        <td className="px-6 py-5">

                          <div className="flex justify-end gap-2">

                            <button
                              type="button"
                              onClick={() =>
                                openEditForm(
                                  category
                                )
                              }
                              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-black/10 transition hover:bg-black/5"
                              title="Edit"
                            >
                              <Pencil
                                size={15}
                              />
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                handleDelete(
                                  category
                                )
                              }
                              disabled={
                                deletingId ===
                                category.id
                              }
                              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-black/10 transition hover:bg-black hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                              title="Delete"
                            >

                              {deletingId ===
                              category.id ? (

                                <Loader2
                                  size={15}
                                  className="animate-spin"
                                />

                              ) : (

                                <Trash2
                                  size={15}
                                />

                              )}

                            </button>

                          </div>

                        </td>

                      </tr>

                    )
                  )}

                </tbody>

              </table>

            </div>

            {/* =====================================
                MOBILE CARDS
            ===================================== */}

            <div className="divide-y divide-black/5 md:hidden">

              {filteredCategories.map(
                (category) => (

                  <div
                    key={
                      category.id
                    }
                    className="p-4"
                  >

                    <div className="flex items-start justify-between gap-3">

                      <div className="flex min-w-0 items-center gap-3">

                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-black/5">

                          <FolderOpen
                            size={17}
                            className="text-black/50"
                          />

                        </div>

                        <div className="min-w-0">

                          <h3 className="truncate font-medium">
                            {
                              category.name
                            }
                          </h3>

                          <p className="mt-0.5 text-[10px] text-black/35">
                            ID #
                            {
                              category.id
                            }
                          </p>

                        </div>

                      </div>

                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-black/5 px-2.5 py-1 text-[10px]">

                        <Package
                          size={11}
                        />

                        {category._count
                          ?.products ||
                          0}

                      </span>

                    </div>

                    <p className="mt-3 text-xs leading-5 text-black/50">
                      {category.description ||
                        "No description"}
                    </p>

                    <div className="mt-4 flex gap-2">

                      <button
                        type="button"
                        onClick={() =>
                          openEditForm(
                            category
                          )
                        }
                        className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-black/10 py-2.5 text-xs font-medium transition hover:bg-black/5"
                      >
                        <Pencil
                          size={14}
                        />

                        Edit
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          handleDelete(
                            category
                          )
                        }
                        disabled={
                          deletingId ===
                          category.id
                        }
                        className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-black py-2.5 text-xs font-medium text-white transition hover:bg-black/80 disabled:opacity-40"
                      >

                        {deletingId ===
                        category.id ? (

                          <Loader2
                            size={14}
                            className="animate-spin"
                          />

                        ) : (

                          <Trash2
                            size={14}
                          />

                        )}

                        Delete

                      </button>

                    </div>

                  </div>

                )
              )}

            </div>

          </>

        )}

      </div>

      {/* ==========================================
          ADD / EDIT MODAL
      ========================================== */}

      {showForm && (

        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">

          <div className="w-full max-w-lg overflow-hidden rounded-3xl bg-white shadow-2xl">

            {/* Modal Header */}

            <div className="flex items-center justify-between border-b border-black/8 px-5 py-4 sm:px-6">

              <div>

                <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-black/35">
                  Category Management
                </p>

                <h2 className="mt-1 font-serif text-2xl">

                  {editingCategory
                    ? "Edit Category"
                    : "Add Category"}

                </h2>

              </div>

              <button
                type="button"
                onClick={closeForm}
                disabled={saving}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-black/10 transition hover:bg-black/5 disabled:opacity-40"
              >
                <X size={17} />
              </button>

            </div>

            {/* Form */}

            <form
              onSubmit={
                handleSubmit
              }
              className="space-y-5 p-5 sm:p-6"
            >

              {/* Name */}

              <div>

                <label className="mb-2 block text-xs font-medium">
                  Category Name
                </label>

                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={
                    handleChange
                  }
                  placeholder="e.g. Birthday Gifts"
                  className="w-full rounded-xl border border-black/10 bg-[#fffdfb] px-4 py-3 text-sm outline-none transition placeholder:text-black/25 focus:border-black/30"
                  disabled={saving}
                  autoFocus
                />

              </div>

              {/* Description */}

              <div>

                <label className="mb-2 block text-xs font-medium">
                  Description
                </label>

                <textarea
                  name="description"
                  value={
                    form.description
                  }
                  onChange={
                    handleChange
                  }
                  placeholder="Describe this category..."
                  rows={4}
                  className="w-full resize-none rounded-xl border border-black/10 bg-[#fffdfb] px-4 py-3 text-sm outline-none transition placeholder:text-black/25 focus:border-black/30"
                  disabled={saving}
                />

              </div>

              {/* Buttons */}

              <div className="flex gap-3 pt-2">

                <button
                  type="button"
                  onClick={closeForm}
                  disabled={saving}
                  className="flex-1 rounded-xl border border-black/10 px-4 py-3 text-sm font-medium transition hover:bg-black/5 disabled:opacity-40"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={
                    saving ||
                    !form.name.trim()
                  }
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-black px-4 py-3 text-sm font-medium text-white transition hover:bg-black/80 disabled:cursor-not-allowed disabled:opacity-40"
                >

                  {saving && (
                    <Loader2
                      size={16}
                      className="animate-spin"
                    />
                  )}

                  {editingCategory
                    ? "Update Category"
                    : "Create Category"}

                </button>

              </div>

            </form>

          </div>

        </div>

      )}

    </div>
  );
}

export default Categories;
