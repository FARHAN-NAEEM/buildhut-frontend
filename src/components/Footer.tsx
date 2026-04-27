"use client";

import Link from "next/link";

const whatsappNumber = "8801798703826";
const whatsappMessage = encodeURIComponent("Hello BuildHut, I need help with a product.");

const companyLinks = [
  { label: "About Us", href: "/about" },
  { label: "Branches", href: "/branches" },
  { label: "Warranty", href: "/warranty" },
  { label: "Repair and Services", href: "/repair" },
  { label: "EMI", href: "/emi" },
  { label: "Glossary", href: "/glossary" },
  { label: "Blog", href: "/blog" },
];

const supportLinks = [
  { label: "Order Procedure", href: "/order-procedure" },
  { label: "Return, Refund & Cancellation", href: "/return-policy" },
  { label: "Payment Method", href: "/payment-method" },
  { label: "Terms & Conditions", href: "/terms" },
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Cookie Policy", href: "/cookies" },
  { label: "Digital Commerce Policy 2026", href: "/digital-policy" },
];

function SocialIcon({ label, href, children }: { label: string; href: string; children: React.ReactNode }) {
  const isExternal = href.startsWith("http");

  return (
    <Link
      href={href}
      aria-label={label}
      {...(isExternal ? { target: "_blank", rel: "noreferrer" } : {})}
      className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-slate-600 shadow-sm ring-1 ring-slate-200 transition hover:bg-blue-600 hover:text-white"
    >
      {children}
    </Link>
  );
}

export default function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <>
      <footer className="border-t border-slate-200 bg-white text-slate-950">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[1.15fr_1fr_1.1fr_1.25fr] lg:gap-10 lg:px-8">
          <div>
            <Link href="/" className="inline-flex text-3xl font-black uppercase italic tracking-tight text-slate-950">
              Build<span className="text-blue-500">Hut</span>
            </Link>
            <div className="mt-5 flex flex-wrap gap-2">
              <SocialIcon label="Facebook" href="https://www.facebook.com">
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
                  <path d="M14 8.5h2V5.2A15 15 0 0 0 13.1 5c-2.9 0-4.9 1.8-4.9 5v2.8H5v3.7h3.2V24h4v-7.5h3.1l.5-3.7h-3.6v-2.4c0-1.1.3-1.9 1.8-1.9Z" />
                </svg>
              </SocialIcon>
              <SocialIcon label="X" href="https://x.com">
                <span className="text-xs font-black">X</span>
              </SocialIcon>
              <SocialIcon label="YouTube" href="https://www.youtube.com">
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
                  <path d="M21.6 7.2s-.2-1.5-.8-2.2c-.8-.8-1.7-.8-2.1-.9C15.8 3.9 12 3.9 12 3.9s-3.8 0-6.7.2c-.4.1-1.3.1-2.1.9-.6.7-.8 2.2-.8 2.2S2.2 9 2.2 10.8v1.7c0 1.8.2 3.6.2 3.6s.2 1.5.8 2.2c.8.8 1.9.8 2.4.9 1.8.2 6.4.2 6.4.2s3.8 0 6.7-.2c.4-.1 1.3-.1 2.1-.9.6-.7.8-2.2.8-2.2s.2-1.8.2-3.6v-1.7c0-1.8-.2-3.6-.2-3.6ZM10.1 14.5V8.4l5.8 3.1-5.8 3Z" />
                </svg>
              </SocialIcon>
              <SocialIcon label="Instagram" href="https://www.instagram.com">
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <rect x="5" y="5" width="14" height="14" rx="4" />
                  <circle cx="12" cy="12" r="3" />
                  <path d="M16.8 7.2h.01" strokeLinecap="round" />
                </svg>
              </SocialIcon>
              <SocialIcon label="LinkedIn" href="https://www.linkedin.com">
                <span className="text-[11px] font-black">in</span>
              </SocialIcon>
            </div>

            <Link
              href="/customer-service"
              className="mt-5 inline-flex rounded-md bg-rose-600 px-3 py-2 text-sm font-black text-white shadow-sm transition hover:bg-rose-500"
            >
              Complaint Box
            </Link>

            <div className="mt-5">
              <Link
                href="/customer-service"
                className="inline-flex rounded border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-black text-blue-700 transition hover:bg-blue-600 hover:text-white"
              >
                Didn't find your product?
              </Link>
              <div className="mt-3 flex max-w-xs gap-2">
                <input
                  type="text"
                  placeholder="Enter Order or Phone no"
                  className="min-w-0 flex-1 rounded border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-950 outline-none focus:border-blue-500"
                />
                <button className="rounded border border-blue-500 px-3 py-2 text-sm font-black text-blue-700 transition hover:bg-blue-600 hover:text-white">
                  Track
                </button>
              </div>
            </div>
          </div>

          <nav className="border-slate-200 lg:border-l lg:pl-8" aria-label="Company footer links">
            <ul className="space-y-2 text-sm font-semibold text-slate-600">
              {companyLinks.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="transition hover:text-blue-600">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav className="border-slate-200 lg:border-l lg:pl-8" aria-label="Support footer links">
            <ul className="space-y-2 text-sm font-semibold text-slate-600">
              {supportLinks.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="transition hover:text-blue-600">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="border-slate-200 lg:border-l lg:pl-8">
            <h2 className="text-base font-black">Contact Us</h2>
            <div className="mt-4 space-y-2 text-sm font-semibold leading-6 text-slate-600">
              <p>Head Office:</p>
              <p>221B Baker Street</p>
              <p>London, UK</p>
              <p className="pt-2">USA Office:</p>
              <p>1600 Amphitheatre Parkway</p>
              <p>California, USA</p>
              <p className="flex items-center gap-2">
                <span className="text-blue-700">Phone:</span>
                <span>999</span>
              </p>
              <Link
                href={`https://wa.me/${whatsappNumber}?text=${whatsappMessage}`}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 text-emerald-600 transition hover:text-emerald-500"
              >
                <WhatsAppGlyph className="h-4 w-4" />
                +8801798703826 (Message only)
              </Link>
              <Link href="/branches" className="flex items-center gap-2 text-blue-600 transition hover:text-blue-500">
                <span className="text-red-500">Map:</span>
                See in Map
              </Link>
            </div>
          </div>
        </div>

        <div className="mx-auto max-w-7xl border-t border-slate-100 px-4 pb-8 pt-5 text-center text-xs font-semibold leading-6 text-slate-500 sm:px-6 lg:px-8">
          <p>Prices are subject to change without any prior notice.</p>
          <p>Product data used in this website is based solely on its manufacturer provided information. Authenticity and accuracy are their responsibility only.</p>
          <p>BuildHut Computers © 2026 All Rights Reserved. Designed by BuildHut Computers Ltd.</p>
        </div>
      </footer>

      <div className="fixed bottom-6 right-5 z-50 flex flex-col items-center gap-3">
        <button
          type="button"
          onClick={scrollToTop}
          aria-label="Back to top"
          className="flex h-12 w-12 items-center justify-center rounded-md bg-white text-blue-700 shadow-lg ring-1 ring-slate-200 transition hover:bg-blue-50"
        >
          <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true">
            <path d="M5 15l7-7 7 7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <Link
          href={`https://wa.me/${whatsappNumber}?text=${whatsappMessage}`}
          target="_blank"
          rel="noreferrer"
          aria-label="Message BuildHut on WhatsApp"
          className="flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-xl shadow-black/30 ring-4 ring-white/15 transition hover:scale-105 hover:bg-[#1ebe5d]"
        >
          <WhatsAppGlyph className="h-8 w-8" />
        </Link>
      </div>
    </>
  );
}

function WhatsAppGlyph({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} fill="currentColor" aria-hidden="true">
      <path d="M16 3C8.8 3 3 8.7 3 15.8c0 2.4.7 4.7 1.9 6.7L3.6 29l6.7-1.8c1.8 1 3.7 1.5 5.8 1.5 7.1 0 12.9-5.7 12.9-12.8C29 8.7 23.2 3 16 3Zm0 23.5c-1.9 0-3.7-.5-5.2-1.4l-.4-.2-3.9 1 1-3.8-.2-.4c-1.1-1.7-1.7-3.7-1.7-5.8 0-5.9 4.7-10.6 10.5-10.6s10.5 4.7 10.5 10.6c0 5.8-4.8 10.6-10.6 10.6Zm5.8-7.9c-.3-.2-1.9-.9-2.2-1-.3-.1-.5-.2-.7.2-.2.3-.8 1-.9 1.2-.2.2-.3.2-.6.1-.3-.2-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6l.5-.6c.2-.2.2-.3.3-.5.1-.2.1-.4 0-.6-.1-.2-.7-1.7-1-2.3-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.2 1.2-1.2 2.9s1.2 3.3 1.4 3.5c.2.3 2.4 3.7 5.8 5.1.8.3 1.4.5 1.9.7.8.3 1.5.2 2.1.1.6-.1 1.9-.8 2.1-1.5.3-.7.3-1.4.2-1.5-.1-.2-.3-.3-.6-.5Z" />
    </svg>
  );
}
