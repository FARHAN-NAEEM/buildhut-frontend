"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import api from "../lib/axios";
import { useSelector, useDispatch } from "react-redux";
import { RootState } from "../redux/store";
import { addToCart, removeFromCart, updateQuantity, setIsCartOpen, setCartData } from "../redux/cartSlice";

interface Product {
  id: string;
  name: string;
  shortDescription: string | null;
  price: number;
  imageUrl: string | null;
}

interface CartItem {
  product: Product;
  quantity: number;
}

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingCheckout, setProcessingCheckout] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const dispatch = useDispatch();
  const cartItems = useSelector((state: RootState) => state.cart.items);
  const isCartOpen = useSelector((state: RootState) => state.cart.isCartOpen);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await api.get("/products");
        setProducts(response.data);
      } catch (error) {
        console.error("Failed to fetch products:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
    const savedCart = localStorage.getItem("buildhut_cart");
    if (savedCart) dispatch(setCartData(JSON.parse(savedCart)));
  }, [dispatch]);

  useEffect(() => {
    localStorage.setItem("buildhut_cart", JSON.stringify(cartItems));
  }, [cartItems]);

  const getImageUrl = (url: string | null) => {
    if (!url) return "https://via.placeholder.com/300?text=No+Image";
    if (url.startsWith("http")) return url;
    const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
    const cleanBase = baseUrl.endsWith('/') ? baseUrl.slice(0, -1) : baseUrl;
    const cleanUrl = url.startsWith('/') ? url : `/${url}`;
    return `${cleanBase}${cleanUrl}`;
  };

  const cartTotal = cartItems.reduce((total: number, item: CartItem) => total + item.product.price * item.quantity, 0);
  const cartItemCount = cartItems.reduce((count: number, item: CartItem) => count + item.quantity, 0);

  const filteredProducts = products.filter(product => 
    product.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    (product.shortDescription && product.shortDescription.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const handleCheckout = async () => {
    if (cartItems.length === 0) return;
    try {
      setProcessingCheckout(true);
      const orderItems = cartItems.map((item: CartItem) => ({
        productId: item.product.id,
        quantity: item.quantity,
        price: item.product.price
      }));
      const orderResponse = await api.post("/orders", { items: orderItems });
      const newOrderId = orderResponse.data?.id || orderResponse.data?.data?.id || orderResponse.data?.order?.id;
      if (!newOrderId) return alert("Order ID missing!");
      const paymentResponse = await api.post(`/payment/init/${newOrderId}`);
      if (paymentResponse.data && paymentResponse.data.url) {
        localStorage.removeItem("buildhut_cart");
        window.location.href = paymentResponse.data.url;
      }
    } catch (error: any) {
      console.error("Checkout error:", error);
      alert(error.response?.data?.message || "Checkout failed. Please login first.");
    } finally {
      setProcessingCheckout(false);
    }
  };

  // Top Categories Demo Data
  const categories = [
    { name: "Laptop", icon: "💻" }, { name: "Processor", icon: "⚙️" },
    { name: "Motherboard", icon: "📟" }, { name: "Monitor", icon: "🖥️" },
    { name: "RAM", icon: "🖴" }, { name: "Storage", icon: "💾" },
    { name: "Graphics Card", icon: "🎮" }, { name: "Accessories", icon: "🖱️" }
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-gray-100 transition-colors duration-300">
      
      {/* 🚀 1. Banner Section (Ryans Style Grid) */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 bg-blue-100 h-48 md:h-80 rounded-md overflow-hidden relative group cursor-pointer">
            <img src="https://via.placeholder.com/800x400/2563EB/ffffff?text=Main+Campaign+Banner" alt="Main Banner" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-1 grid-rows-1 lg:grid-rows-2 gap-4 h-48 md:h-80">
            <div className="bg-green-100 rounded-md overflow-hidden group cursor-pointer">
               <img src="https://via.placeholder.com/400x200/10B981/ffffff?text=Special+Offer" alt="Offer 1" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
            </div>
            <div className="bg-purple-100 rounded-md overflow-hidden group cursor-pointer">
               <img src="https://via.placeholder.com/400x200/8B5CF6/ffffff?text=New+Arrivals" alt="Offer 2" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
            </div>
          </div>
        </div>
      </div>

      {/* 🚀 2. Top Categories Icons */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-10">
        <div className="flex bg-white dark:bg-gray-900 p-4 border border-gray-200 dark:border-gray-800 rounded-md shadow-sm overflow-x-auto gap-4 justify-between items-center text-center">
          {categories.map((cat, idx) => (
            /* 👈 এখানে min-w-[80px] কে min-w-20 করা হলো */
            <div key={idx} className="flex flex-col items-center min-w-20 cursor-pointer group">
              <div className="text-3xl mb-2 group-hover:scale-110 transition-transform">{cat.icon}</div>
              <span className="text-xs font-bold text-gray-700 dark:text-gray-300 group-hover:text-blue-600">{cat.name}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Filter/Search Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-6">
        <div className="bg-white dark:bg-gray-900 p-3 border border-gray-200 dark:border-gray-800 rounded-md shadow-sm flex items-center">
          <input
            type="text"
            placeholder="Filter catalog products..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full px-4 py-2 bg-transparent focus:outline-none text-sm dark:text-white"
          />
        </div>
      </div>

      {/* 🚀 3. Product Grid (Square, Sharp, E-commerce style) */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="flex items-center justify-between border-b border-gray-200 dark:border-gray-800 pb-2 mb-6">
           <h2 className="text-xl font-bold uppercase">Featured Products</h2>
        </div>

        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-blue-600"></div>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="text-center py-20 text-gray-500">No products found matching "{searchQuery}"</div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {filteredProducts.map((product) => (
              <div key={product.id} className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 hover:shadow-lg transition-shadow duration-300 rounded-md p-4 flex flex-col group relative">
                
                {/* Product Image Square */}
                <Link href={`/products/${product.id}`} className="block w-full aspect-square mb-4 overflow-hidden bg-white dark:bg-white rounded p-2">
                  <img
                    src={getImageUrl(product.imageUrl)}
                    alt={product.name}
                    className="w-full h-full object-contain mix-blend-multiply group-hover:scale-105 transition-transform duration-500"
                    onError={(e) => { (e.target as HTMLImageElement).src = "https://via.placeholder.com/300?text=No+Image"; }}
                  />
                </Link>

                {/* Product Info */}
                <div className="flex flex-col grow">
                  <Link href={`/products/${product.id}`}>
                    <h3 className="text-sm font-bold text-gray-800 dark:text-gray-200 mb-1 line-clamp-2 hover:text-blue-600 dark:hover:text-blue-400 transition-colors h-10 leading-snug">
                      {product.name}
                    </h3>
                  </Link>
                  <ul className="text-[11px] text-gray-500 dark:text-gray-400 mb-4 line-clamp-3 list-disc pl-3">
                    {/* Mock specs for ecommerce look */}
                    <li>{product.shortDescription || "Brand warranty applied"}</li>
                  </ul>
                  
                  {/* Price & Action */}
                  <div className="mt-auto">
                    <div className="text-lg font-black text-blue-600 dark:text-blue-400 mb-3">
                      ৳ {product.price.toLocaleString()}
                    </div>
                    <button 
                      onClick={() => dispatch(addToCart(product))} 
                      className="w-full border border-blue-600 text-blue-600 dark:text-blue-400 dark:border-blue-400 hover:bg-blue-600 hover:text-white dark:hover:bg-blue-600 dark:hover:text-white py-2 rounded text-sm font-bold transition-colors active:scale-95 flex justify-center items-center gap-2"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
                      Buy Now
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 🛒 Shopping Cart Sidebar (Updated to sharper edges) */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden flex justify-end">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity" onClick={() => dispatch(setIsCartOpen(false))}></div>
          <div className="relative w-full max-w-md bg-white dark:bg-gray-900 h-full shadow-2xl flex flex-col border-l border-gray-200 dark:border-gray-800">
            <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-950">
              <h2 className="text-xl font-bold uppercase tracking-wider">Your Cart ({cartItemCount})</h2>
              <button onClick={() => dispatch(setIsCartOpen(false))} className="text-gray-500 hover:text-red-600 p-2">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {cartItems.length === 0 ? (
                <div className="text-center text-gray-400 mt-10">Cart is empty.</div>
              ) : (
                <ul className="space-y-4">
                  {cartItems.map((item: CartItem) => (
                    <li key={item.product.id} className="flex items-center gap-4 bg-gray-50 dark:bg-gray-800/50 p-3 rounded-md border border-gray-100 dark:border-gray-700">
                      <div className="w-16 h-16 bg-white rounded p-1 shrink-0 border border-gray-200 dark:border-gray-700">
                        <img src={getImageUrl(item.product.imageUrl)} alt={item.product.name} className="w-full h-full object-contain" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-xs font-bold line-clamp-2 mb-1">{item.product.name}</h3>
                        <p className="text-blue-600 font-bold text-sm mb-2">৳{item.product.price.toLocaleString()}</p>
                        <div className="flex items-center gap-3">
                          <div className="flex items-center bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded">
                            <button onClick={() => dispatch(updateQuantity({ id: item.product.id, quantity: item.quantity - 1 }))} className="px-2 py-1 hover:bg-gray-100 dark:hover:bg-gray-800">-</button>
                            <span className="w-8 text-center text-xs font-bold">{item.quantity}</span>
                            <button onClick={() => dispatch(updateQuantity({ id: item.product.id, quantity: item.quantity + 1 }))} className="px-2 py-1 hover:bg-gray-100 dark:hover:bg-gray-800">+</button>
                          </div>
                          <button onClick={() => dispatch(removeFromCart(item.product.id))} className="text-gray-400 hover:text-red-500">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                          </button>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {cartItems.length > 0 && (
              <div className="p-6 border-t border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-950">
                <div className="flex justify-between items-center mb-6">
                  <span className="font-bold text-sm uppercase">Total</span>
                  <span className="text-2xl font-black text-blue-600">৳{cartTotal.toLocaleString()}</span>
                </div>
                <button
                  onClick={handleCheckout}
                  disabled={processingCheckout}
                  className={`w-full py-3 rounded text-white font-bold uppercase tracking-wider transition-all ${
                    processingCheckout ? "bg-blue-400 cursor-not-allowed" : "bg-blue-600 hover:bg-blue-700"
                  }`}
                >
                  {processingCheckout ? "Processing..." : "Confirm Order"}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}