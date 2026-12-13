"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Layers,
  FolderKanban,
  FileText,
  MessagesSquare,
  MessageSquare,
  BadgeQuestionMark,
  DiagramFlowVertical,
  Info,
} from "lucide-react";

const ADMIN_DOCK_ITEMS = [
  {
    label: "Dashboard",
    href: "/admin/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "Services & Pricing",
    href: "/admin/services",
    icon: Layers,
  },
  {
    label: "Portfolio",
    href: "/admin/portfolio",
    icon: FolderKanban,
  },
  {
    label: "Site CMS",
    href: "/admin/content",
    icon: FileText,
  },
  {
    label: "Contact",
    href: "/admin/contact",
    icon: MessageSquare,
  },
  {
    label: "Chats",
    href: "/admin/chat",
    icon: MessagesSquare,
  },
  {
    label: "About",
    href: "/admin/about",
    icon: Info,
  },
  {
    label: "FAQs",
    href: "/admin/chat-faqs",
    icon: BadgeQuestionMark,
  },
  {
    label: "How It Works",
    href: "/admin/how-it-works",
    icon: DiagramFlowVertical,
  },
];

export default function AdminDock() {
  const pathname = usePathname();

  // Only show on /admin/* pages, excluding /admin/login
  if (!pathname?.startsWith("/admin") || pathname === "/admin/login") {
    return null;
  }

  return (
    <>
      {/* Desktop Left Floating Admin Dock */}
      <aside
        aria-label="Admin navigation"
        className="fixed left-4 top-1/2 z-40 hidden -translate-y-1/2 flex-col gap-2 rounded-2xl border border-slate-200/90 bg-white/90 p-2 shadow-lg backdrop-blur-md md:flex dark:border-slate-800 dark:bg-slate-900/90"
      >
        {ADMIN_DOCK_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive =
            pathname === item.href || pathname.startsWith(`${item.href}/`);

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-label={item.label}
              title={item.label}
              className={`group relative flex h-10 w-10 items-center justify-center rounded-xl transition ${
                isActive
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "text-slate-600 hover:bg-slate-100 hover:text-indigo-600 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
              }`}
            >
              <Icon className="h-5 w-5" />
              {/* Hover Tooltip */}
              <span className="pointer-events-none absolute left-13 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-800 opacity-0 shadow-md transition-opacity group-hover:opacity-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
                {item.label}
              </span>
            </Link>
          );
        })}
      </aside>

      {/* Mobile Bottom Admin Bar */}
      <nav
        aria-label="Admin mobile navigation"
        className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-around border-t border-slate-200 bg-white/95 px-2 py-2 backdrop-blur-md md:hidden dark:border-slate-800 dark:bg-slate-950/95"
      >
        {ADMIN_DOCK_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive =
            pathname === item.href || pathname.startsWith(`${item.href}/`);

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-label={item.label}
              title={item.label}
              className={`flex flex-col items-center justify-center rounded-xl p-2 transition ${
                isActive
                  ? "bg-indigo-600 text-white"
                  : "text-slate-600 hover:bg-slate-100 hover:text-indigo-600 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
              }`}
            >
              <Icon className="h-5 w-5" />
            </Link>
          );
        })}
      </nav>
    </>
  );
}