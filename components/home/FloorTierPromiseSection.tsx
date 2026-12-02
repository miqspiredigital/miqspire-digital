import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function FloorTierPromiseSection() {
  return (
    <section className="py-16 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:pl-20 lg:pr-8">
        <h2 className="text-2xl font-bold text-slate-900 sm:text-4xl dark:text-white">
          Our Floor-Tier + Surplus Value Boost Promise
        </h2>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {/* Card 1: Between Two Tiers? */}
          <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-xs dark:border-slate-800 dark:bg-slate-900/70 dark:shadow-none">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">
              Between Two Tiers?
            </h3>
            <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              If your budget falls between two tiers (for example, ₹40,000 on a service where Growth is ₹30,000 and Business Pro is ₹50,000), your project is placed under Growth and you automatically receive +₹10,000 in Surplus Value Boost (extra pages, revisions, or priority features).
            </p>
          </div>

          {/* Card 2: Below Starter or Custom Scope? */}
          <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-7 shadow-xs dark:border-slate-800 dark:bg-slate-900/70 dark:shadow-none">
            <div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                Below Starter or Custom Scope?
              </h3>
              <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Submit your budget anyway—connect directly via WhatsApp or our Instant FAQ Chatbot, and our admin team reviews every request within 24 hours.
              </p>
            </div>

            <div className="mt-6">
              <Link
                href="/contact"
                className="font-aisha group inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm text-white transition-transform duration-300 ease-in-out hover:scale-105 hover:bg-indigo-700 dark:hover:bg-indigo-500"
              >
                Make an Enquiry{" "}
                <ArrowRight className="h-4 w-4 transition-transform duration-200 ease-out group-hover:translate-x-1" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}