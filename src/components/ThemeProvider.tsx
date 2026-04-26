"use client";

import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { RootState } from "../redux/store";

export default function ThemeProvider({ children }: { children: React.ReactNode }) {
  const theme = useSelector((state: RootState) => state.cart.theme);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    // Redux স্টেট অনুযায়ী HTML ট্যাগে 'dark' ক্লাস যোগ বা রিমুভ করা
    if (theme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [theme]);

  // Hydration mismatch এড়াতে মাউন্ট না হওয়া পর্যন্ত কন্টেন্ট দেখাবে না
  if (!mounted) return <div className="invisible">{children}</div>;

  return <>{children}</>;
}