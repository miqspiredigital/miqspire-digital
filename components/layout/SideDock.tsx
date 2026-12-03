"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import {
  Eye,
  Star,
  Shield,
  Layers,
  Sliders,
  Headset,
  UserPlus,
} from "lucide-react";

const SECTION_LINKS = [
  { id: "hero", label: "Overview", href: "/#hero", icon: Eye },
  { id: "capabilities", label: "Features", href: "/#capabilities", icon: Star },
  { id: "budget-model", label: "Budget Model", href: "/#budget-model", icon: Sliders },
  { id: "floor-tier-promise", label: "Promise", href: "/#floor-tier-promise", icon: Shield },
  { id: "featured-projects", label: "Projects", href: "/#featured-projects", icon: Layers },
  { id: "client-access", label: "Client Support", href: "/#client-access", icon: Headset },
  { id: "admin-sla", label: "Contact", href: "/#admin-sla", icon: UserPlus },
];

export default function SideDock() {
  const pathname = usePathname();
  const [activeId, setActiveId] = useState<string>("hero");
  const [footerVisible, setFooterVisible] = useState(false);

  const isAdminRoute = pathname?.startsWith("/admin") ?? false;

  // Hide desktop left dock when reaching the footer
  useEffect(() => {
    if (isAdminRoute) return;

    const footerEl = document.getElementById("site-footer");
    if (!footerEl) return;

    const footerObserver = new IntersectionObserver(
      ([entry]) => setFooterVisible(entry.isIntersecting),
      { threshold: 0.05 }
    );

    footerObserver.observe(footerEl);
    return () => footerObserver.disconnect();
  }, [isAdminRoute, pathname]);

  // Track which home section is currently active on scroll
  useEffect(() => {
    if (isAdminRoute || pathname !== "/") return;

    const elements = SECTION_LINKS.map((item) => document.getElementById(item.id)).filter(
      (el): el is HTMLElement => el !== null
    );
    if (elements.length === 0) return;

    const visibleRatios = new Map<string, number>();

    const pickHighestVisible = () => {
      let bestId = "";
      let bestRatio = 0;

      visibleRatios.forEach((ratio, id) => {
        if (ratio > bestRatio) {
          bestRatio = ratio;
          bestId = id;
        }
      });

      if (bestId) {
        setActiveId(bestId);
      }
    };

    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const id = entry.target.id;
          if (entry.isIntersecting) {
            visibleRatios.set(id, entry.intersectionRatio);
          } else {
            visibleRatios.delete(id);
          }
        });
        pickHighestVisible();
      },
      {
        rootMargin: "-15% 0px -35% 0px",
        threshold: [0, 0.1, 0.25, 0.5],
      }
    );

    elements.forEach((el) => sectionObserver.observe(el));

    const handleScroll = () => {
      if (window.scrollY < 120) {
        setActiveId("hero");
        return;
      }

      const nearBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 120;

      if (nearBottom) {
        setActiveId("admin-sla");
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

    return () => {
      sectionObserver.disconnect();
      window.removeEventListener("scroll", handleScroll);
    };
  }, [isAdminRoute, pathname]);

  if (isAdminRoute) {
    return null;
  }

  return (
    <>
      {/* Desktop: Left Center Fixed Dock (Disappears at Footer) */}
      <aside
        aria-label="Section quick navigation"
        className={`layout-side-dock fixed left-4 top-1/2 z-30 hidden -translate-y-1/2 flex-col gap-2 rounded-2xl border border-slate-200 bg-white/90 p-2 shadow-lg transition-all duration-300 md:flex dark:border-slate-800 dark:bg-slate-900/90 dark:shadow-xl ${
          footerVisible
            ? "pointer-events-none -translate-x-4 opacity-0"
            : "translate-x-0 opacity-100"
        }`}
      >
        {SECTION_LINKS.map(({ id, label, href, icon: Icon }) => {
          const isActive = activeId === id;
          return (
            <a
              key={id}
              href={href}
              onClick={() => setActiveId(id)}
              title={label}
              className={`group relative flex h-10 w-10 flex-col items-center justify-center rounded-xl transition ${
                isActive
                  ? "bg-indigo-600/10 text-indigo-700 shadow-[0_0_16px_rgba(79,70,229,0.28)] dark:bg-indigo-600/20 dark:text-indigo-300 dark:shadow-[0_0_16px_rgba(99,102,241,0.55)]"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/80 dark:hover:text-white"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span
                className={`mt-1 h-0.5 rounded-full bg-indigo-600 transition-all dark:bg-indigo-400 ${
                  isActive
                    ? "w-5 shadow-[0_0_8px_rgba(79,70,229,0.75)] dark:shadow-[0_0_8px_rgba(129,140,248,0.95)]"
                    : "w-0 group-hover:w-3"
                }`}
              />

              {/* Hover tooltip */}
              <span className="font-aisha pointer-events-none absolute left-14 whitespace-nowrap rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs text-slate-900 opacity-0 shadow-lg transition group-hover:opacity-100 dark:border-slate-700 dark:bg-slate-900 dark:text-white">
                {label}
              </span>
            </a>
          );
        })}
      </aside>

      {/* Mobile: Bottom Navigation Bar */}
      <nav
        aria-label="Mobile section navigation"
        className="layout-mobile-bottom-nav fixed bottom-0 left-0 right-0 z-30 flex items-center justify-around border-t border-slate-200 bg-white/95 px-1.5 pt-2 backdrop-blur-md md:hidden dark:border-slate-800 dark:bg-slate-950/95"
      >
        {SECTION_LINKS.map(({ id, label, href, icon: Icon }) => {
          const isActive = activeId === id;
          return (
            <a
              key={id}
              href={href}
              onClick={() => setActiveId(id)}
              className={`relative flex flex-col items-center gap-0.5 rounded-lg px-1.5 py-1 text-[11px] transition ${
                isActive
                  ? "text-indigo-700 drop-shadow-[0_0_8px_rgba(79,70,229,0.45)] dark:text-indigo-300 dark:drop-shadow-[0_0_8px_rgba(129,140,248,0.8)]"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span className="font-aisha leading-tight">{label}</span>
              <span
                className={`mt-0.5 h-0.5 rounded-full bg-indigo-600 transition-all dark:bg-indigo-400 ${
                  isActive
                    ? "w-6 shadow-[0_0_10px_rgba(79,70,229,0.75)] dark:shadow-[0_0_10px_rgba(129,140,248,0.95)]"
                    : "w-0"
                }`}
              />
            </a>
          );
        })}
      </nav>
    </>
  );
}