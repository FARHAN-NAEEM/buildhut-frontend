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
      <div className="hidden border-b border-slate-200 bg-white py-2 text-xs text-slate-600 md:block">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center">
          <div className="flex gap-6 items-center">
            <span className="flex cursor-pointer items-center gap-2 font-semibold hover:text-blue-600"><svg className="w-3.5 h-3.5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg> 999</span>
            <span className="flex cursor-pointer items-center gap-2 font-semibold hover:text-blue-600"><svg className="w-3.5 h-3.5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg> info@buildhut.com</span>
          </div>
          <div className="flex gap-6 font-bold">
            <Link href="/customer-service" className="flex items-center gap-1 hover:text-blue-600">Customer Service</Link>
            <Link href="/offers" className="flex items-center gap-1 hover:text-blue-600">Offer</Link>
            <Link href="/new-arrivals" className="flex items-center gap-1 hover:text-blue-600">New Arrival</Link>
            <Link href="/branches" className="flex items-center gap-1 hover:text-blue-600">Store</Link>
          </div>
        </div>
      </div>

      {/* 2. Main Navbar (Logo, Search, Actions) */}
      <div className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 py-4 shadow-sm backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4 md:gap-8">
          
          {/* Logo */}
          <Link href="/" className="text-3xl font-black tracking-tighter text-slate-950 uppercase italic">
            Build<span className="text-blue-500">Hut</span>
          </Link>

          {/* Dummy Search Bar (Ryans Style) - আসল সার্চ page.tsx এ আছে */}
          <div className="flex-1 w-full max-w-2xl flex">
            <input 
              type="text" 
              placeholder="Enter your Keyword..." 
              className="w-full rounded-l-md border border-r-0 border-slate-200 bg-slate-50 px-4 py-2 text-sm text-slate-900 shadow-inner focus:border-blue-500 focus:outline-none"
            />
            <button className="bg-blue-600 hover:bg-blue-700 text-white px-5 rounded-r-md transition-colors">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
            </button>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-5">
            
            {/* System Builder Button (Ryans Style) */}
            <div className="hidden lg:flex items-center gap-2">
              <Link href="/pc-builder" className="rounded border border-blue-600 bg-blue-50 px-3 py-1.5 text-xs font-bold uppercase text-blue-700 transition-colors hover:bg-blue-600 hover:text-white">
                PC Builder
              </Link>
              <Link href="/cc-camera-builder" className="rounded border border-amber-400 bg-amber-50 px-3 py-1.5 text-xs font-bold uppercase text-amber-700 transition-colors hover:bg-amber-400 hover:text-slate-950">
                CC Builder
              </Link>
            </div>

            {/* Theme Toggle Button */}
            <button onClick={() => dispatch(toggleTheme())} className="rounded-full border border-slate-200 bg-slate-50 p-2 text-slate-700 transition-colors hover:border-blue-300 hover:text-blue-700">
              {theme === "light" ? (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" /></svg>
              ) : (
                <svg className="w-5 h-5 text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.364 6.364l-.707-.707M6.364 17.636l-.707.707M17.636 6.364l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
              )}
            </button>

            {/* Cart Button */}
            <button onClick={() => dispatch(setIsCartOpen(true))} className="relative rounded-full border border-slate-200 bg-slate-50 p-2 text-slate-700 transition-colors hover:border-blue-300 hover:text-blue-700">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
              {cartItemCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                  {cartItemCount}
                </span>
              )}
            </button>

            {/* User Profile Dropdown */}
            <div className="relative">
              <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="rounded-full border border-slate-200 bg-slate-50 p-2 text-slate-700 transition-colors hover:border-blue-300 hover:text-blue-700">
                 <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
              </button>
              {isMenuOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setIsMenuOpen(false)}></div>
                  <div className="absolute right-0 z-20 mt-3 w-48 rounded border border-gray-200 bg-white py-1 shadow-2xl">
                    <Link href="/dashboard" className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100" onClick={() => setIsMenuOpen(false)}>
                      My Orders
                    </Link>
                    <button className="flex w-full items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50" onClick={handleLogout}>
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
      <div className="hidden border-b border-slate-200 bg-white text-sm text-slate-700 md:block">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex gap-6 py-3 font-bold overflow-x-auto whitespace-nowrap">
          <Link href="/?category=desktop-and-server-desktop-pc" className="hover:text-blue-600">Desktop</Link>
          <Link href="/?category=laptop" className="hover:text-blue-600">Laptop</Link>
          <Link href="/?category=desktop-and-server-desktop-component-processor" className="hover:text-blue-600">Processor</Link>
          <Link href="/?category=monitor" className="hover:text-blue-600">Monitor</Link>
          <Link href="/?category=desktop-and-server-desktop-component-motherboard" className="hover:text-blue-600">Motherboard</Link>
          <Link href="/?category=desktop-and-server-desktop-component-graphics-card" className="hover:text-blue-600">Graphics Card</Link>
          <Link href="/?category=accessories" className="hover:text-blue-600">Accessories</Link>
          <Link href="/?category=network" className="hover:text-blue-600">Networking</Link>
          <Link href="/offers" className="text-rose-700 hover:text-rose-600">Offer</Link>
          <Link href="/new-arrivals" className="text-blue-700 hover:text-blue-600">New Arrival</Link>
          <Link href="/pc-builder" className="text-blue-700 hover:text-blue-600">PC Builder</Link>
          <Link href="/cc-camera-builder" className="text-blue-700 hover:text-blue-600">CC Camera Builder</Link>
        </div>
      </div>
    </header>
  );
}
