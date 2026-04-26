"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import api from "../../../lib/axios";

type Category = {
  id: string;
  name: string;
  slug: string;
  parentId?: string | null;
  level: number;
  sortOrder: number;
  status: "ACTIVE" | "INACTIVE";
  isFeatured: boolean;
  seoTitle?: string | null;
  seoDescription?: string | null;
  children?: Category[];
};

const slugify = (value: string) =>
  value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)+/g, "");

const flattenCategories = (categories: Category[], depth = 0): (Category & { depth: number })[] =>
  categories.flatMap((category) => [
    { ...category, depth },
    ...flattenCategories(category.children ?? [], depth + 1),
  ]);

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState("");
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: "",
    slug: "",
    parentId: "",
    sortOrder: "0",
    status: "ACTIVE",
    isFeatured: false,
    iconUrl: "",
    image: "",
    seoTitle: "",
    seoDescription: "",
  });

  const flatCategories = useMemo(() => flattenCategories(categories), [categories]);
  const visibleCategories = flatCategories.filter((category) =>
    category.name.toLowerCase().includes(search.toLowerCase())
  );

  const loadCategories = async () => {
    const response = await api.get("/categories/tree");
    setCategories(response.data);
    setExpandedIds(new Set(response.data.map((category: Category) => category.id)));
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setForm({
      name: "",
      slug: "",
      parentId: "",
      sortOrder: "0",
      status: "ACTIVE",
      isFeatured: false,
      iconUrl: "",
      image: "",
      seoTitle: "",
      seoDescription: "",
    });
  };

  const submitCategory = async (event: React.FormEvent) => {
    event.preventDefault();
    const payload = {
      ...form,
      parentId: form.parentId || undefined,
      sortOrder: Number(form.sortOrder || 0),
      status: form.status as "ACTIVE" | "INACTIVE",
    };

    if (editingId) {
      await api.patch(`/categories/${editingId}`, payload);
    } else {
      await api.post("/categories", payload);
    }
    resetForm();
    loadCategories();
  };

  const editCategory = (category: Category) => {
    setEditingId(category.id);
    setForm({
      name: category.name,
      slug: category.slug,
      parentId: category.parentId ?? "",
      sortOrder: String(category.sortOrder ?? 0),
      status: category.status,
      isFeatured: category.isFeatured,
      iconUrl: "",
      image: "",
      seoTitle: category.seoTitle ?? "",
      seoDescription: category.seoDescription ?? "",
    });
  };

  const deleteCategory = async (category: Category) => {
    if (!confirm(`Delete ${category.name}?`)) return;
    await api.delete(`/categories/${category.id}`);
    loadCategories();
  };

  const renderTree = (items: Category[], depth = 0) =>
    items.map((category) => {
      const hasChildren = Boolean(category.children?.length);
      const isExpanded = expandedIds.has(category.id);

      return (
        <div key={category.id}>
          <div className="grid grid-cols-[1fr_auto] items-center gap-3 border-b border-slate-100 px-3 py-2 last:border-b-0 hover:bg-slate-50">
            <div className="flex items-center gap-2" style={{ paddingLeft: depth * 18 }}>
              <button
                type="button"
                onClick={() => hasChildren && setExpandedIds((current) => {
                  const next = new Set(current);
                  if (next.has(category.id)) next.delete(category.id);
                  else next.add(category.id);
                  return next;
                })}
                className="h-7 w-7 rounded border border-slate-200 text-xs font-black"
              >
                {hasChildren ? (isExpanded ? "-" : "+") : ""}
              </button>
              <div>
                <div className="font-bold">{category.name}</div>
                <div className="text-xs text-slate-500">{category.slug}</div>
              </div>
            </div>
            <div className="flex gap-2">
              <button onClick={() => editCategory(category)} className="rounded border border-slate-300 px-2 py-1 text-xs font-bold">Edit</button>
              <button onClick={() => deleteCategory(category)} className="rounded border border-red-200 px-2 py-1 text-xs font-bold text-red-600">Delete</button>
            </div>
          </div>
          {hasChildren && isExpanded && renderTree(category.children ?? [], depth + 1)}
        </div>
      );
    });

  return (
    <div className="min-h-screen bg-slate-50 text-slate-950">
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-blue-600">Admin Dashboard</p>
            <h1 className="text-2xl font-black">Category Management</h1>
          </div>
          <div className="flex gap-2 text-sm font-bold">
            <Link href="/admin" className="rounded border border-slate-300 px-3 py-2 hover:bg-slate-100">Dashboard</Link>
            <Link href="/admin/products" className="rounded border border-slate-300 px-3 py-2 hover:bg-slate-100">Products</Link>
            <Link href="/admin/branches" className="rounded border border-slate-300 px-3 py-2 hover:bg-slate-100">Branches</Link>
            <Link href="/admin/products/add" className="rounded bg-blue-600 px-3 py-2 text-white hover:bg-blue-700">Add Product</Link>
          </div>
        </div>
      </div>

      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 lg:grid-cols-[380px_1fr]">
        <form onSubmit={submitCategory} className="space-y-4 rounded-lg border border-slate-200 bg-white p-5 lg:self-start">
          <h2 className="text-lg font-black">{editingId ? "Edit Category" : "Add Category"}</h2>
          <Field label="Name *">
            <input required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value, slug: slugify(event.target.value) })} className="input" />
          </Field>
          <Field label="Slug *">
            <input required value={form.slug} onChange={(event) => setForm({ ...form, slug: event.target.value })} className="input" />
          </Field>
          <Field label="Parent Category">
            <select value={form.parentId} onChange={(event) => setForm({ ...form, parentId: event.target.value })} className="input">
              <option value="">Root category</option>
              {flatCategories.filter((category) => category.id !== editingId).map((category) => (
                <option key={category.id} value={category.id}>{"--".repeat(category.depth)} {category.name}</option>
              ))}
            </select>
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Sort Order">
              <input type="number" value={form.sortOrder} onChange={(event) => setForm({ ...form, sortOrder: event.target.value })} className="input" />
            </Field>
            <Field label="Status">
              <select value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })} className="input">
                <option value="ACTIVE">Active</option>
                <option value="INACTIVE">Inactive</option>
              </select>
            </Field>
          </div>
          <Field label="Category Icon URL">
            <input value={form.iconUrl} onChange={(event) => setForm({ ...form, iconUrl: event.target.value })} className="input" />
          </Field>
          <Field label="Category Image URL">
            <input value={form.image} onChange={(event) => setForm({ ...form, image: event.target.value })} className="input" />
          </Field>
          <label className="flex items-center justify-between rounded border border-slate-200 px-3 py-2 text-sm font-bold">
            <span>Featured Category</span>
            <input type="checkbox" checked={form.isFeatured} onChange={(event) => setForm({ ...form, isFeatured: event.target.checked })} className="h-5 w-5 accent-blue-600" />
          </label>
          <Field label="SEO Title">
            <input value={form.seoTitle} onChange={(event) => setForm({ ...form, seoTitle: event.target.value })} className="input" />
          </Field>
          <Field label="SEO Description">
            <textarea rows={3} value={form.seoDescription} onChange={(event) => setForm({ ...form, seoDescription: event.target.value })} className="input" />
          </Field>
          <div className="flex gap-2">
            <button type="submit" className="flex-1 rounded bg-blue-600 px-4 py-3 text-sm font-black text-white hover:bg-blue-700">{editingId ? "Update" : "Create"}</button>
            {editingId && <button type="button" onClick={resetForm} className="rounded border border-slate-300 px-4 py-3 text-sm font-black">Cancel</button>}
          </div>
        </form>

        <section className="rounded-lg border border-slate-200 bg-white p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-black">Category Tree</h2>
            <input value={search} onChange={(event) => setSearch(event.target.value)} className="input max-w-xs" placeholder="Search category" />
          </div>
          <div className="max-h-[760px] overflow-auto rounded border border-slate-200">
            {search.trim()
              ? visibleCategories.map((category) => (
                <div key={category.id} className="grid grid-cols-[1fr_auto] items-center gap-3 border-b border-slate-100 px-3 py-2 last:border-b-0 hover:bg-slate-50">
                  <div style={{ paddingLeft: category.depth * 18 }}>
                    <div className="font-bold">{category.name}</div>
                    <div className="text-xs text-slate-500">{category.slug}</div>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => editCategory(category)} className="rounded border border-slate-300 px-2 py-1 text-xs font-bold">Edit</button>
                    <button onClick={() => deleteCategory(category)} className="rounded border border-red-200 px-2 py-1 text-xs font-bold text-red-600">Delete</button>
                  </div>
                </div>
              ))
              : renderTree(categories)}
          </div>
        </section>
      </div>

      <style jsx global>{`
        .input {
          width: 100%;
          border-radius: 0.375rem;
          border: 1px solid rgb(203 213 225);
          background: white;
          padding: 0.625rem 0.75rem;
          font-size: 0.875rem;
          outline: none;
        }
        .input:focus {
          border-color: rgb(37 99 235);
          box-shadow: 0 0 0 3px rgb(37 99 235 / 0.12);
        }
      `}</style>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-black uppercase tracking-wide text-slate-500">{label}</span>
      {children}
    </label>
  );
}
