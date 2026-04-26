"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

function SuccessContent() {
  const searchParams = useSearchParams();
  // পেমেন্ট গেটওয়ে বা ব্যাকএন্ড থেকে ট্রানজেকশন আইডি আসলে সেটা ধরবে
  const tranId = searchParams.get("tran_id") || searchParams.get("transactionId");

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center items-center px-4 sm:px-6 lg:px-8">
      <div className="bg-white p-8 rounded-2xl shadow-xl max-w-md w-full text-center transform transition-all">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg className="w-10 h-10 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h1 className="text-3xl font-extrabold text-gray-900 mb-2">Payment Successful! 🎉</h1>
        <p className="text-gray-600 mb-6 text-lg">Thank you for your purchase. Your order has been confirmed.</p>
        
        {tranId && (
          <div className="bg-gray-50 rounded-lg p-4 mb-6 border border-gray-200">
            <p className="text-sm text-gray-500 mb-1 font-medium">Transaction ID</p>
            <p className="font-mono text-gray-900 font-bold">{tranId}</p>
          </div>
        )}
        
        <Link 
          href="/" 
          className="inline-block w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-4 rounded-xl transition-colors shadow-sm"
        >
          Continue Shopping
        </Link>
      </div>
    </div>
  );
}

export default function SuccessPage() {
  return (
    // useSearchParams ব্যবহার করলে Suspense এর ভেতর রাখাটা Next.js এর বেস্ট প্র্যাকটিস
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
      <SuccessContent />
    </Suspense>
  );
}