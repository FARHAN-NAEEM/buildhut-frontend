"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import api from "../../../lib/axios";
// 👈 Redux ইমপোর্ট করা হলো
import { useDispatch } from "react-redux";
import { addToCart } from "../../../redux/cartSlice";

interface Product {
  id: string;
  name: string;
  shortDescription: string | null;
  price: number;
  imageUrl: string | null;
}

export default function ProductDetails() {
  const { id } = useParams();
  const router = useRouter();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);

  // 👈 Redux ডিসপ্যাচ
  const dispatch = useDispatch();

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const response = await api.get(`/products/${id}`);
        setProduct(response.data);
      } catch (error) {
        console.error("Error fetching product details:", error);
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchProduct();
  }, [id]);

  const getImageUrl = (url: string | null) => {
    if (!url) return "https://via.placeholder.com/600?text=No+Image+Available";
    return url.startsWith("http") ? url : `${process.env.NEXT_PUBLIC_API_URL}${url}`;
  };

  const handleAddToCart = () => {
    if (product) {
      dispatch(addToCart(product));
      // যেহেতু আমাদের শপিং কার্ট সাইডবারটা শুধু হোমপেজেই বানানো আছে, 
      // তাই এখানে আপাতত একটা অ্যালার্ট দেখাচ্ছি।
      alert("🎉 Product added to your global cart!");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex justify-center items-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col justify-center items-center bg-gray-50">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">Product not found!</h2>
        <Link href="/" className="text-blue-600 hover:underline">Back to Home</Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        <button 
          onClick={() => router.push('/')} 
          className="mb-8 flex items-center text-gray-600 hover:text-blue-600 transition-colors font-medium"
        >
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
          Back to Catalog
        </button>

        <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-100">
          <div className="md:flex">
            <div className="md:w-1/2 bg-gray-100 flex items-center justify-center p-8">
              <img
                src={getImageUrl(product.imageUrl)}
                alt={product.name}
                className="w-full h-auto max-h-125 object-contain rounded-xl shadow-sm"
              />
            </div>

            <div className="md:w-1/2 p-8 md:p-12 flex flex-col justify-center">
              <h1 className="text-4xl font-extrabold text-gray-900 mb-4 leading-tight">
                {product.name}
              </h1>
              
              <div className="flex items-center mb-6">
                <span className="text-3xl font-bold text-blue-600">৳{product.price}</span>
                <span className="ml-4 bg-green-100 text-green-700 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                  In Stock
                </span>
              </div>

              <div className="border-t border-b border-gray-100 py-6 mb-8">
                <h3 className="text-lg font-semibold text-gray-800 mb-2">Description</h3>
                <p className="text-gray-600 leading-relaxed text-lg">
                  {product.shortDescription || "No detailed description available for this product yet. Stay tuned for more updates!"}
                </p>
              </div>

              <div className="flex gap-4">
                {/* 👈 এখানে Redux এর ফাংশনটি কল করা হয়েছে */}
                <button 
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white text-lg font-bold py-4 px-6 rounded-2xl shadow-lg shadow-blue-200 transition-all active:scale-95"
                  onClick={handleAddToCart}
                >
                  Add to Cart
                </button>
              </div>

              <p className="mt-8 text-sm text-gray-400 flex items-center gap-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
                Secure transaction with BuildHut Protection
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}