"use client";

import { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { RootState } from "../redux/store";
import { removeFromCart, updateQuantity, setIsCartOpen } from "../redux/cartSlice";
import api from "../lib/axios";

// TypeScript-এর জন্য CartItem ইন্টারফেস
interface CartItem {
  product: { id: string; name: string; price: number; imageUrl: string | null; };
  quantity: number;
}

export default function CartSidebar() {
  const dispatch = useDispatch();
  const cartItems = useSelector((state: RootState) => state.cart.items);
  const isCartOpen = useSelector((state: RootState) => state.cart.isCartOpen);
  const [processingCheckout, setProcessingCheckout] = useState(false);

  const cartTotal = cartItems.reduce((total: number, item: CartItem) => total + item.product.price * item.quantity, 0);
  const cartItemCount = cartItems.reduce((count: number, item: CartItem) => count + item.quantity, 0);

  const getImageUrl = (url: string | null) => {
    if (!url) return "https://via.placeholder.com/300?text=No+Image";
    if (url.startsWith("http")) return url;
    const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
    return `${baseUrl.replace(/\/$/, "")}${url.startsWith("/") ? url : `/${url}`}`;
  };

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
      if (paymentResponse.data?.url) {
        localStorage.removeItem("buildhut_cart");
        window.location.href = paymentResponse.data.url;
      }
    } catch (error: any) {
      console.error("Checkout error:", error);
      alert("Checkout failed. Make sure you are logged in.");
    } finally {
      setProcessingCheckout(false);
    }
  };

  if (!isCartOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden flex justify-end">
      <div 
        className="absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity" 
        onClick={() => dispatch(setIsCartOpen(false))}
      ></div>
      
      <div className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col animate-slide-in-right">
        <div className="flex items-center justify-between p-6 border-b border-gray-100 bg-gray-50">
          <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            Your Cart <span className="bg-blue-100 text-blue-800 text-sm py-1 px-3 rounded-full">{cartItemCount} Items</span>
          </h2>
          <button onClick={() => dispatch(setIsCartOpen(false))} className="text-gray-400 hover:text-red-500 transition-colors p-2 rounded-full hover:bg-red-50">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 bg-white">
          {cartItems.length === 0 ? (
            <div className="text-center text-gray-500 mt-20 flex flex-col items-center">
              <svg className="w-20 h-20 text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
              <p className="text-lg font-medium">Your cart is completely empty.</p>
            </div>
          ) : (
            <ul className="space-y-6">
              {cartItems.map((item: CartItem) => (
                <li key={item.product.id} className="flex items-center gap-4 border-b border-gray-100 pb-4">
                  {/* 👈 এক্সট্রা .product রিমুভ করা হয়েছে */}
                  <img src={getImageUrl(item.product.imageUrl)} alt={item.product.name} className="w-16 h-16 object-cover rounded-lg border" />
                  <div className="flex-1">
                    <h3 className="text-sm font-bold text-gray-900 line-clamp-1">{item.product.name}</h3>
                    <p className="text-sm text-blue-600 font-semibold mb-2">৳{item.product.price}</p>
                    <div className="flex items-center gap-3">
                      <button onClick={() => dispatch(updateQuantity({ id: item.product.id, quantity: item.quantity - 1 }))} className="w-8 h-8 flex items-center justify-center bg-gray-100 hover:bg-gray-200 rounded-full text-gray-600 font-bold transition-colors">-</button>
                      <span className="text-sm font-bold w-4 text-center">{item.quantity}</span>
                      <button onClick={() => dispatch(updateQuantity({ id: item.product.id, quantity: item.quantity + 1 }))} className="w-8 h-8 flex items-center justify-center bg-gray-100 hover:bg-gray-200 rounded-full text-gray-600 font-bold transition-colors">+</button>
                    </div>
                  </div>
                  <button onClick={() => dispatch(removeFromCart(item.product.id))} className="text-gray-300 hover:text-red-500 p-2 transition-colors">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {cartItems.length > 0 && (
          <div className="p-6 border-t border-gray-200 bg-white shadow-[0_-10px_15px_-3px_rgba(0,0,0,0.05)]">
            <div className="flex justify-between items-center mb-6">
              <span className="text-lg font-medium text-gray-600">Subtotal</span>
              <span className="text-3xl font-extrabold text-gray-900">৳{cartTotal}</span>
            </div>
            <button
              onClick={handleCheckout}
              disabled={processingCheckout}
              className={`w-full py-4 rounded-xl text-white font-bold text-lg shadow-lg transition-all ${
                processingCheckout ? "bg-blue-400 cursor-not-allowed scale-95" : "bg-blue-600 hover:bg-blue-700 hover:shadow-blue-500/30"
              }`}
            >
              {processingCheckout ? "Processing..." : "Proceed to Checkout"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
