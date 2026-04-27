"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import api from "../../../lib/axios";

type Category = {
  id: string;
  name: string;
  level: number;
  children?: Category[];
};

type Product = {
  id: string;
  name: string;
  sku: string;
  slug: string;
  price: number;
  specialPrice?: number | null;
  regularPrice?: number | null;
  offerPrice?: number | null;
  isOffer: boolean;
  isNewArrival: boolean;
  stockStatus: string;
  totalQuantity: number;
  status: string;
  category?: { name: string };
  imageUrl?: string | null;
};

const flattenCategories = (categories: Category[], depth = 0): (Category & { depth: number })[] =>
  categories.flatMap((category) => [
    { ...category, depth },
    ...flattenCategories(category.children ?? [], depth + 1),
  ]);

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [importing, setImporting] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bulk, setBulk] = useState({
    status: "ACTIVE",
    categoryId: "",
    stockStatus: "IN_STOCK",
    totalQuantity: "",
    isOffer: "true",
    offerPrice: "",
    isNewArrival: "true",
  });
  const [filters, setFilters] = useState({
    search: "",
    categoryId: "",
    brandId: "",
    stockStatus: "",
    status: "",
    isOffer: "",
    isNewArrival: "",
    minPrice: "",
    maxPrice: "",
  });
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const flatCategories = useMemo(() => flattenCategories(categories), [categories]);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const params = Object.fromEntries(Object.entries(filters).filter(([, value]) => value !== ""));
      const response = await api.get("/products", { params });
      setProducts(response.data);
      setSelectedIds([]);
    } catch (error) {
      console.error("Failed to fetch products", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const fetchCategories = async () => {
      const response = await api.get("/categories/tree");
      setCategories(response.data);
    };
    fetchCategories();
    fetchProducts();
  }, []);

  const duplicateProduct = async (id: string) => {
    await api.post(`/products/${id}/duplicate`);
    fetchProducts();
  };

  const deleteProduct = async (id: string) => {
    if (!confirm("Delete this product?")) return;
    await api.delete(`/products/${id}`);
    fetchProducts();
  };

  const toggleSelected = (id: string) => {
    setSelectedIds((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  };

  const toggleAll = () => {
    setSelectedIds((current) => current.length === products.length ? [] : products.map((product) => product.id));
  };

  const runBulkAction = async (type: "status" | "category" | "stock") => {
    if (!selectedIds.length) return alert("Select products first.");
    if (type === "category" && !bulk.categoryId) return alert("Select a category.");

    if (type === "status") {
      await api.patch("/products/bulk/status", { ids: selectedIds, status: bulk.status });
    }
    if (type === "category") {
      await api.patch("/products/bulk/category", { ids: selectedIds, categoryId: bulk.categoryId });
    }
    if (type === "stock") {
      await api.patch("/products/bulk/stock", {
        ids: selectedIds,
        stockStatus: bulk.stockStatus,
        totalQuantity: bulk.totalQuantity ? Number(bulk.totalQuantity) : undefined,
      });
    }
    fetchProducts();
  };

  const runBulkPromotion = async () => {
    if (!selectedIds.length) return alert("Select products first.");
    const isOffer = bulk.isOffer === "true";
    if (isOffer && !bulk.offerPrice) return alert("Enter an offer price before enabling offers.");

    await api.patch("/products/bulk/promotions", {
      ids: selectedIds,
      isOffer,
      offerPrice: bulk.offerPrice ? Number(bulk.offerPrice) : undefined,
      isNewArrival: bulk.isNewArrival === "true",
    });
    fetchProducts();
  };

  const downloadFile = async (url: string, filename: string) => {
    const response = await api.get(url, { responseType: "blob" });
    const blobUrl = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement("a");
    link.href = blobUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(blobUrl);
  };

  const importProducts = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);
    setImporting(true);
    try {
      const response = await api.post("/products/import", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      const result = response.data;
      const errors = result.errors?.length ? `\nFailed rows:\n${result.errors.map((item: any) => `Row ${item.row}: ${item.message}`).join("\n")}` : "";
      alert(`Import completed. Created: ${result.created}, Updated: ${result.updated}, Failed: ${result.failed}${errors}`);
      fetchProducts();
    } catch (error: any) {
      alert(error.response?.data?.message || "Import failed.");
    } finally {
      setImporting(false);
      event.target.value = "";
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-950">
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-blue-600">Admin Dashboard</p>
            <h1 className="text-2xl font-black">Product Management</h1>
          </div>
          <div className="flex gap-2 text-sm font-bold">
            <Link href="/admin" className="rounded border border-slate-300 px-3 py-2 hover:bg-slate-100">Dashboard</Link>
            <Link href="/admin/categories" className="rounded border border-slate-300 px-3 py-2 hover:bg-slate-100">Categories</Link>
            <Link href="/admin/branches" className="rounded border border-slate-300 px-3 py-2 hover:bg-slate-100">Branches</Link>
            <Link href="/admin/products/add" className="rounded bg-blue-600 px-3 py-2 text-white hover:bg-blue-700">Add Product</Link>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-6">
        <section className="mb-5 rounded-lg border border-slate-200 bg-white p-4">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-black uppercase tracking-wide text-slate-500">Import / Export</h2>
              <p className="text-xs text-slate-500">CSV and Excel use the same product template headers.</p>
            </div>
            <div className="flex flex-wrap gap-2 text-sm font-bold">
              <button onClick={() => downloadFile("/products/template?format=csv", "buildhut-product-import-template.csv")} className="rounded border border-slate-300 px-3 py-2 hover:bg-slate-100">CSV Template</button>
              <button onClick={() => downloadFile("/products/template?format=xlsx", "buildhut-product-import-template.xlsx")} className="rounded border border-slate-300 px-3 py-2 hover:bg-slate-100">Excel Template</button>
              <button onClick={() => downloadFile("/products/export?format=csv", "buildhut-products.csv")} className="rounded border border-slate-300 px-3 py-2 hover:bg-slate-100">Export CSV</button>
              <button onClick={() => downloadFile("/products/export?format=xlsx", "buildhut-products.xlsx")} className="rounded border border-slate-300 px-3 py-2 hover:bg-slate-100">Export Excel</button>
              <button onClick={() => fileInputRef.current?.click()} disabled={importing} className="rounded bg-blue-600 px-3 py-2 text-white hover:bg-blue-700 disabled:bg-blue-300">
                {importing ? "Importing..." : "Import File"}
              </button>
              <input ref={fileInputRef} type="file" accept=".csv,.xlsx,.xls" onChange={importProducts} className="hidden" />
            </div>
          </div>
          <div className="grid gap-3 md:grid-cols-3 xl:grid-cols-10">
            <input value={filters.search} onChange={(event) => setFilters({ ...filters, search: event.target.value })} className="rounded border border-slate-300 px-3 py-2 text-sm" placeholder="Name, SKU, category" />
            <select value={filters.categoryId} onChange={(event) => setFilters({ ...filters, categoryId: event.target.value })} className="rounded border border-slate-300 px-3 py-2 text-sm">
              <option value="">All Categories</option>
              {flatCategories.map((category) => (
                <option key={category.id} value={category.id}>{"--".repeat(category.depth)} {category.name}</option>
              ))}
            </select>
            <select value={filters.brandId} onChange={(event) => setFilters({ ...filters, brandId: event.target.value })} className="rounded border border-slate-300 px-3 py-2 text-sm">
              <option value="">All Brand/Type</option>
              {flatCategories.map((category) => (
                <option key={category.id} value={category.id}>{"--".repeat(category.depth)} {category.name}</option>
              ))}
            </select>
            <select value={filters.stockStatus} onChange={(event) => setFilters({ ...filters, stockStatus: event.target.value })} className="rounded border border-slate-300 px-3 py-2 text-sm">
              <option value="">All Stock</option>
              <option value="IN_STOCK">In Stock</option>
              <option value="OUT_OF_STOCK">Out of Stock</option>
              <option value="UPCOMING">Upcoming</option>
              <option value="PRE_ORDER">Pre Order</option>
            </select>
            <select value={filters.status} onChange={(event) => setFilters({ ...filters, status: event.target.value })} className="rounded border border-slate-300 px-3 py-2 text-sm">
              <option value="">All Status</option>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
              <option value="DRAFT">Draft</option>
            </select>
            <select value={filters.isOffer} onChange={(event) => setFilters({ ...filters, isOffer: event.target.value })} className="rounded border border-slate-300 px-3 py-2 text-sm">
              <option value="">All Offers</option>
              <option value="true">Offer Enabled</option>
            </select>
            <select value={filters.isNewArrival} onChange={(event) => setFilters({ ...filters, isNewArrival: event.target.value })} className="rounded border border-slate-300 px-3 py-2 text-sm">
              <option value="">All Arrivals</option>
              <option value="true">New Arrival</option>
            </select>
            <input value={filters.minPrice} onChange={(event) => setFilters({ ...filters, minPrice: event.target.value })} className="rounded border border-slate-300 px-3 py-2 text-sm" placeholder="Min price" />
            <input value={filters.maxPrice} onChange={(event) => setFilters({ ...filters, maxPrice: event.target.value })} className="rounded border border-slate-300 px-3 py-2 text-sm" placeholder="Max price" />
            <button onClick={fetchProducts} className="rounded bg-slate-900 px-3 py-2 text-sm font-black text-white">Filter</button>
          </div>
        </section>

        <section className="mb-5 rounded-lg border border-slate-200 bg-white p-4">
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-[160px_1fr_1fr_1fr_auto_auto_auto]">
            <div className="rounded bg-slate-100 px-3 py-2 text-sm font-black">{selectedIds.length} selected</div>
            <select value={bulk.status} onChange={(event) => setBulk({ ...bulk, status: event.target.value })} className="rounded border border-slate-300 px-3 py-2 text-sm">
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
              <option value="DRAFT">Draft</option>
            </select>
            <select value={bulk.categoryId} onChange={(event) => setBulk({ ...bulk, categoryId: event.target.value })} className="rounded border border-slate-300 px-3 py-2 text-sm">
              <option value="">Bulk category</option>
              {flatCategories.map((category) => (
                <option key={category.id} value={category.id}>{"--".repeat(category.depth)} {category.name}</option>
              ))}
            </select>
            <div className="grid grid-cols-2 gap-2">
              <select value={bulk.stockStatus} onChange={(event) => setBulk({ ...bulk, stockStatus: event.target.value })} className="rounded border border-slate-300 px-3 py-2 text-sm">
                <option value="IN_STOCK">In Stock</option>
                <option value="OUT_OF_STOCK">Out of Stock</option>
                <option value="UPCOMING">Upcoming</option>
                <option value="PRE_ORDER">Pre Order</option>
              </select>
              <input value={bulk.totalQuantity} onChange={(event) => setBulk({ ...bulk, totalQuantity: event.target.value })} className="rounded border border-slate-300 px-3 py-2 text-sm" placeholder="Qty" />
            </div>
            <button onClick={() => runBulkAction("status")} className="rounded border border-slate-300 px-3 py-2 text-sm font-black hover:bg-slate-100">Update Status</button>
            <button onClick={() => runBulkAction("category")} className="rounded border border-slate-300 px-3 py-2 text-sm font-black hover:bg-slate-100">Update Category</button>
            <button onClick={() => runBulkAction("stock")} className="rounded border border-slate-300 px-3 py-2 text-sm font-black hover:bg-slate-100">Update Stock</button>
          </div>
        </section>

        <section className="mb-5 rounded-lg border border-slate-200 bg-white p-4">
          <div className="mb-3">
            <h2 className="text-sm font-black uppercase tracking-wide text-slate-500">Offer / New Arrival Controls</h2>
            <p className="text-xs text-slate-500">Select products from the table, then enable offers or mark them as latest arrivals.</p>
          </div>
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-[160px_1fr_1fr_1fr_auto]">
            <div className="rounded bg-slate-100 px-3 py-2 text-sm font-black">{selectedIds.length} selected</div>
            <select value={bulk.isOffer} onChange={(event) => setBulk({ ...bulk, isOffer: event.target.value })} className="rounded border border-slate-300 px-3 py-2 text-sm">
              <option value="true">Offer Enabled</option>
              <option value="false">Offer Disabled</option>
            </select>
            <input value={bulk.offerPrice} onChange={(event) => setBulk({ ...bulk, offerPrice: event.target.value })} className="rounded border border-slate-300 px-3 py-2 text-sm" placeholder="Offer price" />
            <select value={bulk.isNewArrival} onChange={(event) => setBulk({ ...bulk, isNewArrival: event.target.value })} className="rounded border border-slate-300 px-3 py-2 text-sm">
              <option value="true">New Arrival</option>
              <option value="false">Not New Arrival</option>
            </select>
            <button onClick={runBulkPromotion} className="rounded border border-blue-300 px-3 py-2 text-sm font-black text-blue-700 hover:bg-blue-50">Update Promotion</button>
          </div>
        </section>

        <section className="overflow-hidden rounded-lg border border-slate-200 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1180px] text-left text-sm">
              <thead className="bg-slate-100 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3">
                    <input type="checkbox" checked={products.length > 0 && selectedIds.length === products.length} onChange={toggleAll} className="h-4 w-4 accent-blue-600" />
                  </th>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">SKU</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Offer</th>
                  <th className="px-4 py-3">New Arrival</th>
                  <th className="px-4 py-3">Stock</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {loading ? (
                  <tr><td className="px-4 py-8 text-center text-slate-500" colSpan={10}>Loading products...</td></tr>
                ) : products.length === 0 ? (
                  <tr><td className="px-4 py-8 text-center text-slate-500" colSpan={10}>No products found.</td></tr>
                ) : products.map((product) => (
                  <tr key={product.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <input type="checkbox" checked={selectedIds.includes(product.id)} onChange={() => toggleSelected(product.id)} className="h-4 w-4 accent-blue-600" />
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-bold">{product.name}</div>
                      <div className="text-xs text-slate-500">{product.slug}</div>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs">{product.sku}</td>
                    <td className="px-4 py-3">{product.category?.name ?? "-"}</td>
                    <td className="px-4 py-3">
                      <div className="font-black">Tk {(product.isOffer ? product.offerPrice ?? product.specialPrice ?? product.price : product.price).toLocaleString()}</div>
                      {product.regularPrice && product.regularPrice > (product.offerPrice ?? product.specialPrice ?? product.price) && (
                        <div className="text-xs text-slate-400 line-through">Tk {product.regularPrice.toLocaleString()}</div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`rounded px-2 py-1 text-xs font-bold ${product.isOffer ? "bg-rose-100 text-rose-700" : "bg-slate-100 text-slate-500"}`}>
                        {product.isOffer ? `Tk ${(product.offerPrice ?? product.specialPrice ?? product.price).toLocaleString()}` : "Disabled"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`rounded px-2 py-1 text-xs font-bold ${product.isNewArrival ? "bg-blue-100 text-blue-700" : "bg-slate-100 text-slate-500"}`}>
                        {product.isNewArrival ? "Yes" : "No"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded bg-slate-100 px-2 py-1 text-xs font-bold">{product.stockStatus}</span>
                      <span className="ml-2 text-slate-500">Qty {product.totalQuantity}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`rounded px-2 py-1 text-xs font-bold ${product.status === "ACTIVE" ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"}`}>{product.status}</span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        <Link href={`/admin/products/${product.id}/edit`} className="rounded border border-slate-300 px-2 py-1 font-bold hover:bg-slate-100">Edit</Link>
                        <button onClick={() => duplicateProduct(product.id)} className="rounded border border-slate-300 px-2 py-1 font-bold hover:bg-slate-100">Duplicate</button>
                        <button onClick={() => deleteProduct(product.id)} className="rounded border border-red-200 px-2 py-1 font-bold text-red-600 hover:bg-red-50">Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
