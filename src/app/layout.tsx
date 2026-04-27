import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Footer from "../components/Footer";
import { ReduxProvider } from "../redux/ReduxProvider";
import Navbar from "../components/Navbar"; // 👈 ন্যাভবার ইমপোর্ট
import CartSidebar from "../components/CartSidebar"; // 👈 কার্ট সাইডবার ইমপোর্ট
import ThemeProvider from "../components/ThemeProvider"; // 👈 থিম প্রোভাইডার ইমপোর্ট

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "BuildHut",
  description: "Your ultimate e-commerce destination",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      {/* bg-white dark:bg-gray-950 ক্লাসগুলো থিম অনুযায়ী ব্যাকগ্রাউন্ড চেঞ্জ করবে */}
      <body className="min-h-full flex flex-col bg-[#f6f8fb] text-slate-950 transition-colors duration-300" suppressHydrationWarning>
        <ReduxProvider>
          <ThemeProvider> {/* 🌓 থিম ম্যানেজমেন্টের জন্য */}
            <Navbar />
            <main className="flex-1">
              {children}
            </main>
            <Footer />
            <CartSidebar />
          </ThemeProvider>
        </ReduxProvider>
      </body>
    </html>
  );
}
