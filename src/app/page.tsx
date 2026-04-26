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
  
  // 🔍 সার্চ বারের জন্য নতুন স্টেট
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
    if (savedCart) {
      dispatch(setCartData(JSON.parse(savedCart)));
    }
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

  // 🔍 প্রোডাক্ট ফিল্টার করার লজিক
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

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950 text-gray-900 dark:text-gray-100 transition-colors duration-300">
      <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row justify-between items-center mb-10 gap-6">
          <div className="text-center md:text-left">
            <h1 className="text-4xl font-black tracking-tighter sm:text-6xl mb-2">
              Build<span className="text-blue-600">Hut</span> 🛒
            </h1>
            <p className="text-gray-500 dark:text-gray-400 font-medium">Premium Tech Gear for Professionals</p>
          </div>
          
          <button 
            onClick={() => dispatch(setIsCartOpen(true))} 
            className="group relative bg-gray-100 dark:bg-gray-900 p-4 rounded-2xl shadow-sm hover:shadow-xl hover:scale-105 transition-all border border-gray-200 dark:border-gray-800"
          >
            <svg className="w-7 h-7 text-gray-700 dark:text-gray-300 group-hover:text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            {cartItemCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-blue-600 text-white text-xs font-bold px-2 py-1 rounded-lg shadow-lg">
                {cartItemCount}
              </span>
            )}
          </button>
        </div>

        {/* 🔍 Premium Search Bar Section */}
        <div className="max-w-3xl mx-auto mb-16 relative">
          <div className="relative group">
            <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none">
              <svg className="w-6 h-6 text-gray-400 group-focus-within:text-blue-500 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <input
              type="text"
              placeholder="Search for premium tech gear..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-14 pr-12 py-5 rounded-3xl bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 focus:outline-none focus:ring-4 focus:ring-blue-500/20 dark:focus:ring-blue-500/20 focus:border-blue-500 dark:focus:border-blue-500 transition-all text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 font-medium text-lg shadow-sm hover:shadow-md focus:shadow-lg"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute inset-y-0 right-0 pr-5 flex items-center text-gray-400 hover:text-red-500 transition-colors"
                title="Clear search"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>
        </div>

        {/* Product Grid */}
        {loading ? (
          <div className="flex flex-col justify-center items-center h-64 gap-4">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
            <p className="animate-pulse text-sm font-medium text-gray-400">Loading premium collection...</p>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center bg-gray-50 dark:bg-gray-900/30 rounded-4xl border border-gray-100 dark:border-gray-800 border-dashed">
            <div className="w-24 h-24 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mb-6">
              <svg className="w-10 h-10 text-gray-400 dark:text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">No gears found!</h3>
            <p className="text-gray-500 dark:text-gray-400 max-w-md mx-auto">
              We couldn't find anything matching "<span className="font-bold text-gray-700 dark:text-gray-300">{searchQuery}</span>". Try using different keywords.
            </p>
            <button 
              onClick={() => setSearchQuery("")}
              className="mt-6 text-blue-600 hover:text-blue-700 font-bold transition-colors"
            >
              Clear Search
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-10">
            {filteredProducts.map((product) => (
              <div key={product.id} className="group bg-gray-50 dark:bg-gray-900/50 rounded-[2.5rem] border border-gray-100 dark:border-gray-800/50 p-3 hover:bg-white dark:hover:bg-gray-900 hover:shadow-2xl hover:shadow-blue-500/10 transition-all duration-500 flex flex-col">
                {/* 👈 এখানে rounded-[2rem] কে rounded-4xl করা হলো */}
                <Link href={`/products/${product.id}`} className="block relative h-64 w-full rounded-4xl overflow-hidden bg-white dark:bg-gray-950 mb-4 p-6">
                  <img
                    src={getImageUrl(product.imageUrl)}
                    alt={product.name}
                    className="w-full h-full object-contain group-hover:scale-110 transition-transform duration-700"
                    onError={(e) => { (e.target as HTMLImageElement).src = "https://via.placeholder.com/300?text=No+Image"; }}
                  />
                </Link>
                <div className="px-4 pb-4 flex flex-col grow">
                  <Link href={`/products/${product.id}`}>
                    <h3 className="text-xl font-bold mb-2 line-clamp-1 group-hover:text-blue-600 transition-colors">
                      {product.name}
                    </h3>
                  </Link>
                  <p className="text-gray-500 dark:text-gray-400 text-sm mb-6 line-clamp-2 grow leading-relaxed">
                    {product.shortDescription || "Experience the next level of technology with BuildHut's exclusive selection."}
                  </p>
                  <div className="flex items-center justify-between mt-auto bg-white dark:bg-gray-800 p-2 rounded-2xl border border-gray-100 dark:border-gray-700">
                    <span className="text-xl font-black pl-2">৳{product.price.toLocaleString()}</span>
                    <button 
                      onClick={() => dispatch(addToCart(product))} 
                      className="bg-gray-900 dark:bg-blue-600 hover:bg-blue-600 dark:hover:bg-blue-700 text-white px-5 py-3 rounded-xl text-sm font-bold transition-all active:scale-95 shadow-lg"
                    >
                      Add
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 🛒 Shopping Cart Sidebar */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden flex justify-end">
          <div className="absolute inset-0 bg-gray-900/60 backdrop-blur-md transition-opacity" onClick={() => dispatch(setIsCartOpen(false))}></div>
          <div className="relative w-full max-w-md bg-white dark:bg-gray-950 h-full shadow-2xl flex flex-col animate-slide-in-right border-l border-gray-100 dark:border-gray-800">
            <div className="flex items-center justify-between p-8 border-b border-gray-100 dark:border-gray-800">
              <h2 className="text-2xl font-black">Your Cart <span className="text-blue-600 ml-1">({cartItemCount})</span></h2>
              <button onClick={() => dispatch(setIsCartOpen(false))} className="text-gray-400 hover:text-red-500 p-2 rounded-full hover:bg-gray-50 dark:hover:bg-gray-900 transition-colors">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-8 space-y-8">
              {cartItems.length === 0 ? (
                <div className="text-center text-gray-400 mt-20 flex flex-col items-center gap-4">
                  <svg className="w-16 h-16 opacity-20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" /></svg>
                  <p className="text-lg font-medium">Your cart is feeling light.</p>
                </div>
              ) : (
                <ul className="space-y-8">
                  {cartItems.map((item: CartItem) => (
                    <li key={item.product.id} className="flex items-center gap-6 group">
                      {/* 👈 এখানে flex-shrink-0 কে shrink-0 করা হলো */}
                      <div className="w-20 h-20 bg-gray-50 dark:bg-gray-900 rounded-2xl overflow-hidden p-2 shrink-0 border border-gray-100 dark:border-gray-800">
                        <img src={getImageUrl(item.product.imageUrl)} alt={item.product.name} className="w-full h-full object-contain" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-sm font-bold truncate mb-1">{item.product.name}</h3>
                        <p className="text-blue-600 font-bold mb-3 text-xs uppercase tracking-wider">৳{item.product.price}</p>
                        <div className="flex items-center gap-4">
                          <div className="flex items-center bg-gray-50 dark:bg-gray-900 rounded-lg p-1 border border-gray-100 dark:border-gray-800">
                            <button onClick={() => dispatch(updateQuantity({ id: item.product.id, quantity: item.quantity - 1 }))} className="w-7 h-7 flex items-center justify-center hover:bg-white dark:hover:bg-gray-800 rounded-md transition-colors">-</button>
                            <span className="w-8 text-center text-xs font-bold">{item.quantity}</span>
                            <button onClick={() => dispatch(updateQuantity({ id: item.product.id, quantity: item.quantity + 1 }))} className="w-7 h-7 flex items-center justify-center hover:bg-white dark:hover:bg-gray-800 rounded-md transition-colors">+</button>
                          </div>
                          <button onClick={() => dispatch(removeFromCart(item.product.id))} className="text-gray-400 hover:text-red-500 transition-colors">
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
              <div className="p-8 border-t border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-900/50">
                <div className="flex justify-between items-center mb-8">
                  <span className="text-gray-500 font-bold uppercase text-xs tracking-widest">Estimated Total</span>
                  <span className="text-3xl font-black">৳{cartTotal.toLocaleString()}</span>
                </div>
                {/* 👈 এখানে rounded-[1.5rem] কে rounded-3xl করা হলো */}
                <button
                  onClick={handleCheckout}
                  disabled={processingCheckout}
                  className={`w-full py-5 rounded-3xl text-white font-bold text-lg shadow-2xl transition-all ${
                    processingCheckout ? "bg-blue-400 cursor-not-allowed scale-95" : "bg-blue-600 hover:bg-blue-700 shadow-blue-500/20 active:scale-95"
                  }`}
                >
                  {processingCheckout ? "Securing Payment..." : "Complete Order"}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}