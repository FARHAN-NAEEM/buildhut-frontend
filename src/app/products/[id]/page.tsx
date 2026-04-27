"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import api from "../../../lib/axios";
import { useDispatch } from "react-redux";
import { addToCart } from "../../../redux/cartSlice";

type ProductImage = {
  id: string;
  imageUrl: string;
  isPrimary: boolean;
};

type ProductOverview = {
  id: string;
  title: string;
  value: string;
};

type ProductSpecification = {
  id: string;
  groupName?: string | null;
  specKey: string;
  specValue: string;
};

type ProductBranchStock = {
  id: string;
  availabilityStatus: string;
  quantity: number;
  note?: string | null;
  branch: {
    name: string;
    slug: string;
  };
};

type Product = {
  id: string;
  name: string;
  sku: string;
  slug: string;
  productBadge?: string | null;
  shortDescription?: string | null;
  fullDescription?: string | null;
  warranty?: string | null;
  price: number;
  specialPrice?: number | null;
  regularPrice?: number | null;
  offerPrice?: number | null;
  isOffer?: boolean;
  isNewArrival?: boolean;
  discountText?: string | null;
  emiPrice?: string | null;
  imageUrl?: string | null;
  stockStatus: string;
  isCompareEnabled: boolean;
  isWishlistEnabled: boolean;
  images: ProductImage[];
  overviews: ProductOverview[];
  specifications: ProductSpecification[];
  branchStocks: ProductBranchStock[];
};

const getImageUrl = (url?: string | null) => {
  if (!url) return "https://via.placeholder.com/600?text=No+Image";
  if (url.startsWith("http")) return url;
  const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
  return `${baseUrl.replace(/\/$/, "")}${url.startsWith("/") ? url : `/${url}`}`;
};

const formatAvailability = (status: string) =>
  status.replace(/_/g, " ").toLowerCase().replace(/\b\w/g, (char) => char.toUpperCase());

export default function ProductDetails() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState("specification");
  const [availabilityOpen, setAvailabilityOpen] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const response = await api.get(`/products/${id}`);
        setProduct(response.data);
        setSelectedImage(response.data.images?.[0]?.imageUrl || response.data.imageUrl || "");
      } catch (error) {
        console.error("Error fetching product details:", error);
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchProduct();
  }, [id]);

  const groupedSpecs = useMemo(() => {
    return (product?.specifications ?? []).reduce<Record<string, ProductSpecification[]>>((groups, spec) => {
      const groupName = spec.groupName || "General";
      groups[groupName] = [...(groups[groupName] ?? []), spec];
      return groups;
    }, {});
  }, [product]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="h-12 w-12 animate-spin rounded-full border-b-2 border-blue-600" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50">
        <h2 className="mb-4 text-2xl font-bold text-slate-800">Product not found</h2>
        <Link href="/" className="text-blue-600 hover:underline">Back to Home</Link>
      </div>
    );
  }

  const gallery = product.images?.length ? product.images : [{ id: "primary", imageUrl: product.imageUrl ?? "", isPrimary: true }];
  const displayPrice = product.isOffer ? product.offerPrice ?? product.specialPrice ?? product.price : product.specialPrice ?? product.price;
  const originalPrice = product.isOffer ? product.regularPrice ?? product.price : product.regularPrice ?? displayPrice;
  const discountPercent = originalPrice > displayPrice ? Math.round(((originalPrice - displayPrice) / originalPrice) * 100) : 0;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-950">
      <div className="mx-auto max-w-7xl px-4 py-6">
        <div className="mb-4 text-sm text-slate-500">
          <Link href="/" className="hover:text-blue-600">Home</Link> / <span>{product.name}</span>
        </div>

        <section className="grid gap-6 rounded-lg border border-slate-200 bg-white p-4 md:grid-cols-[430px_1fr]">
          <div>
            <div className="flex aspect-square items-center justify-center rounded border border-slate-200 bg-white p-6">
              <img src={getImageUrl(selectedImage || product.imageUrl)} alt={product.name} className="max-h-full max-w-full object-contain" />
            </div>
            <div className="mt-3 grid grid-cols-5 gap-2">
              {gallery.map((image) => (
                <button
                  key={image.id}
                  type="button"
                  onClick={() => setSelectedImage(image.imageUrl)}
                  className={`aspect-square rounded border bg-white p-1 ${selectedImage === image.imageUrl ? "border-blue-600" : "border-slate-200"}`}
                >
                  <img src={getImageUrl(image.imageUrl)} alt="" className="h-full w-full object-contain" />
                </button>
              ))}
            </div>
          </div>

          <div className="py-2">
            <div className="mb-3 flex flex-wrap gap-2">
              {product.productBadge && (
                <span className="rounded bg-blue-100 px-3 py-1 text-xs font-black uppercase tracking-wide text-blue-700">
                  {product.productBadge}
                </span>
              )}
              {product.isOffer && <span className="rounded bg-rose-100 px-3 py-1 text-xs font-black uppercase tracking-wide text-rose-700">🔥 Offer</span>}
              {product.isNewArrival && <span className="rounded bg-blue-50 px-3 py-1 text-xs font-black uppercase tracking-wide text-blue-700">🆕 New Arrival</span>}
              {discountPercent > 0 && <span className="rounded bg-emerald-50 px-3 py-1 text-xs font-black uppercase tracking-wide text-emerald-700">{discountPercent}% Off</span>}
            </div>
            <h1 className="text-2xl font-black leading-tight md:text-3xl">{product.name}</h1>
            <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
              <span className="text-amber-500">★★★★★</span>
              <span className="text-slate-500">0 Review</span>
              <span className="rounded bg-slate-100 px-2 py-1 font-mono text-xs">Product ID: {product.sku}</span>
            </div>

            <div className="mt-5 border-y border-slate-200 py-4">
              <div className="flex flex-wrap items-end gap-3">
                <span className="text-3xl font-black text-blue-600">Tk {displayPrice.toLocaleString()}</span>
                {originalPrice > displayPrice && (
                  <span className="text-lg font-bold text-slate-400 line-through">Tk {originalPrice.toLocaleString()}</span>
                )}
              </div>
              {product.discountText && <p className="mt-2 text-sm font-bold text-green-700">{product.discountText}</p>}
              {product.emiPrice && <p className="mt-1 text-sm text-slate-600">EMI: {product.emiPrice}</p>}
            </div>

            <div className="mt-5">
              <button onClick={() => setAvailabilityOpen(true)} className="rounded border border-blue-600 px-4 py-2 text-sm font-black text-blue-700 hover:bg-blue-50">
                Check Availability
              </button>
            </div>

            <div className="mt-5 rounded border border-slate-200">
              <div className="border-b border-slate-200 bg-slate-100 px-4 py-3 font-black">Quick Overview</div>
              <dl className="divide-y divide-slate-100">
                {(product.overviews?.length ? product.overviews : [{ id: "desc", title: "Summary", value: product.shortDescription || "Details coming soon" }]).map((item) => (
                  <div key={item.id} className="grid grid-cols-[150px_1fr] gap-3 px-4 py-2 text-sm">
                    <dt className="font-bold text-slate-500">{item.title}</dt>
                    <dd className="text-slate-800">{item.value}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <div className="flex items-center rounded border border-slate-300">
                <button onClick={() => setQuantity((value) => Math.max(1, value - 1))} className="px-3 py-2 font-black">-</button>
                <span className="w-10 text-center font-bold">{quantity}</span>
                <button onClick={() => setQuantity((value) => value + 1)} className="px-3 py-2 font-black">+</button>
              </div>
              <button
                onClick={() => dispatch(addToCart({
                  id: product.id,
                  name: product.name,
                  shortDescription: product.shortDescription ?? null,
                  price: displayPrice,
                  imageUrl: product.imageUrl ?? gallery[0]?.imageUrl ?? null,
                }))}
                className="rounded bg-blue-600 px-6 py-3 font-black text-white hover:bg-blue-700"
              >
                Add to Cart
              </button>
              {product.isCompareEnabled && <button className="rounded border border-slate-300 px-4 py-3 font-black hover:bg-slate-100">Compare</button>}
              {product.isWishlistEnabled && <button className="rounded border border-slate-300 px-4 py-3 font-black hover:bg-slate-100">Wishlist</button>}
            </div>
          </div>
        </section>

        <section className="mt-6 rounded-lg border border-slate-200 bg-white">
          <div className="flex overflow-x-auto border-b border-slate-200">
            {["specification", "description", "payment", "shipping", "order"].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-3 text-sm font-black capitalize ${activeTab === tab ? "border-b-2 border-blue-600 text-blue-700" : "text-slate-500"}`}
              >
                {tab === "order" ? "Order Procedure" : tab}
              </button>
            ))}
          </div>
          <div className="p-5">
            {activeTab === "specification" && (
              <div className="space-y-5">
                {Object.entries(groupedSpecs).length === 0 ? (
                  <p className="text-slate-500">No specification available.</p>
                ) : Object.entries(groupedSpecs).map(([group, specs]) => (
                  <div key={group}>
                    <h3 className="mb-2 font-black">{group}</h3>
                    <div className="overflow-hidden rounded border border-slate-200">
                      {specs.map((spec) => (
                        <div key={spec.id} className="grid grid-cols-[220px_1fr] border-b border-slate-100 last:border-b-0">
                          <div className="bg-slate-50 px-4 py-2 font-bold text-slate-600">{spec.specKey}</div>
                          <div className="px-4 py-2">{spec.specValue}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
            {activeTab === "description" && <p className="leading-7 text-slate-700">{product.fullDescription || product.shortDescription || "No description available."}</p>}
            {activeTab === "payment" && <p className="leading-7 text-slate-700">Cash, card, mobile banking and EMI payment options are supported.</p>}
            {activeTab === "shipping" && <p className="leading-7 text-slate-700">Shipping charge depends on delivery location and product size.</p>}
            {activeTab === "order" && <p className="leading-7 text-slate-700">Place order, confirm payment, then receive delivery update from BuildHut support.</p>}
            {product.warranty && <div className="mt-5 rounded border border-slate-200 bg-slate-50 p-4 text-sm font-bold text-slate-700">Warranty: {product.warranty}</div>}
          </div>
        </section>
      </div>

      {availabilityOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="max-h-[85vh] w-full max-w-2xl overflow-hidden rounded-lg bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <h2 className="text-lg font-black">Check Availability</h2>
              <button onClick={() => setAvailabilityOpen(false)} className="rounded border border-slate-300 px-3 py-1 font-black">Close</button>
            </div>
            <div className="max-h-[70vh] overflow-auto p-5">
              <div className="space-y-2">
                {product.branchStocks.length === 0 ? (
                  <p className="text-slate-500">No branch stock has been published for this product.</p>
                ) : product.branchStocks.map((stock) => (
                  <div key={stock.id} className="flex items-center justify-between gap-4 rounded border border-slate-200 px-4 py-3">
                    <div>
                      <div className="font-black">{stock.branch.name}</div>
                      {stock.note && <div className="text-xs text-slate-500">{stock.note}</div>}
                    </div>
                    <div className="text-right">
                      <div className={`text-sm font-black ${stock.availabilityStatus === "OUT_OF_STOCK" ? "text-red-600" : "text-green-700"}`}>
                        {formatAvailability(stock.availabilityStatus)}
                      </div>
                      <div className="text-xs text-slate-500">Qty {stock.quantity}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
