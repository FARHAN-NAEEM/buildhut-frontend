"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import api from "../../lib/axios";

interface OrderItem {
  id: string;
  product: {
    name: string;
    imageUrl: string | null;
  };
  quantity: number;
  price: number;
}

interface Order {
  id: string;
  totalAmount: number;
  status: "PENDING" | "PROCESSING" | "SHIPPED" | "DELIVERED" | "CANCELLED";
  createdAt: string;
  orderItems: OrderItem[];
}

export default function DashboardPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        // 🛠️ 404 এরর ফিক্স করা হলো: সঠিক রাউট হলো /orders/my-orders
        const response = await api.get("/orders/my-orders");
        setOrders(response.data);
      } catch (error) {
        console.error("Failed to fetch orders:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  // 🛠️ ড্যাশবোর্ডেও যেন ছবি ব্রোকেন না হয়, তাই সেফ ইমেজ লিংকিং লজিক অ্যাড করা হলো
  const getImageUrl = (url: string | null) => {
    if (!url) return "https://via.placeholder.com/100?text=No+Image";
    if (url.startsWith("http")) return url;
    
    const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
    const cleanBase = baseUrl.endsWith('/') ? baseUrl.slice(0, -1) : baseUrl;
    const cleanUrl = url.startsWith('/') ? url : `/${url}`;
    
    return `${cleanBase}${cleanUrl}`;
  };

  // 🎨 ডার্ক মোডের জন্য স্ট্যাটাস কালার আপডেট করা হলো
  const getStatusColor = (status: string) => {
    switch (status) {
      case "PROCESSING": return "bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-800/50";
      case "DELIVERED": return "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 border border-green-200 dark:border-green-800/50";
      case "CANCELLED": return "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-800/50";
      default: return "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-700";
    }
  };

  if (loading) {
    return (
      <div className="min-h-[80vh] flex flex-col justify-center items-center gap-4">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
        <p className="text-gray-500 dark:text-gray-400 font-medium animate-pulse">Loading your order history...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8 transition-colors duration-300">
      <div className="mb-12">
        <h1 className="text-4xl font-black text-gray-900 dark:text-white tracking-tight">User Dashboard</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-2 font-medium">Manage your orders and track their delivery status.</p>
      </div>

      {orders.length === 0 ? (
        <div className="text-center bg-gray-50 dark:bg-gray-900/50 p-16 rounded-[2.5rem] border border-gray-100 dark:border-gray-800/50 shadow-sm flex flex-col items-center">
          <svg className="w-20 h-20 text-gray-300 dark:text-gray-700 mb-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" /></svg>
          <p className="text-2xl font-bold text-gray-900 dark:text-white mb-2">No orders found</p>
          <p className="text-gray-500 dark:text-gray-400 mb-8">Looks like you haven't placed any orders yet.</p>
          <Link href="/" className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-8 rounded-xl shadow-lg shadow-blue-500/30 transition-all active:scale-95">
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="space-y-8">
          {orders.map((order) => (
            <div key={order.id} className="bg-white dark:bg-gray-900/50 rounded-4xl shadow-sm hover:shadow-xl dark:hover:shadow-blue-900/10 border border-gray-100 dark:border-gray-800 overflow-hidden transition-all duration-300">
              
              {/* Order Header */}
              <div className="bg-gray-50 dark:bg-gray-900/80 px-8 py-5 flex flex-wrap justify-between items-center gap-6 border-b border-gray-100 dark:border-gray-800">
                <div>
                  <p className="text-xs text-gray-400 dark:text-gray-500 uppercase font-black tracking-widest mb-1">Order ID</p>
                  <p className="text-sm font-mono font-bold text-gray-700 dark:text-gray-300">#{order.id.slice(-8).toUpperCase()}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400 dark:text-gray-500 uppercase font-black tracking-widest mb-1">Date Placed</p>
                  <p className="text-sm font-bold text-gray-700 dark:text-gray-300">{new Date(order.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400 dark:text-gray-500 uppercase font-black tracking-widest mb-1">Total Amount</p>
                  <p className="text-lg font-black text-gray-900 dark:text-white">৳{order.totalAmount.toLocaleString()}</p>
                </div>
                <div>
                  <span className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest ${getStatusColor(order.status)}`}>
                    {order.status}
                  </span>
                </div>
              </div>

              {/* Order Items */}
              <div className="p-8">
                <ul className="divide-y divide-gray-100 dark:divide-gray-800">
                  {order.orderItems.map((item) => (
                    <li key={item.id} className="py-5 flex items-center gap-6 first:pt-0 last:pb-0">
                      <div className="w-20 h-20 bg-gray-50 dark:bg-gray-950 border border-gray-100 dark:border-gray-800 rounded-2xl overflow-hidden shrink-0 p-2">
                        <img 
                          src={getImageUrl(item.product.imageUrl)} 
                          alt={item.product.name} 
                          className="w-full h-full object-contain hover:scale-110 transition-transform duration-500"
                          onError={(e) => { (e.target as HTMLImageElement).src = "https://via.placeholder.com/100?text=No+Image"; }}
                        />
                      </div>
                      <div className="flex-1">
                        <h4 className="text-lg font-bold text-gray-900 dark:text-white mb-1 line-clamp-1">{item.product.name}</h4>
                        <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Qty: {item.quantity} × <span className="text-blue-600 dark:text-blue-400">৳{item.price.toLocaleString()}</span></p>
                      </div>
                      <p className="text-lg font-black text-gray-900 dark:text-white">৳{(item.quantity * item.price).toLocaleString()}</p>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}