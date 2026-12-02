import Link from "next/link";
import { ShieldCheck, ArrowUpRight } from "lucide-react";
import { AgencyProject } from "@/types/agency";

export default function FeaturedProjectsSection({ projects }: { projects: AgencyProject[] }) {
  // Strictly show 4 featured cards on the Home page
  const featuredFour = projects.filter((p) => p.is_featured).slice(0, 4);

  return (
    <section className="border-y border-slate-200/80 bg-slate-50/70 py-16 lg:py-24 dark:border-slate-800/80 dark:bg-slate-900/30">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:pl-20 lg:pr-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 sm:text-4xl dark:text-white">
              Featured Projects
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              Selected enterprise and commercial deployments engineered by our team.
            </p>
          </div>
          <Link
            href="/portfolio"
            className="font-aisha group inline-flex items-center gap-1.5 text-sm text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300"
          >
            View Full Portfolio{" "}
            <ArrowUpRight className="h-4 w-4 transition-transform duration-200 ease-out group-hover:translate-x-1 group-hover:-translate-y-1" />
          </Link>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {featuredFour.map((project) => (
            <div
              key={project.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-950 dark:shadow-none"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                    {project.enterprise_name}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-medium text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-400">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    {project.badge_text}
                  </span>
                </div>

                <h3 className="mt-3 text-xl font-bold text-slate-900 dark:text-white">
                  {project.project_name}
                </h3>

                <div className="mt-4 space-y-3 text-sm">
                  <div>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      Challenge:{" "}
                    </span>
                    <span className="text-slate-600 dark:text-slate-400">
                      {project.challenge}
                    </span>
                  </div>
                  <div>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      Solution:{" "}
                    </span>
                    <span className="text-slate-600 dark:text-slate-400">
                      {project.solution}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}