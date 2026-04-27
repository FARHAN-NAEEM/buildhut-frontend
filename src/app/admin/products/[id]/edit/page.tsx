"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import api from "../../../../../lib/axios";

type Category = { id: string; name: string; children?: Category[] };
type Branch = { id: string; name: string };
type ImageRow = { imageUrl: string; isPrimary?: boolean };
type OverviewRow = { title: string; value: string };
type SpecRow = { groupName: string; specKey: string; specValue: string };
type ComponentMap = { builderType: "PC" | "CC_CAMERA"; componentType: string };
type SpecMeta = { key: string; value: string };
type StockRow = {
  branchId: string;
  availabilityStatus: "AVAILABLE" | "OUT_OF_STOCK" | "READY_STOCK" | "PRE_ORDER" | "UPCOMING";
  quantity: number;
  note: string;
};

const pcComponentOptions = [
  ["cpu", "CPU"], ["motherboard", "Motherboard"], ["ram", "RAM"], ["ssd", "SSD"],
  ["hdd", "HDD"], ["casing", "Casing"], ["keyboard", "Keyboard"], ["mouse", "Mouse"],
  ["monitor", "Monitor"], ["cpu-cooler", "CPU Cooler"], ["graphics-card", "Graphics Card"],
  ["power-supply", "Power Supply"], ["casing-fan", "Casing Fan"], ["ups", "UPS"],
  ["optical-device", "Optical Device"], ["accessories", "Accessories"], ["other-component", "Other Component"],
];

const ccComponentOptions = [
  ["camera", "Camera"], ["recorder", "DVR/NVR Recorder"], ["storage", "Storage"],
  ["power-source", "Power Source"], ["connector", "Connector"], ["cable", "Cable"],
  ["display", "Display"], ["keyboard", "Keyboard"], ["router", "Router"], ["other-component", "Other Component"],
];

const compatibilityMetaKeys = [
  "cpu_socket", "motherboard_socket", "ram_type", "motherboard_ram_type", "psu_watt",
  "gpu_power_requirement", "power_watt", "form_factor", "storage_interface", "camera_type",
  "recorder_type", "channel_support", "storage_support", "cable_type", "power_type",
];

const flattenCategories = (categories: Category[], depth = 0): (Category & { depth: number })[] =>
  categories.flatMap((category) => [
    { ...category, depth },
    ...flattenCategories(category.children ?? [], depth + 1),
  ]);

export default function EditProductPage() {
  const { id } = useParams();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [images, setImages] = useState<ImageRow[]>([]);
  const [overviews, setOverviews] = useState<OverviewRow[]>([]);
  const [specifications, setSpecifications] = useState<SpecRow[]>([]);
  const [builderEnabled, setBuilderEnabled] = useState(false);
  const [componentMaps, setComponentMaps] = useState<ComponentMap[]>([]);
  const [specMeta, setSpecMeta] = useState<SpecMeta[]>([]);
  const [branchStocks, setBranchStocks] = useState<Record<string, StockRow>>({});
  const [form, setForm] = useState({
    name: "",
    slug: "",
    sku: "",
    categoryId: "",
    productBadge: "",
    specialPrice: "",
    regularPrice: "",
    offerPrice: "",
    discountText: "",
    emiPrice: "",
    stockStatus: "IN_STOCK",
    totalQuantity: "0",
    status: "DRAFT",
    isFeatured: false,
    isOffer: false,
    isNewArrival: false,
    isCompareEnabled: true,
    isWishlistEnabled: true,
    shortDescription: "",
    fullDescription: "",
    warranty: "",
    seoTitle: "",
    seoDescription: "",
  });

  const flatCategories = useMemo(() => flattenCategories(categories), [categories]);

  useEffect(() => {
    const load = async () => {
      try {
        const [productResponse, categoryResponse, branchResponse] = await Promise.all([
          api.get(`/products/${id}`),
          api.get("/categories/tree"),
          api.get("/branches"),
        ]);

        const product = productResponse.data;
        setCategories(categoryResponse.data);
        setBranches(branchResponse.data);
        setForm({
          name: product.name ?? "",
          slug: product.slug ?? "",
          sku: product.sku ?? "",
          categoryId: product.categoryId ?? "",
          productBadge: product.productBadge ?? "",
          specialPrice: product.specialPrice ? String(product.specialPrice) : "",
          regularPrice: product.regularPrice ? String(product.regularPrice) : "",
          offerPrice: product.offerPrice ? String(product.offerPrice) : "",
          discountText: product.discountText ?? "",
          emiPrice: product.emiPrice ?? "",
          stockStatus: product.stockStatus ?? "IN_STOCK",
          totalQuantity: String(product.totalQuantity ?? 0),
          status: product.status ?? "DRAFT",
          isFeatured: Boolean(product.isFeatured),
          isOffer: Boolean(product.isOffer),
          isNewArrival: Boolean(product.isNewArrival),
          isCompareEnabled: product.isCompareEnabled ?? true,
          isWishlistEnabled: product.isWishlistEnabled ?? true,
          shortDescription: product.shortDescription ?? "",
          fullDescription: product.fullDescription ?? "",
          warranty: product.warranty ?? "",
          seoTitle: product.seoTitle ?? "",
          seoDescription: product.seoDescription ?? "",
        });
        setImages((product.images ?? []).map((image: any) => ({ imageUrl: image.imageUrl, isPrimary: image.isPrimary })));
        setOverviews((product.overviews ?? []).map((item: any) => ({ title: item.title, value: item.value })));
        setSpecifications((product.specifications ?? []).map((item: any) => ({ groupName: item.groupName ?? "General", specKey: item.specKey, specValue: item.specValue })));
        setComponentMaps((product.componentMaps ?? []).map((item: any) => ({ builderType: item.builderType, componentType: item.componentType })));
        setSpecMeta((product.specMeta ?? []).map((item: any) => ({ key: item.key, value: item.value })));
        setBuilderEnabled(Boolean(product.componentMaps?.length));

        const existingStocks = new Map((product.branchStocks ?? []).map((stock: any) => [stock.branchId, stock]));
        setBranchStocks(Object.fromEntries(branchResponse.data.map((branch: Branch) => {
          const stock: any = existingStocks.get(branch.id);
          return [branch.id, {
            branchId: branch.id,
            availabilityStatus: stock?.availabilityStatus ?? "OUT_OF_STOCK",
            quantity: stock?.quantity ?? 0,
            note: stock?.note ?? "",
          }];
        })));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const imagePayload = images.map((image) => image.imageUrl.trim()).filter(Boolean);
    if (!imagePayload.length) return alert("Please keep at least one image.");
    if (form.isOffer && !form.offerPrice) return alert("Please add an offer price or disable the offer.");
    setSaving(true);
    try {
      await api.patch(`/products/${id}`, {
        ...form,
        specialPrice: form.specialPrice ? Number(form.specialPrice) : undefined,
        regularPrice: form.regularPrice ? Number(form.regularPrice) : undefined,
        offerPrice: form.offerPrice ? Number(form.offerPrice) : undefined,
        totalQuantity: Number(form.totalQuantity || 0),
        images: imagePayload.map((imageUrl, index) => ({ imageUrl, sortOrder: index, isPrimary: index === 0 })),
        overviews: overviews.filter((item) => item.title && item.value).map((item, index) => ({ ...item, sortOrder: index })),
        specifications: specifications.filter((item) => item.specKey && item.specValue).map((item, index) => ({ ...item, sortOrder: index })),
        componentMaps: builderEnabled ? componentMaps.filter((item) => item.componentType) : [],
        specMeta: builderEnabled ? specMeta.filter((item) => item.key && item.value) : [],
        branchStocks: Object.values(branchStocks),
      });
      alert("Product updated successfully.");
    } catch (error: any) {
      alert(error.response?.data?.message || "Failed to update product.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="min-h-screen bg-slate-50 p-8 text-slate-600">Loading product...</div>;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-950">
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-blue-600">Admin Dashboard</p>
            <h1 className="text-2xl font-black">Edit Product</h1>
          </div>
          <div className="flex gap-2 text-sm font-bold">
            <Link href="/admin/products" className="rounded border border-slate-300 px-3 py-2 hover:bg-slate-100">Products</Link>
            <Link href="/admin/products/add" className="rounded bg-blue-600 px-3 py-2 text-white hover:bg-blue-700">Add Product</Link>
          </div>
        </div>
      </div>

      <form onSubmit={submit} className="mx-auto grid max-w-7xl gap-6 px-4 py-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <Section title="Product Details">
            <div className="grid gap-4 md:grid-cols-2">
              <Input label="Product Name *" value={form.name} onChange={(value) => setForm({ ...form, name: value })} required />
              <Input label="SKU *" value={form.sku} onChange={(value) => setForm({ ...form, sku: value })} required />
              <Input label="Slug *" value={form.slug} onChange={(value) => setForm({ ...form, slug: value })} required />
              <label className="block">
                <span className="label">Category *</span>
                <select required value={form.categoryId} onChange={(event) => setForm({ ...form, categoryId: event.target.value })} className="input">
                  <option value="">Select category</option>
                  {flatCategories.map((category) => (
                    <option key={category.id} value={category.id}>{"--".repeat(category.depth)} {category.name}</option>
                  ))}
                </select>
              </label>
            </div>
          </Section>

          <Section title="Price & Stock">
            <div className="grid gap-4 md:grid-cols-2">
              <Input label="Special Price" value={form.specialPrice} onChange={(value) => setForm({ ...form, specialPrice: value })} type="number" />
              <Input label="Regular Price" value={form.regularPrice} onChange={(value) => setForm({ ...form, regularPrice: value })} type="number" />
              <Input label="Offer Price" value={form.offerPrice} onChange={(value) => setForm({ ...form, offerPrice: value })} type="number" />
              <Input label="Discount Text" value={form.discountText} onChange={(value) => setForm({ ...form, discountText: value })} />
              <Input label="EMI Price" value={form.emiPrice} onChange={(value) => setForm({ ...form, emiPrice: value })} />
              <label className="block">
                <span className="label">Stock Status</span>
                <select value={form.stockStatus} onChange={(event) => setForm({ ...form, stockStatus: event.target.value })} className="input">
                  <option value="IN_STOCK">In Stock</option>
                  <option value="OUT_OF_STOCK">Out of Stock</option>
                  <option value="UPCOMING">Upcoming</option>
                  <option value="PRE_ORDER">Pre Order</option>
                </select>
              </label>
              <Input label="Quantity" value={form.totalQuantity} onChange={(value) => setForm({ ...form, totalQuantity: value })} type="number" />
            </div>
          </Section>

          <RowsSection title="Image Gallery" button="Add Image" onAdd={() => setImages([...images, { imageUrl: "" }])}>
            {images.map((image, index) => (
              <div key={index} className="flex gap-2">
                <input value={image.imageUrl} onChange={(event) => setImages(images.map((row, rowIndex) => rowIndex === index ? { imageUrl: event.target.value } : row))} className="input" />
                <button type="button" onClick={() => setImages(images.filter((_, rowIndex) => rowIndex !== index))} className="btn-danger">Remove</button>
              </div>
            ))}
          </RowsSection>

          <RowsSection title="Quick Overview" button="Add Row" onAdd={() => setOverviews([...overviews, { title: "", value: "" }])}>
            {overviews.map((row, index) => (
              <div key={index} className="grid gap-2 md:grid-cols-[1fr_1fr_auto]">
                <input value={row.title} onChange={(event) => setOverviews(overviews.map((item, rowIndex) => rowIndex === index ? { ...item, title: event.target.value } : item))} className="input" />
                <input value={row.value} onChange={(event) => setOverviews(overviews.map((item, rowIndex) => rowIndex === index ? { ...item, value: event.target.value } : item))} className="input" />
                <button type="button" onClick={() => setOverviews(overviews.filter((_, rowIndex) => rowIndex !== index))} className="btn-danger">Remove</button>
              </div>
            ))}
          </RowsSection>

          <RowsSection title="Specification" button="Add Spec" onAdd={() => setSpecifications([...specifications, { groupName: "General", specKey: "", specValue: "" }])}>
            {specifications.map((row, index) => (
              <div key={index} className="grid gap-2 md:grid-cols-[160px_1fr_1fr_auto]">
                <input value={row.groupName} onChange={(event) => setSpecifications(specifications.map((item, rowIndex) => rowIndex === index ? { ...item, groupName: event.target.value } : item))} className="input" />
                <input value={row.specKey} onChange={(event) => setSpecifications(specifications.map((item, rowIndex) => rowIndex === index ? { ...item, specKey: event.target.value } : item))} className="input" />
                <input value={row.specValue} onChange={(event) => setSpecifications(specifications.map((item, rowIndex) => rowIndex === index ? { ...item, specValue: event.target.value } : item))} className="input" />
                <button type="button" onClick={() => setSpecifications(specifications.filter((_, rowIndex) => rowIndex !== index))} className="btn-danger">Remove</button>
              </div>
            ))}
          </RowsSection>

          <RowsSection title="Builder Tagging" button="Add Tag" onAdd={() => builderEnabled && setComponentMaps([...componentMaps, { builderType: "PC", componentType: "" }])}>
            <label className="mb-4 flex items-center justify-between rounded border border-slate-200 px-3 py-2 text-sm font-bold">
              <span>Builder Enabled</span>
              <input type="checkbox" checked={builderEnabled} onChange={(event) => {
                setBuilderEnabled(event.target.checked);
                if (event.target.checked && componentMaps.length === 0) setComponentMaps([{ builderType: "PC", componentType: "" }]);
              }} className="h-5 w-5 accent-blue-600" />
            </label>
            {!builderEnabled && <p className="text-sm text-slate-500">Enable builder tagging to show this product in PC Builder or CC Camera Builder.</p>}
            {builderEnabled && componentMaps.length === 0 && <p className="text-sm text-slate-500">Tag this product for PC Builder or CC Camera Builder.</p>}
            {componentMaps.map((row, index) => (
              <div key={index} className="grid gap-2 md:grid-cols-[180px_1fr_auto]">
                <select value={row.builderType} onChange={(event) => setComponentMaps(componentMaps.map((item, rowIndex) => rowIndex === index ? { ...item, builderType: event.target.value as ComponentMap["builderType"], componentType: "" } : item))} className="input">
                  <option value="PC">PC Builder</option>
                  <option value="CC_CAMERA">CC Camera Builder</option>
                </select>
                <select value={row.componentType} onChange={(event) => setComponentMaps(componentMaps.map((item, rowIndex) => rowIndex === index ? { ...item, componentType: event.target.value } : item))} className="input">
                  <option value="">Select component type</option>
                  {(row.builderType === "PC" ? pcComponentOptions : ccComponentOptions).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                </select>
                <button type="button" onClick={() => setComponentMaps(componentMaps.filter((_, rowIndex) => rowIndex !== index))} className="btn-danger">Remove</button>
              </div>
            ))}
          </RowsSection>

          <RowsSection title="Compatibility Fields" button="Add Field" onAdd={() => setSpecMeta([...specMeta, { key: "", value: "" }])}>
            {specMeta.map((row, index) => (
              <div key={index} className="grid gap-2 md:grid-cols-[1fr_1fr_auto]">
                <select value={row.key} onChange={(event) => setSpecMeta(specMeta.map((item, rowIndex) => rowIndex === index ? { ...item, key: event.target.value } : item))} className="input">
                  <option value="">Select key</option>
                  {compatibilityMetaKeys.map((key) => <option key={key} value={key}>{key}</option>)}
                </select>
                <input value={row.value} onChange={(event) => setSpecMeta(specMeta.map((item, rowIndex) => rowIndex === index ? { ...item, value: event.target.value } : item))} className="input" />
                <button type="button" onClick={() => setSpecMeta(specMeta.filter((_, rowIndex) => rowIndex !== index))} className="btn-danger">Remove</button>
              </div>
            ))}
          </RowsSection>

          <Section title="Description & SEO">
            <textarea value={form.shortDescription} onChange={(event) => setForm({ ...form, shortDescription: event.target.value })} className="input mb-3" rows={3} placeholder="Short description" />
            <textarea value={form.fullDescription} onChange={(event) => setForm({ ...form, fullDescription: event.target.value })} className="input mb-3" rows={5} placeholder="Description" />
            <textarea value={form.warranty} onChange={(event) => setForm({ ...form, warranty: event.target.value })} className="input mb-3" rows={3} placeholder="Warranty" />
            <div className="grid gap-3 md:grid-cols-2">
              <Input label="SEO Title" value={form.seoTitle} onChange={(value) => setForm({ ...form, seoTitle: value })} />
              <Input label="SEO Description" value={form.seoDescription} onChange={(value) => setForm({ ...form, seoDescription: value })} />
            </div>
          </Section>
        </div>

        <aside className="space-y-6 lg:sticky lg:top-4 lg:self-start">
          <Section title="Publish">
            <label className="block">
              <span className="label">Status</span>
              <select value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })} className="input">
                <option value="ACTIVE">Active</option>
                <option value="INACTIVE">Inactive</option>
                <option value="DRAFT">Draft</option>
              </select>
            </label>
            <Toggle label="Featured Product" checked={form.isFeatured} onChange={(checked) => setForm({ ...form, isFeatured: checked })} />
            <Toggle label="Offer Enabled" checked={form.isOffer} onChange={(checked) => setForm({ ...form, isOffer: checked })} />
            <Toggle label="New Arrival" checked={form.isNewArrival} onChange={(checked) => setForm({ ...form, isNewArrival: checked })} />
            <Toggle label="Compare Enabled" checked={form.isCompareEnabled} onChange={(checked) => setForm({ ...form, isCompareEnabled: checked })} />
            <Toggle label="Wishlist Enabled" checked={form.isWishlistEnabled} onChange={(checked) => setForm({ ...form, isWishlistEnabled: checked })} />
            <button disabled={saving} type="submit" className="mt-4 w-full rounded bg-blue-600 px-4 py-3 text-sm font-black uppercase tracking-wide text-white hover:bg-blue-700 disabled:bg-blue-300">
              {saving ? "Saving..." : "Update Product"}
            </button>
          </Section>

          <Section title="Branch Availability">
            <div className="max-h-[620px] space-y-3 overflow-auto pr-1">
              {branches.map((branch) => {
                const stock = branchStocks[branch.id];
                if (!stock) return null;
                return (
                  <div key={branch.id} className="rounded border border-slate-200 p-3">
                    <div className="mb-2 font-bold">{branch.name}</div>
                    <div className="grid grid-cols-[1fr_88px] gap-2">
                      <select value={stock.availabilityStatus} onChange={(event) => setBranchStocks({ ...branchStocks, [branch.id]: { ...stock, availabilityStatus: event.target.value as StockRow["availabilityStatus"] } })} className="input">
                        <option value="AVAILABLE">Available</option>
                        <option value="OUT_OF_STOCK">Out of Stock</option>
                        <option value="READY_STOCK">Ready Stock</option>
                        <option value="PRE_ORDER">Pre Order</option>
                        <option value="UPCOMING">Upcoming</option>
                      </select>
                      <input type="number" min="0" value={stock.quantity} onChange={(event) => setBranchStocks({ ...branchStocks, [branch.id]: { ...stock, quantity: Number(event.target.value) } })} className="input" />
                    </div>
                  </div>
                );
              })}
            </div>
          </Section>
        </aside>
      </form>

      <style jsx global>{`
        .label { margin-bottom: 0.375rem; display: block; font-size: 0.75rem; font-weight: 900; text-transform: uppercase; letter-spacing: 0.025em; color: rgb(100 116 139); }
        .input { width: 100%; border-radius: 0.375rem; border: 1px solid rgb(203 213 225); background: white; padding: 0.625rem 0.75rem; font-size: 0.875rem; outline: none; }
        .input:focus { border-color: rgb(37 99 235); box-shadow: 0 0 0 3px rgb(37 99 235 / 0.12); }
        .btn-danger { border-radius: 0.375rem; border: 1px solid rgb(252 165 165); color: rgb(185 28 28); padding: 0.55rem 0.8rem; font-size: 0.8rem; font-weight: 800; }
      `}</style>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5">
      <h2 className="mb-4 text-lg font-black">{title}</h2>
      {children}
    </section>
  );
}

function RowsSection({ title, button, onAdd, children }: { title: string; button: string; onAdd: () => void; children: React.ReactNode }) {
  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-lg font-black">{title}</h2>
        <button type="button" onClick={onAdd} className="rounded border border-slate-300 px-3 py-2 text-sm font-black">{button}</button>
      </div>
      <div className="space-y-3">{children}</div>
    </section>
  );
}

function Input({ label, value, onChange, type = "text", required = false }: { label: string; value: string; onChange: (value: string) => void; type?: string; required?: boolean }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      <input required={required} type={type} value={value} onChange={(event) => onChange(event.target.value)} className="input" />
    </label>
  );
}

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (checked: boolean) => void }) {
  return (
    <label className="mt-3 flex items-center justify-between rounded border border-slate-200 px-3 py-2 text-sm font-bold">
      <span>{label}</span>
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} className="h-5 w-5 accent-blue-600" />
    </label>
  );
}
