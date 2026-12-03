"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Menu, X, ArrowUpRight } from "lucide-react";
import { ThemeToggleButton } from "@/components/ui/ThemeToggle";

const NAV_ITEMS = [
  { label: "Home", href: "/" },
  { label: "Services", href: "/services" },
  { label: "Portfolio", href: "/portfolio" },
  { label: "How It Works", href: "/how-it-works" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export default function TopNavbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const lastScrollY = useRef(0);

  useEffect(() => {
    const handleScroll = () => {
      const currentY = window.scrollY;
      const delta = currentY - lastScrollY.current;

      // Always show at very top or when mobile drawer is open
      if (currentY <= 24 || mobileOpen) {
        setHidden(false);
      } else if (delta > 8 && currentY > 80) {
        // Scrolling down
        setHidden(true);
      } else if (delta < -8) {
        // Scrolling up
        setHidden(false);
      }

      lastScrollY.current = currentY;
    };

    lastScrollY.current = window.scrollY;
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [mobileOpen]);

  return (
    <>
      <header
        className={`layout-sticky-header sticky top-0 z-40 w-full border-b border-slate-200/90 bg-white/85 backdrop-blur-md transition-transform duration-300 ease-in-out dark:border-slate-800/80 dark:bg-slate-950/80 ${
          hidden ? "-translate-y-full" : "translate-y-0"
        }`}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Left Corner: Logo */}
          <Link href="/" className="flex items-center gap-2.5">
            <Image
              src="/logo.png"
              alt="MIQSPIRE DIGITAL Logo"
              width={36}
              height={36}
              priority
              className="h-9 w-9 rounded-lg object-contain"
            />
            <span className="font-aisha text-2xl tracking-tight text-slate-900 dark:text-white">
              MIQSPIRE{" "}
              <span className="text-indigo-600 dark:text-indigo-400">DIGITAL</span>
            </span>
          </Link>

          {/* Center: Nav Items (Desktop) */}
          <nav className="hidden items-center gap-7 md:flex">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="font-aisha text-xl text-slate-700 transition hover:text-indigo-600 dark:text-slate-300 dark:hover:text-white"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Right Controls: Theme Toggle + Explore (Desktop) + Menu (Mobile) */}
          <div className="flex items-center gap-3">
            <ThemeToggleButton />

            <div className="hidden md:flex md:items-center">
              <Link
                href="/services"
                className="font-sans inline-flex items-center gap-1.5 rounded-full bg-indigo-600 px-5 py-2 text-sm text-white transition-transform duration-300 ease-in-out hover:scale-105 hover:bg-indigo-700 dark:hover:bg-indigo-500"
              >
                Explore <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>

            <button
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="font-aisha inline-flex items-center justify-center rounded-lg p-2 text-xl text-slate-700 hover:bg-slate-100 hover:text-slate-900 md:hidden dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
            >
              <Menu className="h-6 w-6" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Slide-Out Side Menu */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/40 backdrop-blur-sm md:hidden dark:bg-black/60">
          <div className="flex h-full w-72 flex-col justify-between border-l border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-950">
            <div>
              <div className="flex items-center justify-between border-b border-slate-200 pb-4 dark:border-slate-800">
                <span className="font-aisha text-2xl text-slate-900 dark:text-white">
                  MIQSPIRE DIGITAL
                </span>
                <button
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close menu"
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <nav className="mt-6 flex flex-col gap-4">
                {NAV_ITEMS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="font-aisha rounded-lg px-3 py-2 text-xl text-slate-700 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-900 dark:hover:text-white"
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>
            </div>

            <Link
              href="/services"
              onClick={() => setMobileOpen(false)}
              className="font-aisha flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3 text-xl text-white hover:bg-indigo-700 dark:hover:bg-indigo-500"
            >
              Explore <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      )}
    </>
  );
}