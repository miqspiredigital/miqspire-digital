"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  ArrowUpRight,
  CheckCircle2,
  FolderKanban,
  LayoutTemplate,
  Loader2,
  Plus,
  Save,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import {
  DEFAULT_PORTFOLIO_PAGE_CONTENT,
  DEMO_PORTFOLIO_PROJECTS,
  PortfolioPageContent,
  PortfolioPageReview,
  PortfolioProject,
} from "@/types/portfolio-page";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function isValidUuid(value: string | null | undefined): value is string {
  return typeof value === "string" && UUID_REGEX.test(value);
}

export default function AdminPortfolioPage() {
  const router = useRouter();
  const supabase = createClient();

  const [checkingAuth, setCheckingAuth] = useState(true);
  const [loading, setLoading] = useState(true);
  const [savingPage, setSavingPage] = useState(false);
  const [savingProject, setSavingProject] = useState(false);
  const [activeMode, setActiveMode] = useState<"sections" | "projects">(
    "sections"
  );

  const [pageContent, setPageContent] = useState<PortfolioPageContent>(
    DEFAULT_PORTFOLIO_PAGE_CONTENT
  );
  const [projects, setProjects] = useState<PortfolioProject[]>(
    DEMO_PORTFOLIO_PROJECTS
  );

  // Project Form State
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [category, setCategory] = useState("Web & Full-Stack");
  const [clientName, setClientName] = useState("");
  const [summary, setSummary] = useState("");
  const [caseStudy, setCaseStudy] = useState("");
  const [deliverablesText, setDeliverablesText] = useState("");
  const [techStackText, setTechStackText] = useState("");
  const [coverImageUrl, setCoverImageUrl] = useState("");
  const [liveUrl, setLiveUrl] = useState("");
  const [isFeatured, setIsFeatured] = useState(false);
  const [isPublished, setIsPublished] = useState(true);

  // Fallback Review Form State
  const [revName, setRevName] = useState("");
  const [revOrg, setRevOrg] = useState("");
  const [revRating, setRevRating] = useState(5);
  const [revComment, setRevComment] = useState("");

  const [status, setStatus] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const loadData = async () => {
    setLoading(true);
    const [{ data: siteRow }, { data: projectRows }] = await Promise.all([
      supabase
        .from("site_content")
        .select("home_sections")
        .eq("id", "portfolio_page")
        .maybeSingle(),
      supabase
        .from("portfolio_projects")
        .select("*")
        .order("sort_order", { ascending: true }),
    ]);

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
      setProjects(
        projectRows.map((row) => ({
          ...row,
          deliverables: Array.isArray(row.deliverables) ? row.deliverables : [],
          tech_stack: Array.isArray(row.tech_stack) ? row.tech_stack : [],
        }))
      );
    }

    setLoading(false);
  };

  useEffect(() => {
    let active = true;

    async function init() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!active) return;

      if (!user || user.app_metadata?.role !== "admin") {
        router.replace("/admin/login");
        return;
      }

      setCheckingAuth(false);
      await loadData();
    }

    init();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router]);

  const handleSaveSections = async () => {
    setSavingPage(true);
    setStatus(null);

    const { error } = await supabase.from("site_content").upsert(
      {
        id: "portfolio_page",
        home_sections: pageContent,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "id" }
    );

    if (error) {
      setStatus({ type: "error", message: error.message });
    } else {
      setStatus({
        type: "success",
        message: "Portfolio page sections saved.",
      });
      router.refresh();
    }
    setSavingPage(false);
  };

  const handleAddReview = () => {
    if (!revName.trim() || !revComment.trim()) {
      setStatus({
        type: "error",
        message: "Reviewer name and comment are required.",
      });
      return;
    }

    const nextReview: PortfolioPageReview = {
      id: `prev-${Date.now()}`,
      client_name: revName.trim(),
      role_or_org: revOrg.trim(),
      rating: revRating,
      comment: revComment.trim(),
    };

    setPageContent((prev) => ({
      ...prev,
      reviews: {
        ...prev.reviews,
        fallback_reviews: [nextReview, ...prev.reviews.fallback_reviews],
      },
    }));

    setRevName("");
    setRevOrg("");
    setRevRating(5);
    setRevComment("");
    setStatus({
      type: "success",
      message: "Review added. Click 'Save Page Sections' to publish.",
    });
  };

  const handleRemoveReview = (id: string) => {
    setPageContent((prev) => ({
      ...prev,
      reviews: {
        ...prev.reviews,
        fallback_reviews: prev.reviews.fallback_reviews.filter(
          (r) => r.id !== id
        ),
      },
    }));
  };

  const resetProjectForm = () => {
    setEditingId(null);
    setTitle("");
    setSlug("");
    setCategory("Web & Full-Stack");
    setClientName("");
    setSummary("");
    setCaseStudy("");
    setDeliverablesText("");
    setTechStackText("");
    setCoverImageUrl("");
    setLiveUrl("");
    setIsFeatured(false);
    setIsPublished(true);
  };

  const handleEditProject = (prj: PortfolioProject) => {
    setStatus(null);
    setEditingId(isValidUuid(prj.id) ? prj.id : null);
    setTitle(prj.title);
    setSlug(prj.slug || "");
    setCategory(prj.category || "Web & Full-Stack");
    setClientName(prj.client_name || "");
    setSummary(prj.summary);
    setCaseStudy(prj.case_study || "");
    setDeliverablesText((prj.deliverables || []).join(", "));
    setTechStackText((prj.tech_stack || []).join(", "));
    setCoverImageUrl(prj.cover_image_url || "");
    setLiveUrl(prj.live_url || "");
    setIsFeatured(Boolean(prj.is_featured));
    setIsPublished(prj.is_published !== false);
  };

  const handleSaveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !summary.trim()) {
      setStatus({
        type: "error",
        message: "Project title and summary are required.",
      });
      return;
    }

    setSavingProject(true);
    setStatus(null);

    const computedSlug =
      slug.trim() ||
      title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");

    const validEditId = isValidUuid(editingId) ? editingId : null;

    const payload = {
      title: title.trim(),
      slug: computedSlug,
      category: category.trim() || "Web & Full-Stack",
      client_name: clientName.trim() || null,
      summary: summary.trim(),
      case_study: caseStudy.trim() || summary.trim(),
      deliverables: deliverablesText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      tech_stack: techStackText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      cover_image_url: coverImageUrl.trim() || null,
      live_url: liveUrl.trim() || null,
      is_featured: isFeatured,
      is_published: isPublished,
      sort_order: validEditId
        ? projects.find((p) => p.id === validEditId)?.sort_order ?? 1
        : projects.length + 1,
    };

    const query = validEditId
      ? supabase
          .from("portfolio_projects")
          .update(payload)
          .eq("id", validEditId)
      : supabase.from("portfolio_projects").insert(payload);

    const { error } = await query;

    if (error) {
      setStatus({ type: "error", message: error.message });
    } else {
      setStatus({
        type: "success",
        message: validEditId ? "Project updated." : "Project published.",
      });
      resetProjectForm();
      await loadData();
      router.refresh();
    }

    setSavingProject(false);
  };

  const handleDeleteProject = async (id: string) => {
    setStatus(null);

    if (!isValidUuid(id)) {
      setProjects((prev) => prev.filter((item) => item.id !== id));
      if (editingId === id) resetProjectForm();
      setStatus({
        type: "success",
        message: "Demo fallback project removed from list.",
      });
      return;
    }

    const { error } = await supabase
      .from("portfolio_projects")
      .delete()
      .eq("id", id);

    if (error) {
      setStatus({ type: "error", message: error.message });
    } else {
      setStatus({ type: "success", message: "Project deleted." });
      if (editingId === id) resetProjectForm();
      setProjects((prev) => prev.filter((item) => item.id !== id));
      router.refresh();
    }
  };

  if (checkingAuth) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-sm text-slate-600 dark:text-slate-400">
        Verifying admin access...
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-50/70 pb-24 pt-8 lg:pt-12 dark:bg-slate-950">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900/75 dark:shadow-none">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Portfolio CMS
            </p>
            <h1 className="mt-1 text-2xl font-extrabold text-slate-900 sm:text-3xl dark:text-white">
              Manage Portfolio & Case Studies
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Edit hero copy, showcase filters, case studies, reviews, and published portfolio projects.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/portfolio"
              target="_blank"
              className="font-aisha inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xl text-slate-700 transition hover:border-indigo-500 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-indigo-400"
            >
              View /portfolio <ArrowUpRight className="h-4 w-4" />
            </Link>
            <Link
              href="/admin/dashboard"
              className="font-aisha inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xl text-slate-700 transition hover:border-indigo-500 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-indigo-400"
            >
              <ArrowLeft className="h-4 w-4" /> Dashboard
            </Link>
          </div>
        </div>

        {/* Status */}
        {status && (
          <div
            className={`mt-5 flex items-center gap-2.5 rounded-2xl border p-4 text-sm font-medium ${
              status.type === "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-950/40 dark:text-emerald-300"
                : "border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-500/30 dark:bg-rose-950/40 dark:text-rose-300"
            }`}
          >
            {status.type === "success" ? (
              <CheckCircle2 className="h-5 w-5 shrink-0" />
            ) : (
              <AlertCircle className="h-5 w-5 shrink-0" />
            )}
            <span>{status.message}</span>
          </div>
        )}

        {/* Mode Switcher */}
        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => setActiveMode("sections")}
            className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-base font-semibold transition ${
              activeMode === "sections"
                ? "border-indigo-600 bg-indigo-600 text-white"
                : "border-slate-200 bg-white text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
            }`}
          >
            <LayoutTemplate className="h-4 w-4" />
            Page Sections & Reviews
          </button>
          <button
            type="button"
            onClick={() => setActiveMode("projects")}
            className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-base font-semibold transition ${
              activeMode === "projects"
                ? "border-indigo-600 bg-indigo-600 text-white"
                : "border-slate-200 bg-white text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
            }`}
          >
            <FolderKanban className="h-4 w-4" />
            Portfolio Projects ({projects.length})
          </button>
        </div>

        {/* TAB 1: PAGE SECTIONS & REVIEWS */}
        {activeMode === "sections" && (
          <div className="mt-6 space-y-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8 dark:border-slate-800 dark:bg-slate-900/75 dark:shadow-none">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                1. Hero Section
              </h2>
              <button
                type="button"
                onClick={handleSaveSections}
                disabled={savingPage}
                className="font-aisha inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-xl text-white hover:bg-indigo-700 disabled:opacity-60"
              >
                {savingPage ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                Save Page Sections
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Hero Heading">
                <input
                  type="text"
                  value={pageContent.hero.heading}
                  onChange={(e) =>
                    setPageContent({
                      ...pageContent,
                      hero: { ...pageContent.hero, heading: e.target.value },
                    })
                  }
                  className={INPUT_CLS}
                />
              </Field>
            </div>

            <Field label="Hero Subheading">
              <input
                type="text"
                value={pageContent.hero.subheading}
                onChange={(e) =>
                  setPageContent({
                    ...pageContent,
                    hero: { ...pageContent.hero, subheading: e.target.value },
                  })
                }
                className={INPUT_CLS}
              />
            </Field>

            <Field label="Hero Description">
              <textarea
                rows={2}
                value={pageContent.hero.description}
                onChange={(e) =>
                  setPageContent({
                    ...pageContent,
                    hero: { ...pageContent.hero, description: e.target.value },
                  })
                }
                className={INPUT_CLS}
              />
            </Field>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Hero Image URL">
                <input
                  type="text"
                  value={pageContent.hero.image_url}
                  onChange={(e) =>
                    setPageContent({
                      ...pageContent,
                      hero: { ...pageContent.hero, image_url: e.target.value },
                    })
                  }
                  placeholder="https://..."
                  className={INPUT_CLS}
                />
              </Field>
              <Field label="Hero Image Alt Text">
                <input
                  type="text"
                  value={pageContent.hero.image_alt}
                  onChange={(e) =>
                    setPageContent({
                      ...pageContent,
                      hero: { ...pageContent.hero, image_alt: e.target.value },
                    })
                  }
                  placeholder="Descriptive alt text"
                  className={INPUT_CLS}
                />
              </Field>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Primary CTA Label">
                <input
                  type="text"
                  value={pageContent.hero.primary_cta_label}
                  onChange={(e) =>
                    setPageContent({
                      ...pageContent,
                      hero: {
                        ...pageContent.hero,
                        primary_cta_label: e.target.value,
                      },
                    })
                  }
                  className={INPUT_CLS}
                />
              </Field>
              <Field label="Primary CTA Link">
                <input
                  type="text"
                  value={pageContent.hero.primary_cta_href}
                  onChange={(e) =>
                    setPageContent({
                      ...pageContent,
                      hero: {
                        ...pageContent.hero,
                        primary_cta_href: e.target.value,
                      },
                    })
                  }
                  className={INPUT_CLS}
                />
              </Field>
            </div>

            <div className="border-t border-slate-200 pt-6 dark:border-slate-800">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                2. Showcase & Case Studies Headings
              </h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <Field label="Showcase Heading">
                  <input
                    type="text"
                    value={pageContent.showcase.heading}
                    onChange={(e) =>
                      setPageContent({
                        ...pageContent,
                        showcase: {
                          ...pageContent.showcase,
                          heading: e.target.value,
                        },
                      })
                    }
                    className={INPUT_CLS}
                  />
                </Field>
                <Field label="Case Studies Heading">
                  <input
                    type="text"
                    value={pageContent.case_studies.heading}
                    onChange={(e) =>
                      setPageContent({
                        ...pageContent,
                        case_studies: {
                          ...pageContent.case_studies,
                          heading: e.target.value,
                        },
                      })
                    }
                    className={INPUT_CLS}
                  />
                </Field>
              </div>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <Field label="Showcase Subheading">
                  <input
                    type="text"
                    value={pageContent.showcase.subheading}
                    onChange={(e) =>
                      setPageContent({
                        ...pageContent,
                        showcase: {
                          ...pageContent.showcase,
                          subheading: e.target.value,
                        },
                      })
                    }
                    className={INPUT_CLS}
                  />
                </Field>
                <Field label="Case Studies CTA Label">
                  <input
                    type="text"
                    value={pageContent.case_studies.cta_label}
                    onChange={(e) =>
                      setPageContent({
                        ...pageContent,
                        case_studies: {
                          ...pageContent.case_studies,
                          cta_label: e.target.value,
                        },
                      })
                    }
                    className={INPUT_CLS}
                  />
                </Field>
              </div>
            </div>

            <div className="border-t border-slate-200 pt-6 dark:border-slate-800">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                3. Reviews Section & Fallback Testimonials
              </h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <Field label="Reviews Heading">
                  <input
                    type="text"
                    value={pageContent.reviews.heading}
                    onChange={(e) =>
                      setPageContent({
                        ...pageContent,
                        reviews: {
                          ...pageContent.reviews,
                          heading: e.target.value,
                        },
                      })
                    }
                    className={INPUT_CLS}
                  />
                </Field>
                <Field label="Reviews CTA Label">
                  <input
                    type="text"
                    value={pageContent.reviews.cta_label}
                    onChange={(e) =>
                      setPageContent({
                        ...pageContent,
                        reviews: {
                          ...pageContent.reviews,
                          cta_label: e.target.value,
                        },
                      })
                    }
                    className={INPUT_CLS}
                  />
                </Field>
              </div>

              <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Fallback Reviews ({pageContent.reviews.fallback_reviews.length})
                </h3>
                <div className="mt-3 grid gap-3 sm:grid-cols-3">
                  <input
                    type="text"
                    value={revName}
                    onChange={(e) => setRevName(e.target.value)}
                    placeholder="Client name"
                    className={INPUT_CLS}
                  />
                  <input
                    type="text"
                    value={revOrg}
                    onChange={(e) => setRevOrg(e.target.value)}
                    placeholder="Role or organization"
                    className={INPUT_CLS}
                  />
                  <select
                    value={revRating}
                    onChange={(e) => setRevRating(Number(e.target.value))}
                    className={INPUT_CLS}
                  >
                    <option value={5}>5 Stars</option>
                    <option value={4}>4 Stars</option>
                    <option value={3}>3 Stars</option>
                  </select>
                </div>
                <div className="mt-3 flex flex-col gap-3 sm:flex-row">
                  <input
                    type="text"
                    value={revComment}
                    onChange={(e) => setRevComment(e.target.value)}
                    placeholder="Review quote..."
                    className={`${INPUT_CLS} flex-1`}
                  />
                  <button
                    type="button"
                    onClick={handleAddReview}
                    className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-base text-white hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-500"
                  >
                    <Plus className="h-4 w-4" /> Add Review
                  </button>
                </div>

                {pageContent.reviews.fallback_reviews.length > 0 && (
                  <div className="mt-4 space-y-2">
                    {pageContent.reviews.fallback_reviews.map((r) => (
                      <div
                        key={r.id}
                        className="flex items-start justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3 text-xs dark:border-slate-800 dark:bg-slate-900"
                      >
                        <div>
                          <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
                            <span>{r.client_name}</span>
                            {r.role_or_org && (
                              <span className="font-normal text-slate-500 dark:text-slate-400">
                                • {r.role_or_org}
                              </span>
                            )}
                            <span className="inline-flex items-center gap-0.5 text-amber-500">
                              <Star className="h-3 w-3 fill-amber-400" />
                              {r.rating}
                            </span>
                          </div>
                          <p className="mt-1 text-slate-600 dark:text-slate-300">
                            “{r.comment}”
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveReview(r.id)}
                          aria-label="Remove review"
                          className="rounded-lg p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/50"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: PORTFOLIO PROJECTS */}
        {activeMode === "projects" && (
          <div className="mt-6 grid gap-6 lg:grid-cols-12">
            <form
              onSubmit={handleSaveProject}
              className="space-y-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-7 dark:border-slate-800 dark:bg-slate-900/75 dark:shadow-none"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  {editingId ? "Edit Project" : "Add Project"}
                </h2>
                {editingId && (
                  <button
                    type="button"
                    onClick={resetProjectForm}
                    className="text-sm font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                  >
                    + New Project
                  </button>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Project Title">
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className={INPUT_CLS}
                  />
                </Field>
                <Field label="Category">
                  <input
                    type="text"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    placeholder="Web & Full-Stack"
                    className={INPUT_CLS}
                  />
                </Field>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Client / Organization">
                  <input
                    type="text"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    className={INPUT_CLS}
                  />
                </Field>
                <Field label="Slug (optional)">
                  <input
                    type="text"
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                    placeholder="auto-generated-from-title"
                    className={INPUT_CLS}
                  />
                </Field>
              </div>

              <Field label="Short Summary">
                <textarea
                  rows={2}
                  required
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  className={INPUT_CLS}
                />
              </Field>

              <Field label="Case Study Notes">
                <textarea
                  rows={3}
                  value={caseStudy}
                  onChange={(e) => setCaseStudy(e.target.value)}
                  className={INPUT_CLS}
                />
              </Field>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Deliverables (comma-separated)">
                  <input
                    type="text"
                    value={deliverablesText}
                    onChange={(e) => setDeliverablesText(e.target.value)}
                    placeholder="Next.js UI, Auth, Admin CMS"
                    className={INPUT_CLS}
                  />
                </Field>
                <Field label="Tech Stack (comma-separated)">
                  <input
                    type="text"
                    value={techStackText}
                    onChange={(e) => setTechStackText(e.target.value)}
                    placeholder="Next.js, TypeScript, Supabase"
                    className={INPUT_CLS}
                  />
                </Field>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Cover Image URL (optional)">
                  <input
                    type="text"
                    value={coverImageUrl}
                    onChange={(e) => setCoverImageUrl(e.target.value)}
                    placeholder="https://..."
                    className={INPUT_CLS}
                  />
                </Field>
                <Field label="Live URL (optional)">
                  <input
                    type="text"
                    value={liveUrl}
                    onChange={(e) => setLiveUrl(e.target.value)}
                    placeholder="https://..."
                    className={INPUT_CLS}
                  />
                </Field>
              </div>

              <div className="flex flex-wrap gap-6 pt-1">
                <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={isFeatured}
                    onChange={(e) => setIsFeatured(e.target.checked)}
                  />
                  Featured in Case Studies
                </label>
                <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={isPublished}
                    onChange={(e) => setIsPublished(e.target.checked)}
                  />
                  Published on /portfolio
                </label>
              </div>

              <button
                type="submit"
                disabled={savingProject}
                className="font-aisha inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-xl text-white hover:bg-indigo-700 disabled:opacity-60"
              >
                {savingProject ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Plus className="h-4 w-4" />
                )}
                {editingId ? "Update Project" : "Save Project"}
              </button>
            </form>

            <div className="space-y-3 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-5 dark:border-slate-800 dark:bg-slate-900/75 dark:shadow-none">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Projects ({projects.length})
              </h2>
              {loading ? (
                <p className="text-sm text-slate-500">Loading projects...</p>
              ) : (
                projects.map((prj) => (
                  <div
                    key={prj.id}
                    className="flex items-start justify-between gap-3 rounded-2xl border border-slate-200 p-4 dark:border-slate-800"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-bold text-slate-900 dark:text-white">
                          {prj.title}
                        </p>
                        {prj.is_published === false && (
                          <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                            Draft
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-indigo-600 dark:text-indigo-400">
                        {prj.category}
                        {prj.client_name ? ` • ${prj.client_name}` : ""}
                      </p>
                      <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                        {prj.summary}
                      </p>
                    </div>
                    <div className="flex shrink-0 gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleEditProject(prj)}
                        className="rounded-lg border border-slate-200 px-2.5 py-1 text-base text-indigo-600 hover:bg-indigo-50 dark:border-slate-700 dark:text-indigo-400"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteProject(prj.id)}
                        aria-label="Delete project"
                        className="rounded-lg border border-rose-200 bg-rose-50 p-1.5 text-rose-600 hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-950/40 dark:text-rose-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const INPUT_CLS =
  "mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder-slate-400 transition focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:placeholder-slate-500 dark:focus:border-indigo-500";

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
        {label}
      </label>
      {children}
    </div>
  );
}