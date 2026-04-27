"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import api from "../lib/axios";
import { useDispatch } from "react-redux";
import { addToCart } from "../redux/cartSlice";

type Product = {
  id: string;
  name: string;
  sku?: string;
  shortDescription: string | null;
  productBadge?: string | null;
  price: number;
  specialPrice?: number | null;
  regularPrice?: number | null;
  offerPrice?: number | null;
  isOffer?: boolean;
  isNewArrival?: boolean;
  imageUrl: string | null;
  stockStatus?: string;
  category?: { name: string; slug: string };
  brand?: { name: string; slug: string } | null;
  componentMaps?: { builderType: "PC" | "CC_CAMERA"; componentType: string }[];
};

const apiAsset = (path: string) => {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
  return `${baseUrl.replace(/\/$/, "")}${path}`;
};

const getImageUrl = (url: string | null) => {
  if (!url) return apiAsset("/uploads/demo/accessory.svg");
  if (url.startsWith("http")) return url;
  return apiAsset(url.startsWith("/") ? url : `/${url}`);
};

const categoryCards = [
  { name: "Laptop", slug: "laptop", icon: "laptop" },
  { name: "Processor", slug: "desktop-and-server-desktop-component-processor", icon: "cpu" },
  { name: "Motherboard", slug: "desktop-and-server-desktop-component-motherboard", icon: "motherboard" },
  { name: "Monitor", slug: "monitor", icon: "monitor" },
  { name: "RAM", slug: "desktop-and-server-desktop-component-desktop-ram", icon: "ram" },
  { name: "Storage", slug: "desktop-and-server-storage", icon: "storage" },
  { name: "Graphics Card", slug: "desktop-and-server-desktop-component-graphics-card", icon: "gpu" },
  { name: "Accessories", slug: "accessories", icon: "accessories" },
];

const categoryMatches = (product: Product, categorySlug: string) => {
  const slug = product.category?.slug ?? "";
  if (!categorySlug) return true;
  if (categorySlug === "desktop-and-server-storage") return slug.includes("storage");
  return slug === categorySlug || slug.startsWith(`${categorySlug}-`);
};

const PRODUCTS_PER_PAGE = 20;

const getPaginationPages = (currentPage: number, pageCount: number) => {
  const pages = new Set([1, pageCount]);
  for (let page = currentPage - 1; page <= currentPage + 1; page += 1) {
    if (page > 1 && page < pageCount) pages.add(page);
  }

  return Array.from(pages).sort((a, b) => a - b);
};

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const dispatch = useDispatch();

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setFetchError("");
        const response = await api.get("/products", { params: { status: "ACTIVE" } });
        if (response.data.length > 0) {
          setProducts(response.data);
          return;
        }

        const fallbackResponse = await api.get("/products");
        setProducts(fallbackResponse.data);
      } catch (error) {
        console.error("Failed to fetch products:", error);
        setFetchError("Products could not load. Please confirm the backend is running on port 5000.");
      } finally {
        setLoading(false);
      }
    };

    const params = new URLSearchParams(window.location.search);
    setCategoryFilter(params.get("category") ?? "");
    fetchProducts();
  }, []);

  const setCategory = (slug: string) => {
    setCategoryFilter(slug);
    setCurrentPage(1);
    const url = slug ? `/?category=${encodeURIComponent(slug)}` : "/";
    window.history.pushState({}, "", url);
  };

  const showAllProducts = () => {
    setCategory("");
    setSearchQuery("");
    setCurrentPage(1);
    requestAnimationFrame(() => {
      document.getElementById("featured-products")?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return products.filter((product) => {
      const searchable = [
        product.name,
        product.sku,
        product.shortDescription,
        product.category?.name,
        product.category?.slug,
        product.brand?.name,
        product.brand?.slug,
        ...(product.componentMaps ?? []).flatMap((map) => [map.builderType, map.componentType]),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return searchable.includes(query) && categoryMatches(product, categoryFilter);
    });
  }, [products, searchQuery, categoryFilter]);

  const pageCount = Math.max(1, Math.ceil(filteredProducts.length / PRODUCTS_PER_PAGE));
  const safeCurrentPage = Math.min(currentPage, pageCount);
  const pageStartIndex = (safeCurrentPage - 1) * PRODUCTS_PER_PAGE;
  const paginatedProducts = useMemo(
    () => filteredProducts.slice(pageStartIndex, pageStartIndex + PRODUCTS_PER_PAGE),
    [filteredProducts, pageStartIndex],
  );
  const paginationPages = getPaginationPages(safeCurrentPage, pageCount);
  const visibleProductStart = filteredProducts.length === 0 ? 0 : pageStartIndex + 1;
  const visibleProductEnd = Math.min(pageStartIndex + PRODUCTS_PER_PAGE, filteredProducts.length);

  useEffect(() => {
    if (currentPage > pageCount) {
      setCurrentPage(pageCount);
    }
  }, [currentPage, pageCount]);

  const goToProductPage = (page: number) => {
    const nextPage = Math.min(Math.max(page, 1), pageCount);
    setCurrentPage(nextPage);
    requestAnimationFrame(() => {
      document.getElementById("featured-products")?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };

  const addProductToCart = (product: Product) => {
    dispatch(addToCart({
      id: product.id,
      name: product.name,
      shortDescription: product.shortDescription,
      price: product.specialPrice ?? product.price,
      imageUrl: product.imageUrl,
    }));
  };

  return (
    <div className="min-h-screen bg-[#f6f8fb] text-slate-950">
      <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div className="group relative h-72 overflow-hidden rounded-lg border border-blue-100 bg-white shadow-xl shadow-blue-100/60 lg:col-span-2 lg:h-80">
            <img src={apiAsset("/uploads/demo/hero-gaming-pc.svg")} alt="BuildHut gaming PC banner" className="h-full w-full object-cover opacity-90 transition duration-700 group-hover:scale-105" />
            <div className="absolute inset-0 bg-gradient-to-r from-white via-white/88 to-white/20" />
            <div className="absolute left-6 top-8 max-w-xl md:left-10 md:top-12">
              <p className="text-xs font-black uppercase tracking-[0.25em] text-blue-600">BuildHut System Builder</p>
              <h1 className="mt-3 text-3xl font-black leading-tight text-slate-950 md:text-5xl">Build Your Dream PC</h1>
              <p className="mt-3 max-w-lg text-sm font-semibold leading-6 text-slate-600 md:text-base">Premium demo hardware with builder-ready compatibility and Tk 10 testing deals.</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link href="/pc-builder" className="rounded-md bg-blue-600 px-4 py-3 text-sm font-black text-white shadow-lg shadow-blue-200 hover:bg-blue-700">Build Your PC</Link>
                <button type="button" onClick={showAllProducts} className="rounded-md border border-amber-300 bg-amber-50 px-4 py-3 text-sm font-black text-amber-700 hover:bg-amber-400 hover:text-slate-950">Shop Now</button>
              </div>
            </div>
          </div>
          <div className="grid h-72 grid-cols-1 gap-4 sm:grid-cols-2 lg:h-80 lg:grid-cols-1">
            <button onClick={() => setCategory("desktop-and-server-desktop-component-graphics-card")} className="group relative overflow-hidden rounded-lg border border-blue-100 bg-white text-left shadow-lg shadow-blue-100/60">
              <img src={apiAsset("/uploads/demo/promo-gpu.svg")} alt="Graphics card promotion" className="h-full w-full object-cover opacity-90 transition duration-700 group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-r from-white via-white/85 to-white/10" />
              <div className="absolute left-5 top-5">
                <h2 className="text-2xl font-black text-slate-950">RTX Power Deals</h2>
                <p className="mt-2 text-xs font-bold text-slate-600">Builder tagged graphics cards</p>
                <span className="mt-5 inline-block rounded bg-blue-600 px-4 py-2 text-xs font-black text-white">View Deals</span>
              </div>
            </button>
            <Link href="/cc-camera-builder" className="group relative overflow-hidden rounded-lg border border-emerald-100 bg-white shadow-lg shadow-emerald-100/60">
              <img src={apiAsset("/uploads/demo/promo-cctv.svg")} alt="CC Camera builder promotion" className="h-full w-full object-cover opacity-90 transition duration-700 group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-r from-white via-white/85 to-white/10" />
              <div className="absolute left-5 top-5">
                <h2 className="text-2xl font-black text-slate-950">Secure Your Space</h2>
                <p className="mt-2 text-xs font-bold text-slate-600">CCTV builder with DVR/NVR support</p>
                <span className="mt-5 inline-block rounded bg-blue-600 px-4 py-2 text-xs font-black text-white">CC Builder</span>
              </div>
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-3 rounded-lg border border-slate-200 bg-white p-3 shadow-lg shadow-slate-200/70 sm:grid-cols-4 lg:grid-cols-8">
          {categoryCards.map((category) => (
            <button
              key={category.slug}
              onClick={() => setCategory(category.slug)}
              className={`group rounded-md border p-3 text-center transition hover:-translate-y-0.5 hover:border-blue-300 hover:bg-blue-50 ${categoryFilter === category.slug ? "border-blue-500 bg-blue-50 ring-1 ring-blue-200" : "border-slate-200 bg-white"}`}
            >
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-blue-100 text-white shadow-inner ring-1 ring-blue-200 transition group-hover:scale-105">
                <CategoryIcon name={category.icon} />
              </span>
              <span className="mt-2 block text-xs font-black text-slate-800">{category.name}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="mx-auto mt-6 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-white p-3 shadow-lg shadow-slate-200/70 md:flex-row md:items-center">
          <input
            type="text"
            placeholder="Filter catalog products by name, category, brand, builder tag..."
            value={searchQuery}
            onChange={(event) => {
              setSearchQuery(event.target.value);
              setCurrentPage(1);
            }}
            className="min-h-12 w-full rounded-md border border-slate-200 bg-slate-50 px-4 text-sm text-slate-950 outline-none placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20"
          />
          {(categoryFilter || searchQuery) && (
            <button onClick={showAllProducts} className="rounded-md border border-slate-200 px-4 py-3 text-sm font-black text-slate-700 hover:bg-slate-100">
              Clear
            </button>
          )}
        </div>
      </section>

      <section id="featured-products" className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3 border-b border-slate-200 pb-3">
          <div>
            <h2 className="text-2xl font-black uppercase">Featured Products</h2>
            <p className="mt-1 text-sm text-slate-500">Premium demo products, all ready for cart and builder testing.</p>
          </div>
          <div className="text-right text-sm font-bold text-blue-700">
            <div>{filteredProducts.length} products</div>
            {!loading && filteredProducts.length > 0 && (
              <div className="mt-1 text-xs font-semibold text-slate-500">
                Showing {visibleProductStart}-{visibleProductEnd} of {filteredProducts.length}
              </div>
            )}
          </div>
        </div>

        {fetchError && (
          <div className="mb-5 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-bold text-amber-700">
            {fetchError}
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
            {Array.from({ length: 10 }).map((_, index) => (
              <div key={index} className="h-80 animate-pulse rounded-lg border border-slate-200 bg-white" />
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="rounded-lg border border-slate-200 bg-white py-16 text-center">
            <p className="text-base font-black text-slate-950">No products match this filter.</p>
            <button onClick={showAllProducts} className="mt-4 rounded bg-blue-600 px-4 py-2 text-sm font-black text-white hover:bg-blue-700">
              Show All Products
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
              {paginatedProducts.map((product) => {
              const builderTag = product.componentMaps?.[0];
              const price = product.isOffer ? product.offerPrice ?? product.specialPrice ?? product.price : product.specialPrice ?? product.price;
              const originalPrice = product.isOffer ? product.regularPrice ?? product.price : product.regularPrice ?? price;
              const discountPercent = originalPrice > price ? Math.round(((originalPrice - price) / originalPrice) * 100) : 0;
              return (
                <article key={product.id} className="group flex flex-col rounded-lg border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-1 hover:border-blue-300 hover:shadow-xl hover:shadow-blue-100/80">
                  <Link href={`/products/${product.id}`} className="mb-4 flex aspect-square items-center justify-center overflow-hidden rounded-md bg-white p-3">
                    <img
                      src={getImageUrl(product.imageUrl)}
                      alt={product.name}
                      className="h-full w-full object-contain transition duration-500 group-hover:scale-105"
                      onError={(event) => { (event.target as HTMLImageElement).src = apiAsset("/uploads/demo/accessory.svg"); }}
                    />
                  </Link>
                  <div className="mb-2 flex flex-wrap gap-1">
                    {product.isOffer && <span className="rounded bg-rose-50 px-2 py-1 text-[10px] font-black uppercase text-rose-700">🔥 Offer</span>}
                    {product.isNewArrival && <span className="rounded bg-blue-50 px-2 py-1 text-[10px] font-black uppercase text-blue-700">🆕 New Arrival</span>}
                    {discountPercent > 0 && <span className="rounded bg-emerald-50 px-2 py-1 text-[10px] font-black uppercase text-emerald-700">{discountPercent}% Off</span>}
                    <span className="rounded bg-blue-50 px-2 py-1 text-[10px] font-black uppercase text-blue-700">{product.category?.name ?? "BuildHut"}</span>
                    {builderTag && <span className="rounded bg-amber-50 px-2 py-1 text-[10px] font-black uppercase text-amber-700">{builderTag.componentType}</span>}
                  </div>
                  <Link href={`/products/${product.id}`} className="line-clamp-2 min-h-10 text-sm font-black leading-snug text-slate-900 hover:text-blue-700">
                    {product.name}
                  </Link>
                  <p className="mt-2 line-clamp-2 min-h-9 text-xs leading-5 text-slate-500">{product.shortDescription}</p>
                  <div className="mt-3 flex items-center gap-2">
                    <span className="text-lg font-black text-blue-700">Tk {price.toLocaleString()}</span>
                    {originalPrice > price && <span className="text-xs font-bold text-slate-500 line-through">Tk {originalPrice.toLocaleString()}</span>}
                  </div>
                  <div className="mt-1 text-xs font-bold text-green-400">In Stock</div>
                  <div className="mt-auto grid gap-2 pt-4">
                    <button onClick={() => addProductToCart(product)} className="rounded-md bg-blue-600 px-3 py-2 text-sm font-black text-white transition hover:bg-blue-700">
                      Add to Cart
                    </button>
                    <div className="grid grid-cols-2 gap-2">
                      <button className="rounded-md border border-slate-200 px-2 py-2 text-xs font-black text-slate-700 hover:bg-slate-100">Compare</button>
                      <button className="rounded-md border border-slate-200 px-2 py-2 text-xs font-black text-slate-700 hover:bg-slate-100">Wishlist</button>
                    </div>
                  </div>
                </article>
              );
            })}
            </div>

            {pageCount > 1 && (
              <div className="mt-8 flex flex-col items-center justify-between gap-4 rounded-lg border border-slate-200 bg-white p-4 shadow-sm sm:flex-row">
                <p className="text-sm font-semibold text-slate-500">
                  Page <span className="text-slate-950">{safeCurrentPage}</span> of <span className="text-slate-950">{pageCount}</span>
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => goToProductPage(safeCurrentPage - 1)}
                    disabled={safeCurrentPage === 1}
                    className="rounded-md border border-slate-200 px-4 py-2 text-sm font-black text-slate-700 transition hover:border-blue-300 hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Previous
                  </button>
                  {paginationPages.map((page, index) => {
                    const previousPage = paginationPages[index - 1];
                    const shouldShowGap = previousPage && page - previousPage > 1;
                    return (
                      <span key={page} className="flex items-center gap-2">
                        {shouldShowGap && <span className="px-1 text-slate-500">...</span>}
                        <button
                          type="button"
                          onClick={() => goToProductPage(page)}
                          className={`h-10 min-w-10 rounded-md border px-3 text-sm font-black transition ${
                            page === safeCurrentPage
                              ? "border-blue-400 bg-blue-600 text-white"
                              : "border-slate-200 text-slate-700 hover:border-blue-300 hover:bg-blue-50"
                          }`}
                        >
                          {page}
                        </button>
                      </span>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => goToProductPage(safeCurrentPage + 1)}
                    disabled={safeCurrentPage === pageCount}
                    className="rounded-md border border-slate-200 px-4 py-2 text-sm font-black text-slate-700 transition hover:border-blue-300 hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}

function CategoryIcon({ name }: { name: string }) {
  const className = "h-8 w-8";
  const stroke = "currentColor";

  if (name === "laptop") {
    return (
      <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
        <rect x="6" y="7" width="20" height="13" rx="2" stroke={stroke} strokeWidth="2.2" />
        <path d="M3.5 24h25l-2.2 3H5.7L3.5 24Z" fill="#facc15" />
        <path d="M12 10h8M10 13h12" stroke="#60a5fa" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  }

  if (name === "cpu") {
    return (
      <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
        <rect x="9" y="9" width="14" height="14" rx="2" fill="#facc15" stroke={stroke} strokeWidth="2" />
        <rect x="13" y="13" width="6" height="6" rx="1" fill="#020617" />
        <path d="M6 11h3M6 16h3M6 21h3M23 11h3M23 16h3M23 21h3M11 6v3M16 6v3M21 6v3M11 23v3M16 23v3M21 23v3" stroke="#93c5fd" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }

  if (name === "motherboard") {
    return (
      <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
        <rect x="6" y="5" width="20" height="22" rx="3" fill="#0f172a" stroke={stroke} strokeWidth="2" />
        <rect x="10" y="9" width="7" height="7" rx="1.5" fill="#facc15" />
        <path d="M20 9h3M20 13h3M10 20h12M10 24h8" stroke="#60a5fa" strokeWidth="2" strokeLinecap="round" />
        <circle cx="22.5" cy="22.5" r="2.5" fill="#2563eb" />
      </svg>
    );
  }

  if (name === "monitor") {
    return (
      <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
        <rect x="5" y="7" width="22" height="14" rx="2.5" fill="#dbeafe" stroke={stroke} strokeWidth="2" />
        <path d="M13 25h6M16 21v4" stroke="#facc15" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M9 11h14" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }

  if (name === "ram") {
    return (
      <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
        <rect x="5" y="11" width="22" height="10" rx="2" fill="#0f172a" stroke={stroke} strokeWidth="2" />
        <path d="M8 23v3M12 23v3M16 23v3M20 23v3M24 23v3" stroke="#facc15" strokeWidth="2" strokeLinecap="round" />
        <rect x="9" y="14" width="3" height="4" rx="0.7" fill="#60a5fa" />
        <rect x="15" y="14" width="3" height="4" rx="0.7" fill="#60a5fa" />
        <rect x="21" y="14" width="3" height="4" rx="0.7" fill="#60a5fa" />
      </svg>
    );
  }

  if (name === "storage") {
    return (
      <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
        <rect x="8" y="5" width="16" height="22" rx="3" fill="#dbeafe" stroke={stroke} strokeWidth="2" />
        <circle cx="16" cy="13" r="4" fill="#2563eb" />
        <circle cx="16" cy="13" r="1.5" fill="#facc15" />
        <path d="M12 22h8" stroke="#020617" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }

  if (name === "gpu") {
    return (
      <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
        <rect x="5" y="9" width="22" height="12" rx="2" fill="#0f172a" stroke={stroke} strokeWidth="2" />
        <circle cx="13" cy="15" r="3.2" fill="#2563eb" stroke="#facc15" strokeWidth="1.5" />
        <circle cx="21" cy="15" r="3.2" fill="#2563eb" stroke="#60a5fa" strokeWidth="1.5" />
        <path d="M27 13h3M9 23h9" stroke="#facc15" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
      <rect x="6" y="8" width="14" height="10" rx="2" fill="#dbeafe" stroke={stroke} strokeWidth="2" />
      <path d="M8.5 22h12M8.5 25h8M23 10h3v15h-3z" stroke="#facc15" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M10 12h2M15 12h2M10 15h7" stroke="#2563eb" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}
