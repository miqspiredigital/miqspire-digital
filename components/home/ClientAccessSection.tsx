import Link from "next/link";
import { HatGlasses, User, Building2, ArrowRight } from "lucide-react";

const ACCESS_MODES = [
  {
    title: "Guest Enquiry",
    description:
      "Submit a quick project brief or custom budget estimate without creating an account. Receive a tailored admin response within 24 hours.",
    icon: HatGlasses,
  },
  {
    title: "Individual Client",
    description:
      "For founders, creators, and solo professionals. Track project milestones, chat directly with the admin, and manage invoices in one portal.",
    icon: User,
  },
  {
    title: "Institutional Client",
    description:
      "Designed for companies, schools, and organizations needing multi-service retainers, priority SLA support, and structured documentation.",
    icon: Building2,
  },
];

export default function ClientAccessSection() {
  return (
    <section className="py-16 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:pl-20 lg:pr-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="text-2xl font-bold text-slate-900 sm:text-4xl dark:text-white">
            Client Access & Support
          </h2>
          <Link
            href="/auth"
            className="font-aisha group inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm text-white transition-transform duration-300 ease-in-out hover:scale-105 hover:bg-indigo-700 dark:hover:bg-indigo-500"
          >
            Join{" "}
            <ArrowRight className="h-4 w-4 transition-transform duration-200 ease-out group-hover:translate-x-1" />
          </Link>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {ACCESS_MODES.map(({ title, description, icon: Icon }) => (
            <div
              key={title}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition-transform duration-100 ease-in-out hover:border-indigo-500/60 hover:shadow-md dark:border-slate-800 dark:bg-slate-900/60 dark:shadow-none"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600/10 text-indigo-600 dark:bg-indigo-600/15 dark:text-indigo-400">
                <Icon className="h-6 w-6" />
              </div>
              <h3 className="mt-5 text-lg font-bold text-slate-900 dark:text-white">{title}</h3>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                {description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}