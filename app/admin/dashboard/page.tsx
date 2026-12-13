"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Layers,
  FolderKanban,
  FileText,
  MessageSquare,
  Users,
  Settings,
  LogOut,
  ShieldCheck,
  ArrowUpRight,
  Clock,
} from "lucide-react";
import { createClient } from "@/utils/supabase/client";

interface AdminNavItem {
  title: string;
  description: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
}

const ADMIN_NAV_ITEMS: AdminNavItem[] = [
  {
    title: "Services & 5-Tier Pricing",
    description:
      "Create, edit, or reorder agency services, starting price ranges, and tier deliverables.",
    href: "/admin/services",
    icon: Layers,
    badge: "5-Tier Model",
  },
  {
    title: "Portfolio & Case Studies",
    description:
      "Manage featured home projects, enterprise deployments, challenges, solutions, and badges.",
    href: "/admin/portfolio",
    icon: FolderKanban,
  },
  {
    title: "Homepage & Site CMS",
    description:
      "Update hero headlines, subheadlines, CTAs, trust badges, and global site copy.",
    href: "/admin/content",
    icon: FileText,
  },
  {
    title: "Client Enquiries & SLA Inbox",
    description:
      "Review custom scope requests, floor-tier boosts, and live chats under the 24h SLA.",
    href: "/admin/enquiries",
    icon: MessageSquare,
    badge: "24h SLA",
  },
  {
    title: "Clients & Accounts Chats",
    description:
      "View individual and institutional client accounts, active projects, and chat with them.",
    href: "/admin/chat",
    icon: Users,
  },
  {
    title: "About",
    description:
      "Review, edit, and update the about page's contents.",
    href: "/admin/about",
    icon: Settings,
  },
  {
    title: "FAQs",
    description:
      "Review, edit, and update the Frequently Asked Questions and its answers for a better understanding of clients.",
    href: "/admin/chat-faqs",
    icon: Settings,
  },
  {
    title: "How It Works?",
    description:
      "Have a better access for reviewing, editing and updating the process of our agency through the How It Works page.",
    href: "/admin/how-it-works",
    icon: Settings,
  },
];

export default function AdminDashboardPage() {
  const router = useRouter();
  const supabase = createClient();

  const [adminEmail, setAdminEmail] = useState<string>("");
  const [authorized, setAuthorized] = useState<boolean>(false);
  const [checking, setChecking] = useState<boolean>(true);
  const [signingOut, setSigningOut] = useState<boolean>(false);

  useEffect(() => {
    let active = true;

    async function verifyAdmin() {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (!active) return;

        if (!user) {
          router.replace("/admin/login");
          return;
        }

        let role: string | undefined =
          (user.app_metadata?.role as string | undefined) ||
          (user.user_metadata?.role as string | undefined);

        if (role !== "admin") {
          const { data: profile } = await supabase
            .from("profiles")
            .select("role")
            .eq("id", user.id)
            .maybeSingle();

          if (profile && typeof profile.role === "string") {
            role = profile.role;
          }
        }

        if (!active) return;

        if (role !== "admin") {
          await supabase.auth.signOut();
          router.replace("/admin/login?error=unauthorized");
          return;
        }

        setAdminEmail(user.email || "Administrator");
        setAuthorized(true);
        setChecking(false);
      } catch {
        if (active) {
          router.replace("/admin/login");
        }
      }
    }

    verifyAdmin();
    return () => {
      active = false;
    };
  }, [router, supabase]);

  const handleLogout = async () => {
    setSigningOut(true);
    await supabase.auth.signOut();
    router.replace("/admin/login");
    router.refresh();
  };

  if (checking || !authorized) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4 text-sm text-slate-600 dark:text-slate-400">
        Verifying administrator session...
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-50/70 pb-20 pt-10 lg:pt-14 dark:bg-slate-950">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Top Admin Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8 dark:border-slate-800 dark:bg-slate-900/75 dark:shadow-none">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3.5 py-1 text-xs font-semibold text-indigo-700 dark:border-indigo-500/30 dark:bg-indigo-950/60 dark:text-indigo-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              Admin Role Verified
            </div>
            <h1 className="mt-3 flex items-center gap-2.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              <LayoutDashboard className="h-7 w-7 text-indigo-600 dark:text-indigo-400" />
              Admin Dashboard
            </h1>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
              Signed in as{" "}
              <span className="font-semibold text-slate-900 dark:text-slate-200">
                {adminEmail}
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/"
              className="font-aisha inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xl text-slate-700 transition-transform hover:scale-105 hover:border-indigo-500 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-indigo-400 dark:hover:text-white"
            >
              View Live Site <ArrowUpRight className="h-4 w-4 -translate-y-0.5" />
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              disabled={signingOut}
              className="font-aisha inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xl text-rose-700 transition-transform hover:scale-105 hover:bg-rose-100 disabled:opacity-60 dark:border-rose-500/30 dark:bg-rose-950/40 dark:text-rose-300 dark:hover:bg-rose-950/70"
            >
              <LogOut className="h-4 w-4" />
              {signingOut ? "Signing out..." : "Sign Out"}
            </button>
          </div>
        </div>

        {/* Quick Status Strip */}
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-slate-900/50 dark:shadow-none">
            <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Response Commitment
            </p>
            <p className="mt-1.5 flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-white">
              <Clock className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              24-Hour Admin SLA
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-slate-900/50 dark:shadow-none">
            <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Pricing Architecture
            </p>
            <p className="mt-1.5 text-lg font-bold text-slate-900 dark:text-white">
              5-Tier + Surplus Boost
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-slate-900/50 dark:shadow-none">
            <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Auth Gateway
            </p>
            <p className="mt-1.5 text-lg font-bold text-indigo-600 dark:text-indigo-400">
              Dedicated Admin Route
            </p>
          </div>
        </div>

        {/* Admin Navigation Buttons / Cards Grid */}
        <div className="mt-10">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900 sm:text-xl dark:text-white">
              Admin Workspace Modules
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Select a section to manage
            </span>
          </div>

          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {ADMIN_NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition hover:-translate-y-0.5 hover:border-indigo-500/70 hover:shadow-md dark:border-slate-800 dark:bg-slate-900/65 dark:shadow-none"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600/10 text-indigo-600 transition group-hover:bg-indigo-600 group-hover:text-white dark:bg-indigo-600/15 dark:text-indigo-400 dark:group-hover:bg-indigo-500 dark:group-hover:text-white">
                        <Icon className="h-5 w-5" />
                      </div>
                      
                    </div>

                    <h3 className="mt-5 text-lg font-bold text-slate-900 group-hover:text-indigo-600 dark:text-white dark:group-hover:text-indigo-400">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                      {item.description}
                    </p>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-slate-200 pt-4 text-sm font-medium text-indigo-600 dark:border-slate-800 dark:text-indigo-400">
                    <span className="font-aisha text-xl">Open</span>
                    <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}