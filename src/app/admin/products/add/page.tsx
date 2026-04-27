"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import api from "../../../../lib/axios";

type Category = {
  id: string;
  name: string;
  slug: string;
  level: number;
  parentId?: string | null;
  children?: Category[];
};

type Branch = {
  id: string;
  name: string;
  slug: string;
};

type KeyValue = {
  title: string;
  value: string;
};

type Specification = {
  groupName: string;
  specKey: string;
  specValue: string;
};

type BranchStock = {
  branchId: string;
  availabilityStatus: "AVAILABLE" | "OUT_OF_STOCK" | "READY_STOCK" | "PRE_ORDER" | "UPCOMING";
  quantity: number;
  note: string;
};

type ComponentMap = {
  builderType: "PC" | "CC_CAMERA";
  componentType: string;
};

type SpecMeta = {
  key: string;
  value: string;
};

const emptyOverview: KeyValue = { title: "", value: "" };
const emptySpec: Specification = { groupName: "General", specKey: "", specValue: "" };
const emptyMeta: SpecMeta = { key: "", value: "" };

const pcComponentOptions = [
  ["cpu", "CPU"],
  ["motherboard", "Motherboard"],
  ["ram", "RAM"],
  ["ssd", "SSD"],
  ["hdd", "HDD"],
  ["casing", "Casing"],
  ["keyboard", "Keyboard"],
  ["mouse", "Mouse"],
  ["monitor", "Monitor"],
  ["cpu-cooler", "CPU Cooler"],
  ["graphics-card", "Graphics Card"],
  ["power-supply", "Power Supply"],
  ["casing-fan", "Casing Fan"],
  ["ups", "UPS"],
  ["optical-device", "Optical Device"],
  ["accessories", "Accessories"],
  ["other-component", "Other Component"],
];

const ccComponentOptions = [
  ["camera", "Camera"],
  ["recorder", "DVR/NVR Recorder"],
  ["storage", "Storage"],
  ["power-source", "Power Source"],
  ["connector", "Connector"],
  ["cable", "Cable"],
  ["display", "Display"],
  ["keyboard", "Keyboard"],
  ["router", "Router"],
  ["other-component", "Other Component"],
];

const compatibilityMetaKeys = [
  "cpu_socket",
  "motherboard_socket",
  "ram_type",
  "motherboard_ram_type",
  "psu_watt",
  "gpu_power_requirement",
  "power_watt",
  "form_factor",
  "storage_interface",
  "camera_type",
  "recorder_type",
  "channel_support",
  "storage_support",
  "cable_type",
  "power_type",
];

const slugify = (value: string) =>
  value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)+/g, "");

const flattenCategories = (categories: Category[], depth = 0): (Category & { depth: number })[] =>
  categories.flatMap((category) => [
    { ...category, depth },
    ...flattenCategories(category.children ?? [], depth + 1),
  ]);

const findCategoryPath = (categories: Category[], targetId: string, parents: string[] = []): string[] | null => {
  for (const category of categories) {
    const nextPath = [...parents, category.id];
    if (category.id === targetId) return nextPath;
    const childPath = findCategoryPath(category.children ?? [], targetId, nextPath);
    if (childPath) return childPath;
  }
  return null;
};

export default function AddProductPage() {
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [categoryPath, setCategoryPath] = useState<string[]>(["", "", "", ""]);
  const [treeSearch, setTreeSearch] = useState("");
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  const [images, setImages] = useState<string[]>([""]);
  const [overviews, setOverviews] = useState<KeyValue[]>([
    { title: "Processor Type", value: "" },
    { title: "RAM", value: "" },
    { title: "Storage", value: "" },
    { title: "Display Size", value: "" },
    { title: "Color", value: "" },
  ]);
  const [specifications, setSpecifications] = useState<Specification[]>([emptySpec]);
  const [builderEnabled, setBuilderEnabled] = useState(false);
  const [componentMaps, setComponentMaps] = useState<ComponentMap[]>([]);
  const [specMeta, setSpecMeta] = useState<SpecMeta[]>([
    { key: "power_watt", value: "" },
  ]);
  const [branchStocks, setBranchStocks] = useState<Record<string, BranchStock>>({});
  const [formData, setFormData] = useState({
    name: "",
    slug: "",
    sku: "",
    productBadge: "New Arrival",
    specialPrice: "",
    regularPrice: "",
    offerPrice: "",
    discountText: "",
    emiPrice: "",
    stockStatus: "IN_STOCK",
    totalQuantity: "0",
    shortDescription: "",
    fullDescription: "",
    warranty: "",
    seoTitle: "",
    seoDescription: "",
    status: "DRAFT",
    isFeatured: false,
    isOffer: false,
    isNewArrival: true,
    isCompareEnabled: true,
    isWishlistEnabled: true,
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [categoryResponse, branchResponse] = await Promise.all([
          api.get("/categories/tree"),
          api.get("/branches"),
        ]);
        setCategories(categoryResponse.data);
        setBranches(branchResponse.data);
        setExpandedIds(new Set(categoryResponse.data.map((category: Category) => category.id)));
        setBranchStocks(
          Object.fromEntries(
            branchResponse.data.map((branch: Branch) => [
              branch.id,
              { branchId: branch.id, availabilityStatus: "OUT_OF_STOCK", quantity: 0, note: "" },
            ])
          )
        );
      } catch (error) {
        console.error("Failed to load catalog data", error);
      }
    };
    fetchData();
  }, []);

  const flatCategories = useMemo(() => flattenCategories(categories), [categories]);
  const finalCategoryId = [...categoryPath].reverse().find(Boolean) ?? "";

  const levelOptions = useMemo(() => {
    const first = categories;
    const second = first.find((item) => item.id === categoryPath[0])?.children ?? [];
    const third = second.find((item) => item.id === categoryPath[1])?.children ?? [];
    const fourth = third.find((item) => item.id === categoryPath[2])?.children ?? [];
    return [first, second, third, fourth];
  }, [categories, categoryPath]);

  const filteredTree = useMemo(() => {
    if (!treeSearch.trim()) return flatCategories;
    return flatCategories.filter((category) =>
      category.name.toLowerCase().includes(treeSearch.trim().toLowerCase())
    );
  }, [flatCategories, treeSearch]);

  const handleBasicChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const target = event.target;
    const value = target.type === "checkbox" ? (target as HTMLInputElement).checked : target.value;

    setFormData((current) => ({
      ...current,
      [target.name]: value,
      ...(target.name === "name" ? { slug: slugify(String(value)) } : {}),
      ...(target.name === "name" && !current.seoTitle ? { seoTitle: String(value) } : {}),
    }));
  };

  const selectCategoryLevel = (index: number, value: string) => {
    setCategoryPath((current) => {
      const next = [...current];
      next[index] = value;
      for (let position = index + 1; position < next.length; position += 1) {
        next[position] = "";
      }
      return next;
    });
  };

  const selectCategoryFromTree = (categoryId: string) => {
    const nextPath = findCategoryPath(categories, categoryId) ?? [categoryId];
    setCategoryPath([...nextPath, "", "", "", ""].slice(0, 4));
  };

  const renderCategoryTree = (items: Category[], depth = 0) =>
    items.map((category) => {
      const hasChildren = Boolean(category.children?.length);
      const isExpanded = expandedIds.has(category.id);

      return (
        <div key={category.id}>
          <div className={`mb-1 flex items-center rounded hover:bg-blue-50 ${finalCategoryId === category.id ? "bg-blue-100 text-blue-700" : "text-slate-700"}`}>
            <button
              type="button"
              onClick={() => hasChildren && setExpandedIds((current) => {
                const next = new Set(current);
                if (next.has(category.id)) next.delete(category.id);
                else next.add(category.id);
                return next;
              })}
              className="h-8 w-8 shrink-0 text-xs font-black"
              style={{ marginLeft: depth * 18 }}
            >
              {hasChildren ? (isExpanded ? "-" : "+") : ""}
            </button>
            <button
              type="button"
              onClick={() => selectCategoryFromTree(category.id)}
              className="flex flex-1 items-center justify-between px-2 py-2 text-left text-sm"
            >
              <span>{category.name}</span>
              <span className="text-xs text-slate-400">L{depth + 1}</span>
            </button>
          </div>
          {hasChildren && isExpanded && renderCategoryTree(category.children ?? [], depth + 1)}
        </div>
      );
    });

  const submitProduct = async (event: React.FormEvent) => {
    event.preventDefault();
    const imagePayload = images.map((image) => image.trim()).filter(Boolean);

    if (!finalCategoryId) return alert("Please select a category.");
    if (!imagePayload.length) return alert("Please add at least one product image.");
    if (!formData.specialPrice && !formData.regularPrice) return alert("Please add a price.");
    if (formData.isOffer && !formData.offerPrice) return alert("Please add an offer price or disable the offer.");

    setLoading(true);
    try {
      await api.post("/products", {
        name: formData.name,
        slug: formData.slug,
        sku: formData.sku,
        categoryId: finalCategoryId,
        productBadge: formData.productBadge,
        specialPrice: formData.specialPrice ? Number(formData.specialPrice) : undefined,
        regularPrice: formData.regularPrice ? Number(formData.regularPrice) : undefined,
        offerPrice: formData.offerPrice ? Number(formData.offerPrice) : undefined,
        discountText: formData.discountText,
        emiPrice: formData.emiPrice,
        stockStatus: formData.stockStatus,
        totalQuantity: Number(formData.totalQuantity || 0),
        shortDescription: formData.shortDescription,
        fullDescription: formData.fullDescription,
        warranty: formData.warranty,
        seoTitle: formData.seoTitle,
        seoDescription: formData.seoDescription,
        status: formData.status,
        isFeatured: formData.isFeatured,
        isOffer: formData.isOffer,
        isNewArrival: formData.isNewArrival,
        isCompareEnabled: formData.isCompareEnabled,
        isWishlistEnabled: formData.isWishlistEnabled,
        images: imagePayload.map((imageUrl, index) => ({ imageUrl, sortOrder: index, isPrimary: index === 0 })),
        overviews: overviews
          .filter((item) => item.title.trim() && item.value.trim())
          .map((item, index) => ({ ...item, sortOrder: index })),
        specifications: specifications
          .filter((item) => item.specKey.trim() && item.specValue.trim())
          .map((item, index) => ({ ...item, sortOrder: index })),
        componentMaps: builderEnabled ? componentMaps.filter((item) => item.componentType) : [],
        specMeta: builderEnabled ? specMeta.filter((item) => item.key.trim() && item.value.trim()) : [],
        branchStocks: Object.values(branchStocks).filter(
          (stock) => stock.availabilityStatus !== "OUT_OF_STOCK" || stock.quantity > 0 || stock.note
        ),
      });

      alert("Product uploaded successfully.");
    } catch (error: any) {
      console.error("Upload error:", error);
      alert(error.response?.data?.message || "Failed to upload product.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-950">
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-blue-600">Admin Dashboard</p>
            <h1 className="text-2xl font-black">Product Upload</h1>
          </div>
          <div className="flex gap-2 text-sm font-bold">
            <Link href="/admin" className="rounded border border-slate-300 px-3 py-2 hover:bg-slate-100">Dashboard</Link>
            <Link href="/admin/products" className="rounded border border-slate-300 px-3 py-2 hover:bg-slate-100">Products</Link>
            <Link href="/admin/categories" className="rounded border border-slate-300 px-3 py-2 hover:bg-slate-100">Categories</Link>
          </div>
        </div>
      </div>

      <form onSubmit={submitProduct} className="mx-auto grid max-w-7xl gap-6 px-4 py-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <section className="rounded-lg border border-slate-200 bg-white p-5">
            <h2 className="mb-4 text-lg font-black">Product Details</h2>
            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Product Name *">
                <input name="name" required value={formData.name} onChange={handleBasicChange} className="input" placeholder="Acer Aspire 15 AS15-42..." />
              </Field>
              <Field label="Product ID / SKU *">
                <input name="sku" required value={formData.sku} onChange={handleBasicChange} className="input" placeholder="ACER-AS15-42-R3" />
              </Field>
              <Field label="Slug *">
                <input name="slug" required value={formData.slug} onChange={handleBasicChange} className="input" />
              </Field>
              <Field label="Product Badge">
                <select name="productBadge" value={formData.productBadge} onChange={handleBasicChange} className="input">
                  <option>New Arrival</option>
                  <option>Discount</option>
                  <option>Featured</option>
                  <option>Best Seller</option>
                </select>
              </Field>
            </div>
          </section>

          <section className="rounded-lg border border-slate-200 bg-white p-5">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="text-lg font-black">Builder Tagging</h2>
              <button type="button" disabled={!builderEnabled} onClick={() => setComponentMaps((current) => [...current, { builderType: "PC", componentType: "" }])} className="btn-secondary disabled:opacity-50">Add Tag</button>
            </div>
            <label className="mb-4 flex items-center justify-between rounded border border-slate-200 px-3 py-2 text-sm font-bold">
              <span>Builder Enabled</span>
              <input type="checkbox" checked={builderEnabled} onChange={(event) => {
                setBuilderEnabled(event.target.checked);
                if (event.target.checked && componentMaps.length === 0) setComponentMaps([{ builderType: "PC", componentType: "" }]);
              }} className="h-5 w-5 accent-blue-600" />
            </label>
            <div className="space-y-3">
              {!builderEnabled && <p className="text-sm text-slate-500">Enable builder tagging to show this product in PC Builder or CC Camera Builder.</p>}
              {builderEnabled && componentMaps.length === 0 && <p className="text-sm text-slate-500">Tag this product for PC Builder or CC Camera Builder.</p>}
              {componentMaps.map((item, index) => (
                <div key={index} className="grid gap-2 md:grid-cols-[180px_1fr_auto]">
                  <select value={item.builderType} onChange={(event) => setComponentMaps((current) => current.map((row, rowIndex) => rowIndex === index ? { ...row, builderType: event.target.value as ComponentMap["builderType"], componentType: "" } : row))} className="input">
                    <option value="PC">PC Builder</option>
                    <option value="CC_CAMERA">CC Camera Builder</option>
                  </select>
                  <select value={item.componentType} onChange={(event) => setComponentMaps((current) => current.map((row, rowIndex) => rowIndex === index ? { ...row, componentType: event.target.value } : row))} className="input">
                    <option value="">Select component type</option>
                    {(item.builderType === "PC" ? pcComponentOptions : ccComponentOptions).map(([value, label]) => (
                      <option key={value} value={value}>{label}</option>
                    ))}
                  </select>
                  <button type="button" onClick={() => setComponentMaps((current) => current.filter((_, rowIndex) => rowIndex !== index))} className="btn-danger">Remove</button>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-lg border border-slate-200 bg-white p-5">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="text-lg font-black">Compatibility Fields</h2>
              <button type="button" disabled={!builderEnabled} onClick={() => setSpecMeta((current) => [...current, emptyMeta])} className="btn-secondary disabled:opacity-50">Add Field</button>
            </div>
            <div className="space-y-3">
              {specMeta.map((item, index) => (
                <div key={index} className="grid gap-2 md:grid-cols-[1fr_1fr_auto]">
                  <select value={item.key} onChange={(event) => setSpecMeta((current) => current.map((row, rowIndex) => rowIndex === index ? { ...row, key: event.target.value } : row))} className="input">
                    <option value="">Select key</option>
                    {compatibilityMetaKeys.map((key) => <option key={key} value={key}>{key}</option>)}
                  </select>
                  <input value={item.value} onChange={(event) => setSpecMeta((current) => current.map((row, rowIndex) => rowIndex === index ? { ...row, value: event.target.value } : row))} className="input" placeholder="AM5, DDR5, ATX, 650" />
                  <button type="button" onClick={() => setSpecMeta((current) => current.filter((_, rowIndex) => rowIndex !== index))} className="btn-danger">Remove</button>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-lg border border-slate-200 bg-white p-5">
            <h2 className="mb-4 text-lg font-black">Category</h2>
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              {["Main Category *", "Sub Category", "Child Category", "Brand / Type"].map((label, index) => (
                <Field key={label} label={label}>
                  <select
                    value={categoryPath[index]}
                    onChange={(event) => selectCategoryLevel(index, event.target.value)}
                    required={index === 0}
                    disabled={index > 0 && !categoryPath[index - 1]}
                    className="input"
                  >
                    <option value="">Select</option>
                    {levelOptions[index].map((category) => (
                      <option key={category.id} value={category.id}>{category.name}</option>
                    ))}
                  </select>
                </Field>
              ))}
            </div>
            <div className="mt-5 rounded border border-slate-200 bg-slate-50 p-4">
              <input
                value={treeSearch}
                onChange={(event) => setTreeSearch(event.target.value)}
                className="input mb-3 bg-white"
                placeholder="Search category"
              />
              <div className="max-h-72 overflow-auto rounded border border-slate-200 bg-white p-2">
                {treeSearch.trim()
                  ? filteredTree.map((category) => (
                    <button
                      key={category.id}
                      type="button"
                      onClick={() => selectCategoryFromTree(category.id)}
                      className={`mb-1 flex w-full items-center justify-between rounded px-3 py-2 text-left text-sm hover:bg-blue-50 ${finalCategoryId === category.id ? "bg-blue-100 text-blue-700" : "text-slate-700"}`}
                      style={{ paddingLeft: 12 + category.depth * 18 }}
                    >
                      <span>{category.name}</span>
                      <span className="text-xs text-slate-400">L{category.depth + 1}</span>
                    </button>
                  ))
                  : renderCategoryTree(categories)}
              </div>
            </div>
          </section>

          <section className="rounded-lg border border-slate-200 bg-white p-5">
            <h2 className="mb-4 text-lg font-black">Price & Stock</h2>
            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Special Price *">
                <input name="specialPrice" type="number" min="0" value={formData.specialPrice} onChange={handleBasicChange} className="input" placeholder="56500" />
              </Field>
              <Field label="Regular Price">
                <input name="regularPrice" type="number" min="0" value={formData.regularPrice} onChange={handleBasicChange} className="input" placeholder="61300" />
              </Field>
              <Field label="Offer Price">
                <input name="offerPrice" type="number" min="0" value={formData.offerPrice} onChange={handleBasicChange} className="input" placeholder="54500" />
              </Field>
              <Field label="Discount Text">
                <input name="discountText" value={formData.discountText} onChange={handleBasicChange} className="input" placeholder="Save Extra Tk 1,000 on online order" />
              </Field>
              <Field label="EMI Price / Monthly Installment">
                <input name="emiPrice" value={formData.emiPrice} onChange={handleBasicChange} className="input" placeholder="Tk 4,708/month" />
              </Field>
              <Field label="Stock Status *">
                <select name="stockStatus" value={formData.stockStatus} onChange={handleBasicChange} className="input" required>
                  <option value="IN_STOCK">In Stock</option>
                  <option value="OUT_OF_STOCK">Out of Stock</option>
                  <option value="UPCOMING">Upcoming</option>
                  <option value="PRE_ORDER">Pre Order</option>
                </select>
              </Field>
              <Field label="Quantity *">
                <input name="totalQuantity" type="number" min="0" required value={formData.totalQuantity} onChange={handleBasicChange} className="input" />
              </Field>
            </div>
          </section>

          <section className="rounded-lg border border-slate-200 bg-white p-5">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="text-lg font-black">Image Gallery *</h2>
              <button type="button" onClick={() => setImages((current) => [...current, ""])} className="btn-secondary">Add Image</button>
            </div>
            <div className="space-y-3">
              {images.map((image, index) => (
                <div key={index} className="flex gap-2">
                  <input value={image} onChange={(event) => setImages((current) => current.map((item, itemIndex) => itemIndex === index ? event.target.value : item))} className="input" placeholder="https://example.com/product.jpg" />
                  <button type="button" onClick={() => setImages((current) => current.filter((_, itemIndex) => itemIndex !== index))} className="btn-danger">Remove</button>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-lg border border-slate-200 bg-white p-5">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="text-lg font-black">Quick Overview</h2>
              <button type="button" onClick={() => setOverviews((current) => [...current, emptyOverview])} className="btn-secondary">Add Row</button>
            </div>
            <div className="space-y-3">
              {overviews.map((item, index) => (
                <div key={index} className="grid gap-2 md:grid-cols-[1fr_1fr_auto]">
                  <input value={item.title} onChange={(event) => setOverviews((current) => current.map((row, rowIndex) => rowIndex === index ? { ...row, title: event.target.value } : row))} className="input" placeholder="Processor Type" />
                  <input value={item.value} onChange={(event) => setOverviews((current) => current.map((row, rowIndex) => rowIndex === index ? { ...row, value: event.target.value } : row))} className="input" placeholder="Ryzen 3" />
                  <button type="button" onClick={() => setOverviews((current) => current.filter((_, rowIndex) => rowIndex !== index))} className="btn-danger">Remove</button>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-lg border border-slate-200 bg-white p-5">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="text-lg font-black">Full Specification</h2>
              <button type="button" onClick={() => setSpecifications((current) => [...current, emptySpec])} className="btn-secondary">Add Spec</button>
            </div>
            <div className="space-y-3">
              {specifications.map((item, index) => (
                <div key={index} className="grid gap-2 md:grid-cols-[160px_1fr_1fr_auto]">
                  <input value={item.groupName} onChange={(event) => setSpecifications((current) => current.map((row, rowIndex) => rowIndex === index ? { ...row, groupName: event.target.value } : row))} className="input" placeholder="Display" />
                  <input value={item.specKey} onChange={(event) => setSpecifications((current) => current.map((row, rowIndex) => rowIndex === index ? { ...row, specKey: event.target.value } : row))} className="input" placeholder="Resolution" />
                  <input value={item.specValue} onChange={(event) => setSpecifications((current) => current.map((row, rowIndex) => rowIndex === index ? { ...row, specValue: event.target.value } : row))} className="input" placeholder="FHD" />
                  <button type="button" onClick={() => setSpecifications((current) => current.filter((_, rowIndex) => rowIndex !== index))} className="btn-danger">Remove</button>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-lg border border-slate-200 bg-white p-5">
            <h2 className="mb-4 text-lg font-black">Description, Warranty & SEO</h2>
            <div className="grid gap-4">
              <Field label="Short Description">
                <textarea name="shortDescription" rows={3} value={formData.shortDescription} onChange={handleBasicChange} className="input" />
              </Field>
              <Field label="Description">
                <textarea name="fullDescription" rows={5} value={formData.fullDescription} onChange={handleBasicChange} className="input" />
              </Field>
              <Field label="Warranty Info">
                <textarea name="warranty" rows={3} value={formData.warranty} onChange={handleBasicChange} className="input" />
              </Field>
              <div className="grid gap-4 md:grid-cols-2">
                <Field label="SEO Title">
                  <input name="seoTitle" value={formData.seoTitle} onChange={handleBasicChange} className="input" />
                </Field>
                <Field label="SEO Description">
                  <input name="seoDescription" value={formData.seoDescription} onChange={handleBasicChange} className="input" />
                </Field>
              </div>
            </div>
          </section>
        </div>

        <aside className="space-y-6 lg:sticky lg:top-4 lg:self-start">
          <section className="rounded-lg border border-slate-200 bg-white p-5">
            <h2 className="mb-4 text-lg font-black">Publish</h2>
            <div className="space-y-4">
              <Field label="Product Status">
                <select name="status" value={formData.status} onChange={handleBasicChange} className="input">
                  <option value="ACTIVE">Active</option>
                  <option value="INACTIVE">Inactive</option>
                  <option value="DRAFT">Draft</option>
                </select>
              </Field>
              <Toggle label="Featured Product" checked={formData.isFeatured} name="isFeatured" onChange={handleBasicChange} />
              <Toggle label="Offer Enabled" checked={formData.isOffer} name="isOffer" onChange={handleBasicChange} />
              <Toggle label="New Arrival" checked={formData.isNewArrival} name="isNewArrival" onChange={handleBasicChange} />
              <Toggle label="Compare Enabled" checked={formData.isCompareEnabled} name="isCompareEnabled" onChange={handleBasicChange} />
              <Toggle label="Wishlist Enabled" checked={formData.isWishlistEnabled} name="isWishlistEnabled" onChange={handleBasicChange} />
              <button disabled={loading} type="submit" className="w-full rounded bg-blue-600 px-4 py-3 text-sm font-black uppercase tracking-wide text-white hover:bg-blue-700 disabled:bg-blue-300">
                {loading ? "Saving..." : "Save Product"}
              </button>
            </div>
          </section>

          <section className="rounded-lg border border-slate-200 bg-white p-5">
            <h2 className="mb-4 text-lg font-black">Branch Availability</h2>
            <div className="max-h-[600px] space-y-3 overflow-auto pr-1">
              {branches.map((branch) => {
                const stock = branchStocks[branch.id];
                if (!stock) return null;
                return (
                  <div key={branch.id} className="rounded border border-slate-200 p-3">
                    <div className="mb-2 font-bold">{branch.name}</div>
                    <div className="grid grid-cols-[1fr_88px] gap-2">
                      <select
                        value={stock.availabilityStatus}
                        onChange={(event) => setBranchStocks((current) => ({
                          ...current,
                          [branch.id]: { ...stock, availabilityStatus: event.target.value as BranchStock["availabilityStatus"] },
                        }))}
                        className="input"
                      >
                        <option value="AVAILABLE">Available</option>
                        <option value="OUT_OF_STOCK">Out of Stock</option>
                        <option value="READY_STOCK">Ready Stock</option>
                        <option value="PRE_ORDER">Pre Order</option>
                        <option value="UPCOMING">Upcoming</option>
                      </select>
                      <input
                        type="number"
                        min="0"
                        value={stock.quantity}
                        onChange={(event) => setBranchStocks((current) => ({
                          ...current,
                          [branch.id]: { ...stock, quantity: Number(event.target.value) },
                        }))}
                        className="input"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </aside>
      </form>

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
        .btn-secondary {
          border-radius: 0.375rem;
          border: 1px solid rgb(203 213 225);
          padding: 0.55rem 0.8rem;
          font-size: 0.8rem;
          font-weight: 800;
        }
        .btn-danger {
          border-radius: 0.375rem;
          border: 1px solid rgb(252 165 165);
          color: rgb(185 28 28);
          padding: 0.55rem 0.8rem;
          font-size: 0.8rem;
          font-weight: 800;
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

function Toggle({
  label,
  checked,
  name,
  onChange,
}: {
  label: string;
  checked: boolean;
  name: string;
  onChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
}) {
  return (
    <label className="flex items-center justify-between gap-3 rounded border border-slate-200 px-3 py-2 text-sm font-bold">
      <span>{label}</span>
      <input type="checkbox" name={name} checked={checked} onChange={onChange} className="h-5 w-5 accent-blue-600" />
    </label>
  );
}
