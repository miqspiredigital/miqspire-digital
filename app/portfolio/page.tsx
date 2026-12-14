"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ExternalLink,
  Layers,
  Star,
} from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import {
  DEFAULT_PORTFOLIO_PAGE_CONTENT,
  DEMO_PORTFOLIO_PROJECTS,
  PortfolioPageContent,
  PortfolioPageReview,
  PortfolioProject,
} from "@/types/portfolio-page";

interface AgencyReviewRow {
  id: string;
  client_name: string;
  role_or_org?: string | null;
  rating: number;
  comment: string;
}

export default function PortfolioPage() {
  const supabase = createClient();

  const [pageContent, setPageContent] = useState<PortfolioPageContent>(
    DEFAULT_PORTFOLIO_PAGE_CONTENT
  );
  const [projects, setProjects] = useState<PortfolioProject[]>(
    DEMO_PORTFOLIO_PROJECTS
  );
  const [dbReviews, setDbReviews] = useState<AgencyReviewRow[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [activeProjectId, setActiveProjectId] = useState<string>(
    DEMO_PORTFOLIO_PROJECTS[0].id
  );

  useEffect(() => {
    let active = true;

    async function loadPortfolioData() {
      const [{ data: siteRow }, { data: projectRows }, { data: reviewRows }] =
        await Promise.all([
          supabase
            .from("site_content")
            .select("home_sections")
            .eq("id", "portfolio_page")
            .maybeSingle(),
          supabase
            .from("portfolio_projects")
            .select("*")
            .eq("is_published", true)
            .order("sort_order", { ascending: true }),
          supabase
            .from("agency_reviews")
            .select("id, client_name, role_or_org, rating, comment")
            .order("created_at", { ascending: false })
            .limit(4),
        ]);

      if (!active) return;

      if (siteRow?.home_sections && typeof siteRow.home_sections === "object") {
        const stored = siteRow.home_sections as Partial<PortfolioPageContent>;
        setPageContent({
          hero: {
            ...DEFAULT_PORTFOLIO_PAGE_CONTENT.hero,
            ...(stored.hero || {}),
          },
          showcase: {
            ...DEFAULT_PORTFOLIO_PAGE_CONTENT.showcase,
            ...(stored.showcase || {}),
          },
          case_studies: {
            ...DEFAULT_PORTFOLIO_PAGE_CONTENT.case_studies,
            ...(stored.case_studies || {}),
          },
          reviews: {
            ...DEFAULT_PORTFOLIO_PAGE_CONTENT.reviews,
            ...(stored.reviews || {}),
            fallback_reviews: Array.isArray(stored.reviews?.fallback_reviews)
              ? stored.reviews.fallback_reviews
              : DEFAULT_PORTFOLIO_PAGE_CONTENT.reviews.fallback_reviews,
          },
        });
      }

      if (projectRows && projectRows.length > 0) {
        const normalized: PortfolioProject[] = projectRows.map((row) => ({
          ...row,
          deliverables: Array.isArray(row.deliverables) ? row.deliverables : [],
          tech_stack: Array.isArray(row.tech_stack) ? row.tech_stack : [],
        }));
        setProjects(normalized);
        setActiveProjectId(normalized[0].id);
      }

      if (reviewRows && reviewRows.length > 0) {
        setDbReviews(reviewRows);
      }
    }

    loadPortfolioData();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const categories = useMemo(() => {
    const unique = Array.from(
      new Set(projects.map((p) => p.category).filter(Boolean))
    );
    return ["All", ...unique];
  }, [projects]);

  const filteredProjects = useMemo(() => {
    if (selectedCategory === "All") return projects;
    return projects.filter((p) => p.category === selectedCategory);
  }, [projects, selectedCategory]);

  const featuredProjects = useMemo(() => {
    const flagged = projects.filter((p) => p.is_featured);
    return flagged.length > 0 ? flagged : projects.slice(0, 2);
  }, [projects]);

  const selectedProject = useMemo(() => {
    return (
      projects.find((p) => p.id === activeProjectId) ||
      filteredProjects[0] ||
      projects[0]
    );
  }, [projects, activeProjectId, filteredProjects]);

  const displayReviews: PortfolioPageReview[] = useMemo(() => {
    if (dbReviews.length > 0) {
      return dbReviews.map((r) => ({
        id: r.id,
        client_name: r.client_name,
        role_or_org: r.role_or_org || "",
        rating: r.rating || 5,
        comment: r.comment,
      }));
    }
    return pageContent.reviews.fallback_reviews;
  }, [dbReviews, pageContent.reviews.fallback_reviews]);

  return (
    <div className="min-h-screen bg-slate-50 pb-28 text-slate-900 dark:bg-slate-950 dark:text-white">
      {/* 1. Portfolio Hero */}
      <section
        id="portfolio-hero"
        className="scroll-mt-24 border-b border-slate-200/80 bg-white pt-12 pb-16 sm:pt-16 sm:pb-20 dark:border-slate-800/80 dark:bg-slate-900/50"
      >
        <div className="mx-auto max-w-6xl pl-4 pr-4 sm:pl-6 sm:pr-6 lg:pl-24 lg:pr-8">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl dark:text-white">
                {pageContent.hero.heading}
              </h1>

              <p className="mt-4 text-lg font-medium text-slate-700 dark:text-slate-200">
                {pageContent.hero.subheading}
              </p>

              <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-400">
                {pageContent.hero.description}
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link
                  href={pageContent.hero.primary_cta_href}
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700"
                >
                  {pageContent.hero.primary_cta_label}
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href={pageContent.hero.secondary_cta_href}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 transition hover:border-indigo-500 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-indigo-400"
                >
                  {pageContent.hero.secondary_cta_label}
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-3xl border border-slate-200/90 bg-slate-100 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                {pageContent.hero.image_url ? (
                  <div className="relative aspect-4/3 w-full">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={pageContent.hero.image_url}
                      alt={pageContent.hero.image_alt || pageContent.hero.heading}
                      className="h-full w-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="flex aspect-4/3 flex-col justify-between bg-linear-to-br from-indigo-50 via-white to-slate-100 p-6 dark:from-indigo-950/50 dark:via-slate-900 dark:to-slate-950">
                    <div className="flex items-center justify-between">
                      <span className="rounded-lg bg-indigo-600/10 px-2.5 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
                        MIQSPIRE SHOWCASE
                      </span>
                      <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        {projects.length} Builds
                      </span>
                    </div>
                    <div>
                      <p className="text-base font-bold text-slate-900 dark:text-white">
                        Web Apps, Systems &amp; Brand Creatives
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                        Add a Hero Image URL in Admin Portfolio CMS to display a
                        custom banner or preview here.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Projects Showcase */}
      <section
        id="projects-showcase"
        className="scroll-mt-24 py-14 sm:py-16"
      >
        <div className="mx-auto max-w-6xl pl-4 pr-4 sm:pl-6 sm:pr-6 lg:pl-24 lg:pr-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
                {pageContent.showcase.heading}
              </h2>
              <p className="mt-1.5 text-sm text-slate-600 sm:text-base dark:text-slate-400">
                {pageContent.showcase.subheading}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`rounded-xl border px-3.5 py-1.5 text-base font-semibold transition ${
                      active
                        ? "border-indigo-600 bg-indigo-600 text-white shadow-xs"
                        : "border-slate-200 bg-white text-slate-700 hover:border-indigo-400 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-indigo-500"
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          {filteredProjects.length === 0 ? (
            <div className="mt-8 rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-400">
              {pageContent.showcase.empty_message}
            </div>
          ) : (
            <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {filteredProjects.map((project) => {
                const isSelected = selectedProject?.id === project.id;
                return (
                  <article
                    key={project.id}
                    onClick={() => setActiveProjectId(project.id)}
                    className={`group flex cursor-pointer flex-col justify-between rounded-3xl border p-6 transition ${
                      isSelected
                        ? "border-indigo-500 bg-white ring-2 ring-indigo-500/20 dark:border-indigo-400 dark:bg-slate-900 dark:ring-indigo-400/20"
                        : "border-slate-200 bg-white hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-900/75 dark:hover:border-slate-700"
                    }`}
                  >
                    <div>
                      {project.cover_image_url && (
                        <div className="relative mb-4 aspect-video overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-100 dark:border-slate-800 dark:bg-slate-950">
                          <Image
                            src={project.cover_image_url}
                            alt={project.title}
                            fill
                            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                            className="object-cover transition duration-300 group-hover:scale-[1.02]"
                          />
                        </div>
                      )}

                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300">
                          <Layers className="h-3.5 w-3.5" />
                          {project.category}
                        </span>
                        {project.client_name && (
                          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                            {project.client_name}
                          </span>
                        )}
                      </div>

                      <h3 className="mt-3 text-lg font-bold text-slate-900 dark:text-white">
                        {project.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                        {project.summary}
                      </p>
                    </div>

                    <div className="mt-5 border-t border-slate-100 pt-4 dark:border-slate-800">
                      <div className="flex flex-wrap gap-1.5">
                        {project.tech_stack.slice(0, 4).map((tech) => (
                          <span
                            key={tech}
                            className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-300"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>

                      <div className="mt-4 flex items-center justify-between text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                        <span>Inspect build details</span>
                        {project.live_url && (
                          <a
                            href={project.live_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="inline-flex items-center gap-1 text-slate-600 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400"
                          >
                            Live link <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* 3. Case Studies */}
      <section
        id="case-studies"
        className="scroll-mt-24 border-y border-slate-200/80 bg-white py-14 sm:py-16 dark:border-slate-800/80 dark:bg-slate-900/50"
      >
        <div className="mx-auto max-w-6xl pl-4 pr-4 sm:pl-6 sm:pr-6 lg:pl-24 lg:pr-8">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              {pageContent.case_studies.heading}
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 sm:text-base dark:text-slate-400">
              {pageContent.case_studies.subheading}
            </p>
          </div>

          {selectedProject && (
            <div className="mt-8 rounded-3xl border border-indigo-200/80 bg-slate-50/80 p-6 sm:p-8 dark:border-indigo-500/20 dark:bg-slate-900">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                    Active Build Breakdown • {selectedProject.category}
                  </p>
                  <h3 className="mt-1 text-xl font-extrabold text-slate-900 sm:text-2xl dark:text-white">
                    {selectedProject.title}
                  </h3>
                </div>
                <Link
                  href={pageContent.case_studies.cta_href}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-indigo-700"
                >
                  {pageContent.case_studies.cta_label}
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-slate-700 sm:text-base dark:text-slate-300">
                {selectedProject.case_study || selectedProject.summary}
              </p>

              {selectedProject.deliverables.length > 0 && (
                <div className="mt-6 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                  {selectedProject.deliverables.map((item) => (
                    <div
                      key={item}
                      className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-800 dark:border-slate-800 dark:bg-slate-950/70 dark:text-slate-200"
                    >
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="mt-6 grid gap-5 md:grid-cols-2">
            {featuredProjects.map((item) => (
              <div
                key={`cs-${item.id}`}
                className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900/75"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                    {item.category}
                  </span>
                  {item.client_name && (
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      {item.client_name}
                    </span>
                  )}
                </div>
                <h4 className="mt-2 text-lg font-bold text-slate-900 dark:text-white">
                  {item.title}
                </h4>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {item.case_study || item.summary}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Reviews */}
      <section id="reviews" className="scroll-mt-24 py-14 sm:py-16">
        <div className="mx-auto max-w-6xl pl-4 pr-4 sm:pl-6 sm:pr-6 lg:pl-24 lg:pr-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
                {pageContent.reviews.heading}
              </h2>
              <p className="mt-1.5 text-sm text-slate-600 sm:text-base dark:text-slate-400">
                {pageContent.reviews.subheading}
              </p>
            </div>

            <Link
              href={pageContent.reviews.cta_href}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-800 transition hover:border-indigo-500 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-indigo-400"
            >
              {pageContent.reviews.cta_label}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {displayReviews.map((rev) => {
              const clampedRating = Math.min(5, Math.max(1, rev.rating || 5));
              return (
                <div
                  key={rev.id}
                  className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900/75"
                >
                  <div className="flex items-center gap-1 text-amber-500">
                    {Array.from({ length: clampedRating }).map((_, idx) => (
                      <Star key={idx} className="h-4 w-4 fill-amber-400" />
                    ))}
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                    “{rev.comment}”
                  </p>
                  <div className="mt-4 text-xs font-bold text-slate-900 dark:text-white">
                    {rev.client_name}
                    {rev.role_or_org && (
                      <span className="ml-1.5 font-normal text-slate-500 dark:text-slate-400">
                        - {rev.role_or_org}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}