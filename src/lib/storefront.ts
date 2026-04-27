export type StorefrontProduct = {
  id: string;
  name: string;
  sku?: string;
  slug?: string;
  shortDescription?: string | null;
  price: number;
  specialPrice?: number | null;
  regularPrice?: number | null;
  offerPrice?: number | null;
  isOffer?: boolean;
  isNewArrival?: boolean;
  discountText?: string | null;
  productBadge?: string | null;
  imageUrl?: string | null;
  stockStatus?: string;
  category?: { name: string; slug?: string };
};

export const apiAsset = (path: string) => {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
  return `${baseUrl.replace(/\/$/, "")}${path}`;
};

export const getImageUrl = (url?: string | null) => {
  if (!url) return apiAsset("/uploads/demo/accessory.svg");
  if (url.startsWith("http")) return url;
  return apiAsset(url.startsWith("/") ? url : `/${url}`);
};

export const getProductPricing = (product: StorefrontProduct) => {
  const current = product.isOffer
    ? product.offerPrice ?? product.specialPrice ?? product.price
    : product.specialPrice ?? product.price;
  const original = product.isOffer ? product.regularPrice ?? product.price : product.regularPrice ?? current;
  const discountPercent = original > current ? Math.round(((original - current) / original) * 100) : 0;

  return {
    current,
    original,
    discountPercent,
    hasDiscount: discountPercent > 0,
  };
};

export const formatPrice = (value: number) => `Tk ${value.toLocaleString()}`;

export const dummyProducts: StorefrontProduct[] = [
  {
    id: "dummy-offer-laptop",
    name: "Acer Aspire 15 Ryzen 5 Laptop",
    shortDescription: "Dummy offer product with fast SSD storage and vivid display.",
    price: 78000,
    regularPrice: 78000,
    specialPrice: 66900,
    offerPrice: 64900,
    isOffer: true,
    isNewArrival: true,
    discountText: "Limited time demo offer",
    imageUrl: "/uploads/demo/laptop.svg",
    category: { name: "Laptop", slug: "laptop" },
  },
  {
    id: "dummy-offer-monitor",
    name: "LG UltraGear 27 Inch Gaming Monitor",
    shortDescription: "High refresh monitor for gaming and creator workflows.",
    price: 42000,
    regularPrice: 42000,
    specialPrice: 36900,
    offerPrice: 34900,
    isOffer: true,
    isNewArrival: false,
    discountText: "Demo monitor deal",
    imageUrl: "/uploads/demo/monitor.svg",
    category: { name: "Monitor", slug: "monitor" },
  },
  {
    id: "dummy-offer-router",
    name: "WiFi 6 Dual Band Router",
    shortDescription: "Reliable dummy networking product for home and office.",
    price: 12500,
    regularPrice: 12500,
    specialPrice: 10900,
    offerPrice: 9900,
    isOffer: true,
    isNewArrival: true,
    discountText: "Network upgrade discount",
    imageUrl: "/uploads/demo/network.svg",
    category: { name: "Networking", slug: "network" },
  },
  {
    id: "dummy-new-gpu",
    name: "NVIDIA RTX Graphics Card Demo Edition",
    shortDescription: "Latest graphics card dummy item for new arrival browsing.",
    price: 132000,
    regularPrice: 132000,
    specialPrice: 132000,
    offerPrice: null,
    isOffer: false,
    isNewArrival: true,
    imageUrl: "/uploads/demo/gpu.svg",
    category: { name: "Graphics Card", slug: "graphics-card" },
  },
  {
    id: "dummy-new-desktop",
    name: "BuildHut Mini Desktop PC",
    shortDescription: "Compact ready PC with dummy specs for latest products.",
    price: 58500,
    regularPrice: 58500,
    specialPrice: 58500,
    offerPrice: null,
    isOffer: false,
    isNewArrival: true,
    imageUrl: "/uploads/demo/desktop.svg",
    category: { name: "Desktop", slug: "desktop" },
  },
  {
    id: "dummy-new-camera",
    name: "IP Dome Security Camera",
    shortDescription: "New arrival dummy camera with night vision support.",
    price: 8900,
    regularPrice: 8900,
    specialPrice: 8900,
    offerPrice: null,
    isOffer: false,
    isNewArrival: true,
    imageUrl: "/uploads/demo/cctv.svg",
    category: { name: "Security", slug: "security" },
  },
];
