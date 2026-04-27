"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import api from "../lib/axios";
import {
  dummyProducts,
  formatPrice,
  getImageUrl,
  getProductPricing,
  StorefrontProduct,
} from "../lib/storefront";

type ProductCollectionPageProps = {
  mode: "offers" | "new-arrivals";
  title: string;
  description: string;
};

export default function ProductCollectionPage({ mode, title, description }: ProductCollectionPageProps) {
  const [products, setProducts] = useState<StorefrontProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState("");

  const fallbackProducts = useMemo(
    () => dummyProducts.filter((product) => (mode === "offers" ? product.isOffer : product.isNewArrival)),
    [mode],
  );

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setFetchError("");
        const response = await api.get("/products", {
          params: mode === "offers"
            ? { status: "ACTIVE", isOffer: "true" }
            : { status: "ACTIVE", isNewArrival: "true" },
        });
        setProducts(response.data.length ? response.data : fallbackProducts);
      } catch (error) {
        console.error(`Failed to fetch ${mode}`, error);
        setFetchError("Live products could not load, so dummy products are shown.");
        setProducts(fallbackProducts);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [fallbackProducts, mode]);

  return (
    <div className="min-h-screen bg-[#f6f8fb] text-slate-950">
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <p className="text-xs font-black uppercase tracking-[0.22em] text-blue-600">BuildHut Catalog</p>
          <div className="mt-2 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h1 className="text-3xl font-black md:text-4xl">{title}</h1>
              <p className="mt-2 max-w-2xl text-sm font-semibold leading-6 text-slate-600">{description}</p>
            </div>
            <div className="rounded bg-blue-50 px-3 py-2 text-sm font-black text-blue-700">{products.length || fallbackProducts.length} products</div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {fetchError && (
          <div className="mb-5 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-bold text-amber-700">
            {fetchError}
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, index) => (
              <div key={index} className="h-80 animate-pulse rounded-lg border border-slate-200 bg-white" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {products.map((product) => {
              const pricing = getProductPricing(product);
              const detailHref = product.id.startsWith("dummy-") ? (mode === "offers" ? "/offers" : "/new-arrivals") : `/products/${product.id}`;

              return (
                <article key={product.id} className="group flex min-h-[360px] flex-col rounded-lg border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-1 hover:border-blue-300 hover:shadow-xl hover:shadow-blue-100/80">
                  <Link href={detailHref} className="mb-4 flex aspect-square items-center justify-center overflow-hidden rounded-md bg-white p-3">
                    <img
                      src={getImageUrl(product.imageUrl)}
                      alt={product.name}
                      className="h-full w-full object-contain transition duration-500 group-hover:scale-105"
                    />
                  </Link>

                  <div className="mb-2 flex flex-wrap gap-1">
                    {product.isOffer && <span className="rounded bg-rose-50 px-2 py-1 text-[10px] font-black uppercase text-rose-700">🔥 Offer</span>}
                    {product.isNewArrival && <span className="rounded bg-blue-50 px-2 py-1 text-[10px] font-black uppercase text-blue-700">🆕 New Arrival</span>}
                    {pricing.hasDiscount && <span className="rounded bg-emerald-50 px-2 py-1 text-[10px] font-black uppercase text-emerald-700">{pricing.discountPercent}% Off</span>}
                  </div>

                  <Link href={detailHref} className="line-clamp-2 min-h-10 text-sm font-black leading-snug text-slate-900 hover:text-blue-700">
                    {product.name}
                  </Link>
                  <p className="mt-2 line-clamp-2 min-h-10 text-xs leading-5 text-slate-500">{product.shortDescription}</p>

                  <div className="mt-4 flex flex-wrap items-end gap-2">
                    <span className="text-xl font-black text-blue-700">{formatPrice(pricing.current)}</span>
                    {pricing.hasDiscount && <span className="text-xs font-bold text-slate-400 line-through">{formatPrice(pricing.original)}</span>}
                  </div>

                  <div className="mt-auto pt-4">
                    <Link href={detailHref} className="block rounded-md bg-blue-600 px-3 py-2 text-center text-sm font-black text-white transition hover:bg-blue-700">
                      View Details
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
