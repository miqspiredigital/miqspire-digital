import Link from "next/link";
import { Code2, Globe, Palette, Smartphone, TrendingUp, Languages, UserPen, ArrowRight } from "lucide-react";
import { AgencyService } from "@/types/agency";

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Globe,
  Palette,
  Smartphone,
  TrendingUp,
  Languages,
  Code2,
};

export default function CapabilitiesSection({ services }: { services: AgencyService[] }) {
  return (
    <section className="py-16 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:pl-20 lg:pr-8">
        <div className="max-w-3xl">
          <h2 className="text-2xl font-bold text-slate-900 sm:text-4xl dark:text-white">
            Features & Capabilities
          </h2>
          <p className="mt-4 text-base leading-relaxed text-slate-600 dark:text-slate-400">
            Every service is engineered for clarity, measurable business outcomes, and flexible scaling. Choose a core capability below or combine multiple disciplines into a custom-fit bundle.
          </p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {/* Dynamic Admin-Managed Service Cards */}
          {services.map((service) => {
            const Icon = ICON_MAP[service.icon_name] || Code2;
            return (
              <div
                key={service.id}
                className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition hover:border-indigo-500/60 hover:shadow-md dark:border-slate-800 dark:bg-slate-900/60 dark:shadow-none"
              >
                <div>
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600/10 text-indigo-600 dark:bg-indigo-600/15 dark:text-indigo-400">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="mt-5 text-lg font-bold text-slate-900 dark:text-white">
                    {service.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {service.short_description}
                  </p>
                </div>

                <div className="mt-6 border-t border-slate-200 pt-4 dark:border-slate-800">
                  <p className="text-xs text-slate-500 dark:text-slate-400">Starting Price Range</p>
                  <p className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-white">
                    {service.starting_price_label}
                  </p>
                  <Link
                    href="/#budget-model"
                    className="font-aisha mt-4 inline-flex items-center gap-1.5 text-xs text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300"
                  >
                    Select Service{" "}
                    <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 ease-out group-hover:translate-x-1" />
                  </Link>
                </div>
              </div>
            );
          })}

          {/* Additional Custom Scope or Multi-Service Bundle Card */}
          <div className="group flex flex-col justify-between rounded-2xl border border-indigo-200 bg-gradient-to-br from-indigo-50 to-white p-6 shadow-xs dark:border-indigo-500/50 dark:from-indigo-950/60 dark:to-slate-900 dark:shadow-none">
            <div>
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600 text-white">
                <UserPen className="h-6 w-6" />
              </div>
              <h3 className="mt-5 text-lg font-bold text-slate-900 dark:text-white">
                Custom Scope or Multi-Service Bundle
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Have a tight micro-budget below Tier 1 or need a combined brand, website, and launch system? Submit your ceiling for a custom-engineered fit.
              </p>
            </div>

            <div className="mt-6 pt-4">
              <Link
                href="/contact"
                className="font-aisha inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-base text-white transition-transform duration-300 ease-in-out group-hover:scale-105 hover:bg-indigo-700 dark:hover:bg-indigo-500"
              >
                Request Custom Scope (24h SLA)
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}