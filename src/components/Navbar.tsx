"use client";

import { useState } from "react";
import Link from "next/link";
import { useSelector, useDispatch } from "react-redux";
import { RootState } from "../redux/store";
import { setIsCartOpen, toggleTheme } from "../redux/cartSlice";
import { logout } from "../lib/axios";

export default function Navbar() {
  const dispatch = useDispatch();
  const theme = useSelector((state: RootState) => state.cart.theme);
  const cartItems = useSelector((state: RootState) => state.cart.items);
  const cartItemCount = cartItems.reduce((count, item) => count + item.quantity, 0);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleLogout = () => {
    setIsMenuOpen(false);
    logout();
  };

  return (
    <header className="w-full">
      {/* 1. Top Mini Bar (Contact & Links) */}
      <div className="bg-[#081621] text-gray-300 text-xs py-2 hidden md:block border-b border-gray-700/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center">
          <div className="flex gap-6 items-center">
            <span className="flex items-center gap-2 hover:text-white cursor-pointer"><svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg> 16 810</span>
            <span className="flex items-center gap-2 hover:text-white cursor-pointer"><svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg> info@buildhut.com</span>
          </div>
          <div className="flex gap-6 font-medium">
            <Link href="#" className="hover:text-white flex items-center gap-1">Customer Service</Link>
            <Link href="#" className="hover:text-white flex items-center gap-1">Offer</Link>
            <Link href="#" className="hover:text-white flex items-center gap-1">New Arrival</Link>
            <Link href="#" className="hover:text-white flex items-center gap-1">Store</Link>
          </div>
        </div>
      </div>

      {/* 2. Main Navbar (Logo, Search, Actions) */}
      <div className="bg-[#081621] py-4 sticky top-0 z-40 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4 md:gap-8">
          
          {/* Logo */}
          <Link href="/" className="text-3xl font-black tracking-tighter text-white uppercase italic">
            Build<span className="text-blue-500">Hut</span>
          </Link>

          {/* Dummy Search Bar (Ryans Style) - আসল সার্চ page.tsx এ আছে */}
          <div className="flex-1 w-full max-w-2xl flex">
            <input 
              type="text" 
              placeholder="Enter your Keyword..." 
              className="w-full px-4 py-2 text-sm text-gray-900 bg-white rounded-l-md focus:outline-none"
            />
            <button className="bg-blue-600 hover:bg-blue-700 text-white px-5 rounded-r-md transition-colors">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
            </button>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-5">
            
            {/* System Builder Button (Ryans Style) */}
            <div className="hidden lg:flex items-center gap-2">
              <Link href="/pc-builder" className="border border-yellow-500 text-yellow-500 hover:bg-yellow-500 hover:text-black px-3 py-1.5 text-xs font-bold uppercase rounded transition-colors">
                PC Builder
              </Link>
              <Link href="/cc-camera-builder" className="border border-yellow-500 text-yellow-500 hover:bg-yellow-500 hover:text-black px-3 py-1.5 text-xs font-bold uppercase rounded transition-colors">
                CC Builder
              </Link>
            </div>

            {/* Theme Toggle Button */}
            <button onClick={() => dispatch(toggleTheme())} className="text-gray-300 hover:text-white transition-colors">
              {theme === "light" ? (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" /></svg>
              ) : (
                <svg className="w-5 h-5 text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.364 6.364l-.707-.707M6.364 17.636l-.707.707M17.636 6.364l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
              )}
            </button>

            {/* Cart Button */}
            <button onClick={() => dispatch(setIsCartOpen(true))} className="relative text-gray-300 hover:text-white transition-colors">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
              {cartItemCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                  {cartItemCount}
                </span>
              )}
            </button>

            {/* User Profile Dropdown */}
            <div className="relative">
              <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="text-gray-300 hover:text-white transition-colors">
                 <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
              </button>
              {isMenuOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setIsMenuOpen(false)}></div>
                  <div className="absolute right-0 mt-3 w-48 bg-white dark:bg-gray-900 rounded shadow-2xl border border-gray-200 dark:border-gray-700 py-1 z-20">
                    <Link href="/dashboard" className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800" onClick={() => setIsMenuOpen(false)}>
                      My Orders
                    </Link>
                    <button className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20" onClick={handleLogout}>
                      Logout
                    </button>
                  </div>
                </>
              )}
            </div>

          </div>
        </div>
      </div>

      {/* 3. Category Links Bar */}
      <div className="bg-[#0f2231] text-white text-sm hidden md:block shadow-inner">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex gap-6 py-3 font-bold overflow-x-auto whitespace-nowrap">
          <Link href="#" className="hover:text-blue-400">Desktop</Link>
          <Link href="#" className="hover:text-blue-400">Laptop</Link>
          <Link href="#" className="hover:text-blue-400">Processor</Link>
          <Link href="#" className="hover:text-blue-400">Monitor</Link>
          <Link href="#" className="hover:text-blue-400">Motherboard</Link>
          <Link href="#" className="hover:text-blue-400">Graphics Card</Link>
          <Link href="#" className="hover:text-blue-400">Accessories</Link>
          <Link href="#" className="hover:text-blue-400">Networking</Link>
          <Link href="/pc-builder" className="hover:text-blue-400">PC Builder</Link>
          <Link href="/cc-camera-builder" className="hover:text-blue-400">CC Camera Builder</Link>
        </div>
      </div>
    </header>
  );
}
