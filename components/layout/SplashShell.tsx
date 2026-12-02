"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import TopNavbar from "@/components/layout/TopNavbar";
import SideDock from "@/components/layout/SideDock";
import Footer from "@/components/layout/Footer";
import FloatingChat from "@/components/layout/FloatingChat";

export default function SplashShell({ children }: { children: React.ReactNode }) {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const finishLoading = () => {
      window.setTimeout(() => setIsLoading(false), 900);
    };

    if (document.readyState === "complete") {
      finishLoading();
    } else {
      window.addEventListener("load", finishLoading, { once: true });
      const fallbackTimer = window.setTimeout(finishLoading, 1800);
      return () => {
        window.removeEventListener("load", finishLoading);
        window.clearTimeout(fallbackTimer);
      };
    }
  }, []);

  return (
    <>
      <AnimatePresence mode="wait">
        {isLoading && (
          <motion.div
            key="splash-loader"
            initial={{ opacity: 1 }}
            exit={{
              opacity: 0,
              transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
            }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-white dark:bg-slate-950"
          >
            <div className="relative flex h-32 w-32 items-center justify-center">
              {/* Rounded loading ring around the logo */}
              <motion.span
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 1.4, ease: "linear" }}
                className="absolute inset-0 rounded-full border-2 border-slate-200 border-t-indigo-600 border-r-indigo-400/50 dark:border-slate-800 dark:border-t-indigo-500"
              />

              {/* Logo flipping up and down */}
              <motion.div
                animate={{
                  y: [-10, 10, -10],
                  rotateX: [0, 180, 360],
                }}
                transition={{
                  repeat: Infinity,
                  duration: 2.2,
                  ease: "easeInOut",
                }}
                style={{ transformPerspective: 700 }}
                className="relative flex h-20 w-20 items-center justify-center rounded-full border border-slate-200 bg-slate-50 p-3 shadow-md dark:border-transparent dark:bg-slate-900/90 dark:shadow-lg dark:shadow-indigo-500/20"
              >
                <Image
                  src="/logo.png"
                  alt="MIQSPIRE DIGITAL Logo"
                  width={64}
                  height={64}
                  priority
                  className="h-full w-full object-contain"
                />
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Layout & Content (appears normally once preloader finishes) */}
      <div
        className={`transition-opacity duration-500 ${
          isLoading ? "pointer-events-none opacity-0" : "opacity-100"
        }`}
      >
        <TopNavbar />
        <SideDock />
        <main className="relative z-0 isolate">{children}</main>
        <FloatingChat />
        <Footer />
      </div>
    </>
  );
}