"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import api from "../../../lib/axios";

type Branch = {
  id: string;
  name: string;
  slug: string;
  sortOrder: number;
  status: "ACTIVE" | "INACTIVE";
};

const slugify = (value: string) =>
  value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)+/g, "");

export default function AdminBranchesPage() {
  const [branches, setBranches] = useState<Branch[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({ name: "", slug: "", sortOrder: "0", status: "ACTIVE" });

  const loadBranches = async () => {
    const response = await api.get("/branches");
    setBranches(response.data);
  };

  useEffect(() => {
    loadBranches();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setForm({ name: "", slug: "", sortOrder: "0", status: "ACTIVE" });
  };

  const submitBranch = async (event: React.FormEvent) => {
    event.preventDefault();
    const payload = {
      ...form,
      sortOrder: Number(form.sortOrder || 0),
      status: form.status as "ACTIVE" | "INACTIVE",
    };

    if (editingId) await api.patch(`/branches/${editingId}`, payload);
    else await api.post("/branches", payload);

    resetForm();
    loadBranches();
  };

  const editBranch = (branch: Branch) => {
    setEditingId(branch.id);
    setForm({
      name: branch.name,
      slug: branch.slug,
      sortOrder: String(branch.sortOrder),
      status: branch.status,
    });
  };

  const deleteBranch = async (branch: Branch) => {
    if (!confirm(`Delete ${branch.name}?`)) return;
    await api.delete(`/branches/${branch.id}`);
    loadBranches();
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-950">
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-blue-600">Admin Dashboard</p>
            <h1 className="text-2xl font-black">Branch & Zone Management</h1>
          </div>
          <div className="flex gap-2 text-sm font-bold">
            <Link href="/admin" className="rounded border border-slate-300 px-3 py-2 hover:bg-slate-100">Dashboard</Link>
            <Link href="/admin/products" className="rounded border border-slate-300 px-3 py-2 hover:bg-slate-100">Products</Link>
            <Link href="/admin/categories" className="rounded border border-slate-300 px-3 py-2 hover:bg-slate-100">Categories</Link>
          </div>
        </div>
      </div>

      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 lg:grid-cols-[360px_1fr]">
        <form onSubmit={submitBranch} className="space-y-4 rounded-lg border border-slate-200 bg-white p-5 lg:self-start">
          <h2 className="text-lg font-black">{editingId ? "Edit Branch/Zone" : "Add Branch/Zone"}</h2>
          <label className="block">
            <span className="mb-1.5 block text-xs font-black uppercase tracking-wide text-slate-500">Name *</span>
            <input required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value, slug: slugify(event.target.value) })} className="input" />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-black uppercase tracking-wide text-slate-500">Slug *</span>
            <input required value={form.slug} onChange={(event) => setForm({ ...form, slug: event.target.value })} className="input" />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="mb-1.5 block text-xs font-black uppercase tracking-wide text-slate-500">Sort Order</span>
              <input type="number" value={form.sortOrder} onChange={(event) => setForm({ ...form, sortOrder: event.target.value })} className="input" />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-black uppercase tracking-wide text-slate-500">Status</span>
              <select value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })} className="input">
                <option value="ACTIVE">Active</option>
                <option value="INACTIVE">Inactive</option>
              </select>
            </label>
          </div>
          <div className="flex gap-2">
            <button type="submit" className="flex-1 rounded bg-blue-600 px-4 py-3 text-sm font-black text-white hover:bg-blue-700">{editingId ? "Update" : "Create"}</button>
            {editingId && <button type="button" onClick={resetForm} className="rounded border border-slate-300 px-4 py-3 text-sm font-black">Cancel</button>}
          </div>
        </form>

        <section className="overflow-hidden rounded-lg border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-100 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">Zone</th>
                <th className="px-4 py-3">Slug</th>
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {branches.map((branch) => (
                <tr key={branch.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-bold">{branch.name}</td>
                  <td className="px-4 py-3 font-mono text-xs">{branch.slug}</td>
                  <td className="px-4 py-3">{branch.sortOrder}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded px-2 py-1 text-xs font-bold ${branch.status === "ACTIVE" ? "bg-green-100 text-green-700" : "bg-slate-100 text-slate-600"}`}>{branch.status}</span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <button onClick={() => editBranch(branch)} className="rounded border border-slate-300 px-2 py-1 font-bold hover:bg-slate-100">Edit</button>
                      <button onClick={() => deleteBranch(branch)} className="rounded border border-red-200 px-2 py-1 font-bold text-red-600 hover:bg-red-50">Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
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
