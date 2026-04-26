"use client";

import { useEffect, useMemo, useState } from "react";
import { useDispatch } from "react-redux";
import api from "../lib/axios";
import { addToCart } from "../redux/cartSlice";

type BuilderType = "PC" | "CC_CAMERA";

type BuilderComponent = {
  id: string;
  name: string;
  slug: string;
  isRequired: boolean;
  allowMultiple: boolean;
};

type Product = {
  id: string;
  name: string;
  sku: string;
  price: number;
  imageUrl?: string | null;
  shortDescription?: string | null;
  specMeta?: { key: string; value: string }[];
  images?: { imageUrl: string }[];
};

type SelectedMap = Record<string, Product[]>;

const getImageUrl = (url?: string | null) => {
  if (!url) return "https://via.placeholder.com/120?text=No+Image";
  if (url.startsWith("http")) return url;
  const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
  return `${baseUrl.replace(/\/$/, "")}${url.startsWith("/") ? url : `/${url}`}`;
};

export default function SystemBuilder({ type, title, subtitle }: { type: BuilderType; title: string; subtitle: string }) {
  const dispatch = useDispatch();
  const [components, setComponents] = useState<BuilderComponent[]>([]);
  const [selected, setSelected] = useState<SelectedMap>({});
  const [openComponent, setOpenComponent] = useState<BuilderComponent | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState("");
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());
  const [validation, setValidation] = useState({ valid: false, warnings: [] as string[], totalPrice: 0, totalPower: 0 });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const loadComponents = async () => {
      const response = await api.get("/builder/components", { params: { type } });
      setComponents(response.data);
    };
    loadComponents();
  }, [type]);

  const selectedItems = useMemo(
    () => Object.entries(selected).flatMap(([componentType, items]) => items.map((product) => ({ componentType, productId: product.id }))),
    [selected]
  );

  useEffect(() => {
    const validate = async () => {
      try {
        const response = await api.post("/builder/validate", { type, items: selectedItems });
        setValidation(response.data);
      } catch {
        setValidation({ valid: false, warnings: ["Could not validate this build."], totalPrice: 0, totalPower: 0 });
      }
    };
    validate();
  }, [type, selectedItems]);

  const openPicker = async (component: BuilderComponent) => {
    setOpenComponent(component);
    setSearch("");
    setLoadingProducts(true);
    try {
      const response = await api.get(`/builder/products/${component.slug}`, { params: { type } });
      setProducts(response.data);
    } finally {
      setLoadingProducts(false);
    }
  };

  const searchProducts = async () => {
    if (!openComponent) return;
    setLoadingProducts(true);
    try {
      const response = await api.get(`/builder/products/${openComponent.slug}`, { params: { type, search } });
      setProducts(response.data);
    } finally {
      setLoadingProducts(false);
    }
  };

  const selectProduct = (product: Product) => {
    if (!openComponent) return;
    setSelected((current) => {
      const currentItems = current[openComponent.slug] ?? [];
      return {
        ...current,
        [openComponent.slug]: openComponent.allowMultiple ? [...currentItems, product] : [product],
      };
    });
    setOpenComponent(null);
  };

  const removeProduct = (componentSlug: string, productId: string) => {
    setSelected((current) => ({
      ...current,
      [componentSlug]: (current[componentSlug] ?? []).filter((product) => product.id !== productId),
    }));
  };

  const addAllToCart = () => {
    Object.values(selected).flat().forEach((product) => {
      dispatch(addToCart({
        id: product.id,
        name: product.name,
        shortDescription: product.shortDescription ?? null,
        price: product.price,
        imageUrl: product.imageUrl ?? product.images?.[0]?.imageUrl ?? null,
      }));
    });
  };

  const saveBuild = async () => {
    setSaving(true);
    try {
      const response = await api.post("/builder/save", { type, items: selectedItems });
      await navigator.clipboard?.writeText(`${window.location.origin}/${type === "PC" ? "pc-builder" : "cc-camera-builder"}?share=${response.data.shareCode}`);
      alert("Build saved. Share link copied if browser permission allowed.");
    } catch (error: any) {
      const warnings = error.response?.data?.warnings || error.response?.data?.message?.warnings;
      alert(Array.isArray(warnings) ? warnings.join("\n") : "Build could not be saved. Please fix required components and compatibility warnings.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-950">
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-6">
          <p className="text-xs font-black uppercase tracking-widest text-blue-600">System Builder</p>
          <h1 className="text-3xl font-black">{title}</h1>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">{subtitle}</p>
        </div>
      </div>

      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-3">
          {components.map((component) => {
            const items = selected[component.slug] ?? [];
            const isCollapsed = collapsed.has(component.slug);
            return (
              <section key={component.id} className={`rounded-lg border bg-white ${items.length ? "border-blue-300" : "border-slate-200"}`}>
                <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                  <button
                    onClick={() => setCollapsed((current) => {
                      const next = new Set(current);
                      if (next.has(component.slug)) next.delete(component.slug);
                      else next.add(component.slug);
                      return next;
                    })}
                    className="flex items-center gap-3 text-left"
                  >
                    <span className="flex h-7 w-7 items-center justify-center rounded border border-slate-300 text-sm font-black">{isCollapsed ? "+" : "-"}</span>
                    <span>
                      <span className="font-black">{component.name}</span>
                      {component.isRequired && <span className="ml-2 rounded bg-red-100 px-2 py-0.5 text-xs font-black text-red-700">Required</span>}
                    </span>
                  </button>
                  <button onClick={() => openPicker(component)} className="rounded bg-blue-600 px-4 py-2 text-sm font-black text-white hover:bg-blue-700">
                    {items.length ? "Change" : "Select"}
                  </button>
                </div>
                {!isCollapsed && (
                  <div className="border-t border-slate-100 p-4">
                    {items.length === 0 ? (
                      <p className="text-sm text-slate-500">No product selected.</p>
                    ) : (
                      <div className="space-y-3">
                        {items.map((product) => (
                          <div key={product.id} className="grid gap-3 rounded border border-slate-200 bg-slate-50 p-3 sm:grid-cols-[64px_1fr_auto] sm:items-center">
                            <img src={getImageUrl(product.imageUrl ?? product.images?.[0]?.imageUrl)} alt={product.name} className="h-16 w-16 rounded bg-white object-contain p-1" />
                            <div>
                              <div className="font-bold">{product.name}</div>
                              <div className="mt-1 text-sm font-black text-blue-700">Tk {product.price.toLocaleString()}</div>
                            </div>
                            <button onClick={() => removeProduct(component.slug, product.id)} className="rounded border border-red-200 px-3 py-2 text-sm font-black text-red-600 hover:bg-red-50">Remove</button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </section>
            );
          })}
        </div>

        <aside className="space-y-4 lg:sticky lg:top-4 lg:self-start">
          <section className="rounded-lg border border-slate-200 bg-white p-5">
            <h2 className="text-lg font-black">Build Summary</h2>
            <div className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between"><span>Total Price</span><span className="font-black text-blue-700">Tk {validation.totalPrice.toLocaleString()}</span></div>
              <div className="flex justify-between"><span>Estimated Power</span><span className="font-black">{validation.totalPower}W</span></div>
              <div className="flex justify-between"><span>Selected Items</span><span className="font-black">{selectedItems.length}</span></div>
            </div>
            {validation.warnings.length > 0 && (
              <div className="mt-4 rounded border border-amber-200 bg-amber-50 p-3">
                <div className="mb-2 text-sm font-black text-amber-800">Compatibility Warnings</div>
                <ul className="list-disc space-y-1 pl-5 text-sm text-amber-800">
                  {validation.warnings.map((warning) => <li key={warning}>{warning}</li>)}
                </ul>
              </div>
            )}
            <div className="mt-4 grid gap-2">
              <button disabled={!validation.valid || selectedItems.length === 0} onClick={addAllToCart} className="rounded bg-blue-600 px-4 py-3 text-sm font-black text-white hover:bg-blue-700 disabled:bg-blue-300">Add All to Cart</button>
              <button disabled={saving || selectedItems.length === 0} onClick={saveBuild} className="rounded border border-slate-300 px-4 py-3 text-sm font-black hover:bg-slate-100">{saving ? "Saving..." : "Save / Share Build"}</button>
              <button onClick={() => window.print()} className="rounded border border-slate-300 px-4 py-3 text-sm font-black hover:bg-slate-100">Print Build</button>
            </div>
          </section>
        </aside>
      </div>

      {openComponent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="max-h-[86vh] w-full max-w-4xl overflow-hidden rounded-lg bg-white shadow-2xl">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
              <h2 className="text-lg font-black">Select {openComponent.name}</h2>
              <button onClick={() => setOpenComponent(null)} className="rounded border border-slate-300 px-3 py-1 font-black">Close</button>
            </div>
            <div className="border-b border-slate-200 p-4">
              <div className="flex gap-2">
                <input value={search} onChange={(event) => setSearch(event.target.value)} onKeyDown={(event) => event.key === "Enter" && searchProducts()} className="w-full rounded border border-slate-300 px-3 py-2 text-sm" placeholder="Search product name or SKU" />
                <button onClick={searchProducts} className="rounded bg-slate-900 px-4 py-2 text-sm font-black text-white">Search</button>
              </div>
            </div>
            <div className="max-h-[60vh] overflow-auto p-4">
              {loadingProducts ? (
                <p className="py-10 text-center text-slate-500">Loading products...</p>
              ) : products.length === 0 ? (
                <p className="py-10 text-center text-slate-500">No tagged products found for this component.</p>
              ) : (
                <div className="grid gap-3">
                  {products.map((product) => (
                    <div key={product.id} className="grid gap-3 rounded border border-slate-200 p-3 sm:grid-cols-[72px_1fr_auto] sm:items-center">
                      <img src={getImageUrl(product.imageUrl ?? product.images?.[0]?.imageUrl)} alt={product.name} className="h-18 w-18 rounded bg-slate-50 object-contain p-1" />
                      <div>
                        <div className="font-bold">{product.name}</div>
                        <div className="mt-1 text-xs text-slate-500">{product.sku}</div>
                        <div className="mt-2 flex flex-wrap gap-1">
                          {(product.specMeta ?? []).slice(0, 5).map((meta) => (
                            <span key={`${meta.key}-${meta.value}`} className="rounded bg-slate-100 px-2 py-1 text-xs font-bold text-slate-600">{meta.key}: {meta.value}</span>
                          ))}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="mb-2 font-black text-blue-700">Tk {product.price.toLocaleString()}</div>
                        <button onClick={() => selectProduct(product)} className="rounded bg-blue-600 px-4 py-2 text-sm font-black text-white hover:bg-blue-700">Select</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
