"use client";

import Image from "next/image";
import { useEffect, useState, type FormEvent } from "react";
import { formatPrice } from "@/lib/format";

type Category = { _id: string; name: string; slug: string };
type Product = {
  _id: string;
  name: string;
  description: string;
  price?: number;
  quantity?: number;
  images: string[];
  featured: boolean;
  visible: boolean;
  createdAt: string;
  category: { _id: string; name: string };
};
type ProductFilter = "all" | "visible" | "hidden";

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

async function fetchDashboardData() {
  const [productResponse, categoryResponse] = await Promise.all([
    fetch("/api/products?includeHidden=true"),
    fetch("/api/categories"),
  ]);
  if (!productResponse.ok || !categoryResponse.ok) {
    throw new Error("Dashboard data request failed");
  }
  const [productData, categoryData] = await Promise.all([
    productResponse.json(),
    categoryResponse.json(),
  ]);
  if (!Array.isArray(productData) || !Array.isArray(categoryData)) {
    throw new Error("Dashboard data was invalid");
  }
  return { products: productData, categories: categoryData };
}

export default function DashboardClient() {
  const [tab, setTab] = useState<"products" | "categories">("products");
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [modal, setModal] = useState(false);
  const [categoryModal, setCategoryModal] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [productSearch, setProductSearch] = useState("");
  const [productFilter, setProductFilter] = useState<ProductFilter>("all");
  const [error, setError] = useState("");
  const [categoryError, setCategoryError] = useState("");
  const [feedback, setFeedback] = useState("");
  const [uploading, setUploading] = useState(false);
  const [categorySaving, setCategorySaving] = useState(false);
  const [categoryName, setCategoryName] = useState("");
  const [form, setForm] = useState({
    name: "",
    description: "",
    price: "",
    quantity: "",
    category: "",
    featured: false,
    visible: true,
    images: [""],
  });

  async function load() {
    setIsLoading(true);
    setLoadError("");
    try {
      const data = await fetchDashboardData();
      setProducts(data.products);
      setCategories(data.categories);
    } catch {
      setLoadError("Could not load dashboard data. Check your connection and try again.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    fetchDashboardData()
      .then((data) => {
        if (!active) return;
        setProducts(data.products);
        setCategories(data.categories);
      })
      .catch(() => {
        if (active) setLoadError("Could not load dashboard data. Check your connection and try again.");
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const searchTerm = productSearch.trim().toLowerCase();
  const filteredProducts = products.filter((product) => {
    const matchesSearch = `${product.name} ${product.category?.name || ""}`
      .toLowerCase()
      .includes(searchTerm);
    const matchesVisibility =
      productFilter === "all" ||
      product.visible === (productFilter === "visible");
    return matchesSearch && matchesVisibility;
  });
  const visibleCount = products.filter((product) => product.visible).length;
  const hiddenCount = products.length - visibleCount;

  function openAdd() {
    setEditing(null);
    setForm({
      name: "",
      description: "",
      price: "",
      quantity: "",
      category: categories[0]?._id || "",
      featured: false,
      visible: true,
      images: [""],
    });
    setModal(true);
    setError("");
    setFeedback("");
  }

  function openEdit(product: Product) {
    setEditing(product);
    setForm({
      name: product.name,
      description: product.description,
      price: product.price === undefined ? "" : String(product.price),
      quantity: product.quantity === undefined ? "" : String(product.quantity),
      category: product.category?._id || "",
      featured: product.featured,
      visible: product.visible,
      images: product.images.length ? product.images : [""],
    });
    setModal(true);
    setError("");
    setFeedback("");
  }

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    setError("");
    setUploading(true);
    try {
      const data = new FormData();
      Array.from(files).forEach((file) => data.append("files", file));
      const response = await fetch("/api/admin/upload", { method: "POST", body: data });
      const result: { error?: string; urls?: unknown } | null =
        await response.json().catch(() => null);
      const urls: unknown = result?.urls;
      if (!response.ok || !result || !isStringArray(urls) || !urls.length) {
        setError(result?.error || `Image upload failed (HTTP ${response.status})`);
        return;
      }
      setForm((current) => ({
        ...current,
        images: [...current.images.filter(Boolean), ...urls],
      }));
    } catch {
      setError("Could not reach the image upload service. Check the server and Cloudinary configuration.");
    } finally {
      setUploading(false);
    }
  }

  async function saveProduct(event: FormEvent) {
    event.preventDefault();
    if (uploading) return;
    const price = form.price.trim() === "" ? NaN : Number(form.price);
    const quantity = form.quantity.trim() === "" ? NaN : Number(form.quantity);
    if (!Number.isFinite(price) || price < 0) {
      setError("Enter a valid price in INR.");
      return;
    }
    if (!Number.isSafeInteger(quantity) || quantity < 0) {
      setError("Enter a whole number of available units.");
      return;
    }

    const payload = { ...form, price, quantity, images: form.images.filter(Boolean) };
    try {
      const response = await fetch(
        editing ? `/api/products/${editing._id}` : "/api/products",
        {
          method: editing ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      if (!response.ok) {
        const result: { error?: string } | null = await response.json().catch(() => null);
        setError(result?.error || `Could not save product (HTTP ${response.status})`);
        return;
      }
      setModal(false);
      setFeedback(editing ? "Product updated." : "Product added.");
      await load();
    } catch {
      setError("Could not reach the server. Your product was not saved.");
    }
  }

  async function removeProduct(id: string) {
    if (!confirm("Delete this product permanently?")) return;
    try {
      const response = await fetch(`/api/products/${id}`, { method: "DELETE" });
      if (!response.ok) {
        setFeedback(`Could not delete product (HTTP ${response.status}).`);
        return;
      }
      setFeedback("Product deleted.");
      await load();
    } catch {
      setFeedback("Could not reach the server. The product was not deleted.");
    }
  }

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    location.href = "/admin/login";
  }

  function openAddCategory() {
    setEditingCategory(null);
    setCategoryName("");
    setCategoryError("");
    setCategoryModal(true);
    setFeedback("");
  }

  function openEditCategory(category: Category) {
    setEditingCategory(category);
    setCategoryName(category.name);
    setCategoryError("");
    setCategoryModal(true);
    setFeedback("");
  }

  async function saveCategory(event: FormEvent) {
    event.preventDefault();
    const name = categoryName.trim();
    if (!name) {
      setCategoryError("Enter a category name.");
      return;
    }

    setCategorySaving(true);
    try {
      const response = await fetch(
        editingCategory ? `/api/categories/${editingCategory._id}` : "/api/categories",
        {
          method: editingCategory ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name }),
        }
      );
      if (!response.ok) {
        const result: { error?: string } | null = await response.json().catch(() => null);
        setCategoryError(result?.error || `Could not save category (HTTP ${response.status})`);
        return;
      }
      setCategoryModal(false);
      setFeedback(editingCategory ? "Category updated." : "Category added.");
      await load();
    } catch {
      setCategoryError("Could not reach the server. Your category was not saved.");
    } finally {
      setCategorySaving(false);
    }
  }

  async function removeCategory(category: Category) {
    if (!confirm(`Delete ${category.name}?`)) return;
    try {
      const response = await fetch(`/api/categories/${category._id}`, { method: "DELETE" });
      if (!response.ok) {
        const result: { error?: string } | null = await response.json().catch(() => null);
        setFeedback(result?.error || `Could not delete category (HTTP ${response.status}).`);
        return;
      }
      setFeedback("Category deleted.");
      await load();
    } catch {
      setFeedback("Could not reach the server. The category was not deleted.");
    }
  }

  return (
    <div className="dashboard">
      <aside className="admin-sidebar">
        <div className="brand">
          <Image
            src="/ark-glass-logo.jpg"
            width={1080}
            height={1080}
            sizes="76px"
            className="admin-brand-logo"
            alt="ARK GLASS"
          />
        </div>
        <nav className="admin-nav" aria-label="Dashboard sections">
          <button
            type="button"
            className={tab === "products" ? "active" : ""}
            aria-pressed={tab === "products"}
            onClick={() => setTab("products")}
          >
            Products
          </button>
          <button
            type="button"
            className={tab === "categories" ? "active" : ""}
            aria-pressed={tab === "categories"}
            onClick={() => setTab("categories")}
          >
            Categories
          </button>
        </nav>
      </aside>

      <main className="admin-main">
        <div className="admin-top">
          <h1>Dashboard</h1>
          <button type="button" onClick={logout}>Logout</button>
        </div>
        <div className="stats">
          <div className="stat">Total products<strong>{isLoading ? "—" : products.length}</strong></div>
          <div className="stat">Categories<strong>{isLoading ? "—" : categories.length}</strong></div>
          <div className="stat">Featured<strong>{isLoading ? "—" : products.filter((product) => product.featured).length}</strong></div>
        </div>
        {feedback && <p className="dashboard-feedback" role="status">{feedback}</p>}
        {loadError && (
          <div className="dashboard-load-error" role="alert">
            <p>{loadError}</p>
            <button type="button" onClick={load}>Try again</button>
          </div>
        )}

        {tab === "products" ? (
          <section className="admin-panel" aria-label="Products">
            <div className="admin-toolbar">
              <input
                className="admin-search"
                type="search"
                placeholder="Search products or categories"
                aria-label="Search products or categories"
                value={productSearch}
                onChange={(event) => setProductSearch(event.target.value)}
              />
              <button type="button" onClick={openAdd}>Add product</button>
            </div>
            <div className="admin-filters" role="group" aria-label="Filter products by visibility">
              <button
                type="button"
                className={productFilter === "all" ? "active" : ""}
                aria-pressed={productFilter === "all"}
                onClick={() => setProductFilter("all")}
              >
                All <span>{products.length}</span>
              </button>
              <button
                type="button"
                className={productFilter === "visible" ? "active" : ""}
                aria-pressed={productFilter === "visible"}
                onClick={() => setProductFilter("visible")}
              >
                Visible <span>{visibleCount}</span>
              </button>
              <button
                type="button"
                className={productFilter === "hidden" ? "active" : ""}
                aria-pressed={productFilter === "hidden"}
                onClick={() => setProductFilter("hidden")}
              >
                Hidden <span>{hiddenCount}</span>
              </button>
            </div>

            <div className="admin-product-cards">
              {loadError ? (
                <div className="admin-loading" role="status">Dashboard data could not be loaded. Use Try again above.</div>
              ) : isLoading ? (
                <div className="admin-loading" role="status">Loading products…</div>
              ) : filteredProducts.length ? filteredProducts.map((product) => (
                <article className="admin-product-card" key={product._id}>
                  <div className="admin-product-card-top">
                    <div className="admin-product-identity">
                      {product.images?.[0]
                        ? <img src={product.images[0]} alt="" />
                        : <div className="admin-product-placeholder">No image</div>}
                      <div>
                        <h2>{product.name}</h2>
                        <p>{product.category?.name || "Uncategorised"}</p>
                      </div>
                    </div>
                    <span className={`admin-status ${product.visible ? "visible" : "hidden"}`}>
                      {product.visible ? "Visible" : "Hidden"}
                    </span>
                  </div>
                  <dl className="admin-product-details">
                    <div>
                      <dt>Price</dt>
                      <dd>{typeof product.price === "number" ? formatPrice(product.price) : "—"}</dd>
                    </div>
                    <div>
                      <dt>Quantity</dt>
                      <dd>{typeof product.quantity === "number" ? product.quantity : "—"}</dd>
                    </div>
                    <div>
                      <dt>Featured</dt>
                      <dd>{product.featured ? "Yes" : "No"}</dd>
                    </div>
                  </dl>
                  <div className="admin-card-actions">
                    <button type="button" onClick={() => openEdit(product)}>Edit</button>
                    <button
                      type="button"
                      className="secondary"
                      onClick={() => removeProduct(product._id)}
                    >
                      Delete
                    </button>
                  </div>
                </article>
              )) : (
                <div className="admin-empty">
                  <strong>{products.length ? "No matching products" : "No products yet"}</strong>
                  <p>{products.length
                    ? "Try another search or visibility filter."
                    : "Add your first product to start building the catalogue."}</p>
                  {!products.length && (
                    <button type="button" onClick={openAdd}>Add your first product</button>
                  )}
                </div>
              )}
            </div>

            <table className="admin-table">
              <thead>
                <tr>
                  <th>Image</th><th>Name</th><th>Category</th><th>Price</th>
                  <th>Quantity</th><th>Status</th><th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loadError ? (
                  <tr><td colSpan={7}>Dashboard data could not be loaded. Use Try again above.</td></tr>
                ) : isLoading ? (
                  <tr><td colSpan={7}>Loading products…</td></tr>
                ) : filteredProducts.length ? filteredProducts.map((product) => (
                  <tr key={product._id}>
                    <td>{product.images?.[0] ? <img src={product.images[0]} alt="" /> : "—"}</td>
                    <td>{product.name}</td>
                    <td>{product.category?.name || "—"}</td>
                    <td>{typeof product.price === "number" ? formatPrice(product.price) : "—"}</td>
                    <td>{typeof product.quantity === "number" ? product.quantity : "—"}</td>
                    <td>{product.visible ? "Visible" : "Hidden"}{product.featured ? " · Featured" : ""}</td>
                    <td>
                      <div className="table-actions">
                        <button type="button" onClick={() => openEdit(product)}>Edit</button>
                        <button type="button" onClick={() => removeProduct(product._id)}>Delete</button>
                      </div>
                    </td>
                  </tr>
                )) : (
                  <tr><td colSpan={7}>No products match this search or filter.</td></tr>
                )}
              </tbody>
            </table>
          </section>
        ) : (
          <section className="admin-panel" aria-label="Categories">
            <div className="admin-toolbar">
              <div className="admin-toolbar-spacer" />
              <button type="button" onClick={openAddCategory}>Add category</button>
            </div>
            {loadError ? (
              <div className="admin-loading" role="status">Dashboard data could not be loaded. Use Try again above.</div>
            ) : isLoading ? (
              <div className="admin-loading" role="status">Loading categories…</div>
            ) : categories.length ? (
              <>
                <div className="admin-category-list">
                  {categories.map((category) => (
                    <article className="admin-category-card" key={category._id}>
                      <div>
                        <h2>{category.name}</h2>
                        <p>/{category.slug}</p>
                      </div>
                      <div className="admin-card-actions">
                        <button type="button" onClick={() => openEditCategory(category)}>Edit</button>
                        <button
                          type="button"
                          className="secondary"
                          onClick={() => removeCategory(category)}
                        >
                          Delete
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
                <table className="admin-table">
                  <thead><tr><th>Name</th><th>Slug</th><th>Actions</th></tr></thead>
                  <tbody>
                    {categories.map((category) => (
                      <tr key={category._id}>
                        <td>{category.name}</td>
                        <td>{category.slug}</td>
                        <td>
                          <div className="table-actions">
                            <button type="button" onClick={() => openEditCategory(category)}>Edit</button>
                            <button type="button" onClick={() => removeCategory(category)}>Delete</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </>
            ) : (
              <div className="admin-empty">
                <strong>No categories yet</strong>
                <p>Add a category to organize products.</p>
                <button type="button" onClick={openAddCategory}>Add your first category</button>
              </div>
            )}
          </section>
        )}
      </main>

      {modal && (
        <div
          className="modal"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setModal(false);
          }}
        >
          <form
            className="modal-card"
            role="dialog"
            aria-modal="true"
            aria-labelledby="product-dialog-title"
            onSubmit={saveProduct}
          >
            <div className="modal-heading">
              <h2 id="product-dialog-title">{editing ? "Edit product" : "Add product"}</h2>
              <button
                type="button"
                className="modal-close"
                aria-label="Close product form"
                onClick={() => setModal(false)}
              >
                ×
              </button>
            </div>
            <div className="field">
              <label htmlFor="product-name">Name</label>
              <input
                id="product-name"
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                minLength={2}
                maxLength={120}
                required
              />
            </div>
            <div className="field">
              <label htmlFor="product-description">Description</label>
              <textarea
                id="product-description"
                value={form.description}
                onChange={(event) => setForm({ ...form, description: event.target.value })}
                minLength={10}
                maxLength={5000}
                required
              />
            </div>
            <div className="field">
              <label htmlFor="product-price">Price (₹ INR)</label>
              <input
                id="product-price"
                type="number"
                min="0"
                step="0.01"
                inputMode="decimal"
                value={form.price}
                onChange={(event) => setForm({ ...form, price: event.target.value })}
                required
              />
            </div>
            <div className="field">
              <label htmlFor="product-quantity">Available quantity (units)</label>
              <input
                id="product-quantity"
                type="number"
                min="0"
                step="1"
                inputMode="numeric"
                value={form.quantity}
                onChange={(event) => setForm({ ...form, quantity: event.target.value })}
                required
              />
            </div>
            <div className="field">
              <label htmlFor="product-category">Category</label>
              <select
                id="product-category"
                value={form.category}
                onChange={(event) => setForm({ ...form, category: event.target.value })}
                required
              >
                <option value="">Select category</option>
                {categories.map((category) => (
                  <option key={category._id} value={category._id}>{category.name}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="product-images">Images</label>
              <input
                id="product-images"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                disabled={uploading}
                onChange={(event) => upload(event.target.files)}
              />
              {uploading && <p role="status">Uploading image(s) to Cloudinary…</p>}
            </div>
            {form.images.filter(Boolean).map((image, index) => (
              <div className="check-row" key={image}>
                <img src={image} alt="" style={{ width: 70, height: 50, objectFit: "cover" }} />
                <button
                  type="button"
                  className="secondary"
                  onClick={() => setForm({
                    ...form,
                    images: form.images.filter((_, imageIndex) => imageIndex !== index),
                  })}
                >
                  Remove image
                </button>
              </div>
            ))}
            <label className="check-row">
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(event) => setForm({ ...form, featured: event.target.checked })}
              />
              Featured product
            </label>
            <label className="check-row">
              <input
                type="checkbox"
                checked={form.visible}
                onChange={(event) => setForm({ ...form, visible: event.target.checked })}
              />
              Visible on website
            </label>
            {error && <p className="error-text" role="alert">{error}</p>}
            <div className="modal-actions">
              <button type="button" className="secondary" onClick={() => setModal(false)}>Cancel</button>
              <button type="submit" disabled={uploading}>
                {uploading ? "Uploading…" : editing ? "Save changes" : "Add product"}
              </button>
            </div>
          </form>
        </div>
      )}

      {categoryModal && (
        <div
          className="modal"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setCategoryModal(false);
          }}
        >
          <form
            className="modal-card category-modal-card"
            role="dialog"
            aria-modal="true"
            aria-labelledby="category-dialog-title"
            onSubmit={saveCategory}
          >
            <div className="modal-heading">
              <h2 id="category-dialog-title">
                {editingCategory ? "Edit category" : "Add category"}
              </h2>
              <button
                type="button"
                className="modal-close"
                aria-label="Close category form"
                onClick={() => setCategoryModal(false)}
              >
                ×
              </button>
            </div>
            <div className="field">
              <label htmlFor="category-name">Category name</label>
              <input
                id="category-name"
                value={categoryName}
                onChange={(event) => setCategoryName(event.target.value)}
                minLength={2}
                maxLength={80}
                required
              />
            </div>
            {categoryError && <p className="error-text" role="alert">{categoryError}</p>}
            <div className="modal-actions">
              <button type="button" className="secondary" onClick={() => setCategoryModal(false)}>
                Cancel
              </button>
              <button type="submit" disabled={categorySaving}>
                {categorySaving ? "Saving…" : editingCategory ? "Save changes" : "Add category"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
