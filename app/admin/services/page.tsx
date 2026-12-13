"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Save,
  Plus,
  Trash2,
  ArrowLeft,
  ArrowUpRight,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Layers,
  LayoutTemplate,
  Star,
  X,
} from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import { AgencyService, ServiceTier } from "@/types/agency";
import { DEMO_SERVICES } from "@/data/demoContent";
import {
  DEFAULT_SERVICES_PAGE_CONTENT,
  ServicesPageContent,
  ServicesPageReview,
} from "@/types/services-page";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function isValidUuid(value: string | null | undefined): value is string {
  return typeof value === "string" && UUID_REGEX.test(value);
}

function createDefaultTiers(): ServiceTier[] {
  return [1, 2, 3, 4, 5].map((num, idx) => ({
    tier_number: num,
    name: ["Starter", "Growth", "Business Pro", "Scale", "Enterprise"][idx],
    price: [10000, 20000, 35000, 55000, 85000][idx],
    delivery_days: [7, 10, 14, 21, 30][idx],
    deliverables: ["Core setup & initial delivery", "Revision & QA pass"],
  }));
}

function mergeServicesPageContent(
  stored?: Partial<ServicesPageContent> | null
): ServicesPageContent {
  return {
    hero: {
      ...DEFAULT_SERVICES_PAGE_CONTENT.hero,
      ...(stored?.hero || {}),
    },
    catalog: {
      ...DEFAULT_SERVICES_PAGE_CONTENT.catalog,
      ...(stored?.catalog || {}),
    },
    default_detail: {
      ...DEFAULT_SERVICES_PAGE_CONTENT.default_detail,
      ...(stored?.default_detail || {}),
      highlights: Array.isArray(stored?.default_detail?.highlights)
        ? stored.default_detail.highlights
        : DEFAULT_SERVICES_PAGE_CONTENT.default_detail.highlights,
    },
    selected_detail: {
      ...DEFAULT_SERVICES_PAGE_CONTENT.selected_detail,
      ...(stored?.selected_detail || {}),
    },
    quality: {
      ...DEFAULT_SERVICES_PAGE_CONTENT.quality,
      ...(stored?.quality || {}),
      badges: Array.isArray(stored?.quality?.badges)
        ? stored.quality.badges
        : DEFAULT_SERVICES_PAGE_CONTENT.quality.badges,
      fallback_reviews: Array.isArray(stored?.quality?.fallback_reviews)
        ? stored.quality.fallback_reviews
        : DEFAULT_SERVICES_PAGE_CONTENT.quality.fallback_reviews,
    },
  };
}

export default function AdminServicesPage() {
  const router = useRouter();
  const supabase = createClient();

  const [checkingAuth, setCheckingAuth] = useState(true);
  const [loading, setLoading] = useState(true);
  const [savingPage, setSavingPage] = useState(false);
  const [savingService, setSavingService] = useState(false);
  const [activeMode, setActiveMode] = useState<"sections" | "catalog">(
    "sections"
  );

  const [pageContent, setPageContent] = useState<ServicesPageContent>(
    DEFAULT_SERVICES_PAGE_CONTENT
  );
  const [services, setServices] = useState<AgencyService[]>(DEMO_SERVICES);

  // Service Editor State
  const [editingServiceId, setEditingServiceId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [slug, setSlug] = useState("");
  const [iconName, setIconName] = useState("Code2");
  const [shortDescription, setShortDescription] = useState("");
  const [fullDescription, setFullDescription] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [tiers, setTiers] = useState<ServiceTier[]>(createDefaultTiers());

  // Fallback Review Editor State (for Services Quality section)
  const [reviewClientName, setReviewClientName] = useState("");
  const [reviewRoleOrOrg, setReviewRoleOrOrg] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");

  const [status, setStatus] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const loadData = async () => {
    setLoading(true);
    const [{ data: siteRow }, { data: serviceRows }] = await Promise.all([
      supabase
        .from("site_content")
        .select("home_sections")
        .eq("id", "services_page")
        .maybeSingle(),
      supabase
        .from("agency_services")
        .select("*")
        .order("sort_order", { ascending: true }),
    ]);

    if (siteRow?.home_sections && typeof siteRow.home_sections === "object") {
      setPageContent(
        mergeServicesPageContent(siteRow.home_sections as Partial<ServicesPageContent>)
      );
    }

    if (serviceRows && serviceRows.length > 0) {
      setServices(serviceRows);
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

  const handleSavePageSections = async () => {
    setSavingPage(true);
    setStatus(null);

    const { error } = await supabase.from("site_content").upsert(
      {
        id: "services_page",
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
        message: "All /services page sections saved to Supabase.",
      });
      router.refresh();
    }
    setSavingPage(false);
  };

  const handleAddFallbackReview = () => {
    if (!reviewClientName.trim() || !reviewComment.trim()) {
      setStatus({
        type: "error",
        message: "Enter a client name and review comment to add.",
      });
      return;
    }

    const newReview: ServicesPageReview = {
      id: `rev-${Date.now()}`,
      client_name: reviewClientName.trim(),
      role_or_org: reviewRoleOrOrg.trim(),
      rating: reviewRating,
      comment: reviewComment.trim(),
    };

    setPageContent((prev) => ({
      ...prev,
      quality: {
        ...prev.quality,
        fallback_reviews: [newReview, ...prev.quality.fallback_reviews],
      },
    }));

    setReviewClientName("");
    setReviewRoleOrOrg("");
    setReviewRating(5);
    setReviewComment("");
    setStatus({
      type: "success",
      message:
        "Review added to section config. Click 'Save Page Sections' to publish.",
    });
  };

  const handleRemoveFallbackReview = (reviewId: string) => {
    setPageContent((prev) => ({
      ...prev,
      quality: {
        ...prev.quality,
        fallback_reviews: prev.quality.fallback_reviews.filter(
          (r) => r.id !== reviewId
        ),
      },
    }));
  };

  const resetServiceForm = () => {
    setEditingServiceId(null);
    setTitle("");
    setSubtitle("");
    setSlug("");
    setIconName("Code2");
    setShortDescription("");
    setFullDescription("");
    setIsActive(true);
    setTiers(createDefaultTiers());
  };

  const handleEditService = (srv: AgencyService) => {
    setStatus(null);
    // Treat demo fallback rows (non-UUID IDs) as new database rows on save
    setEditingServiceId(isValidUuid(srv.id) ? srv.id : null);
    setTitle(srv.title);
    setSubtitle(srv.subtitle || srv.category || "");
    setSlug(srv.slug || "");
    setIconName(srv.icon_name || "Code2");
    setShortDescription(srv.short_description);
    setFullDescription(srv.full_description || srv.short_description);
    setIsActive(srv.is_active !== false);
    setTiers(
      srv.tiers && srv.tiers.length > 0
        ? srv.tiers.map((t, idx) => ({
            tier_number: t.tier_number ?? idx + 1,
            name: t.name,
            price: t.price,
            delivery_days: t.delivery_days ?? 7,
            deliverables: Array.isArray(t.deliverables) ? t.deliverables : [],
          }))
        : createDefaultTiers()
    );
  };

  const handleSaveService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !shortDescription.trim()) {
      setStatus({
        type: "error",
        message: "Service title and short description are required.",
      });
      return;
    }

    setSavingService(true);
    setStatus(null);

    const computedSlug =
      slug.trim() ||
      title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");

    const validEditId = isValidUuid(editingServiceId) ? editingServiceId : null;

    const firstTierPrice = tiers[0]?.price ?? 0;
    const computedStartingLabel =
      firstTierPrice > 0
        ? `From ₹${firstTierPrice.toLocaleString("en-IN")}`
        : "Custom Quote";

    const payload = {
      title: title.trim(),
      subtitle: subtitle.trim() || null,
      category: subtitle.trim() || "Service",
      slug: computedSlug,
      icon_name: iconName,
      short_description: shortDescription.trim(),
      full_description: fullDescription.trim() || shortDescription.trim(),
      starting_price_label: computedStartingLabel,
      is_active: isActive,
      tiers,
      sort_order: validEditId
        ? services.find((s) => s.id === validEditId)?.sort_order ?? 1
        : services.length + 1,
    };

    const query = validEditId
      ? supabase
          .from("agency_services")
          .update(payload)
          .eq("id", validEditId)
      : supabase.from("agency_services").insert(payload);

    const { error } = await query;

    if (error) {
      setStatus({ type: "error", message: error.message });
    } else {
      setStatus({
        type: "success",
        message: validEditId
          ? "Service updated in Supabase."
          : "New service saved to Supabase.",
      });
      resetServiceForm();
      await loadData();
      router.refresh();
    }

    setSavingService(false);
  };

  const handleDeleteService = async (id: string) => {
    setStatus(null);

    if (!isValidUuid(id)) {
      setServices((prev) => prev.filter((item) => item.id !== id));
      if (editingServiceId === id) resetServiceForm();
      setStatus({
        type: "success",
        message: "Demo fallback service removed from current list.",
      });
      return;
    }

    const { error } = await supabase
      .from("agency_services")
      .delete()
      .eq("id", id);

    if (error) {
      setStatus({ type: "error", message: error.message });
    } else {
      setStatus({ type: "success", message: "Service deleted." });
      if (editingServiceId === id) resetServiceForm();
      setServices((prev) => prev.filter((item) => item.id !== id));
      router.refresh();
    }
  };

  const updateTier = (idx: number, patch: Partial<ServiceTier>) => {
    setTiers((prev) =>
      prev.map((t, i) => (i === idx ? { ...t, ...patch } : t))
    );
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
              Services CMS
            </p>
            <h1 className="mt-1 text-2xl font-extrabold text-slate-900 sm:text-3xl dark:text-white">
              Manage Services & Page Sections
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Edit hero copy & photo, default custom-service details, quality badges/reviews, and service cards with 5 tiers.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/services"
              target="_blank"
              className="font-aisha inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xl text-slate-700 transition hover:border-indigo-500 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-indigo-400"
            >
              View /services <ArrowUpRight className="h-4 w-4" />
            </Link>
            <Link
              href="/admin/dashboard"
              className="font-aisha inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xl text-slate-700 transition hover:border-indigo-500 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-indigo-400"
            >
              <ArrowLeft className="h-4 w-4" /> Dashboard
            </Link>
          </div>
        </div>

        {/* Status Banner */}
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
            Page Sections & Quality
          </button>
          <button
            type="button"
            onClick={() => setActiveMode("catalog")}
            className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-base font-semibold transition ${
              activeMode === "catalog"
                ? "border-indigo-600 bg-indigo-600 text-white"
                : "border-slate-200 bg-white text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
            }`}
          >
            <Layers className="h-4 w-4" />
            Service Cards & 5 Tiers ({services.length})
          </button>
        </div>

        {/* TAB 1: PAGE SECTIONS & QUALITY */}
        {activeMode === "sections" && (
          <div className="mt-6 space-y-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8 dark:border-slate-800 dark:bg-slate-900/75 dark:shadow-none">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                1. Hero Section
              </h2>
              <button
                type="button"
                onClick={handleSavePageSections}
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
              <Field label="Hero Photo URL">
                <input
                  type="text"
                  value={pageContent.hero.image_url}
                  onChange={(e) =>
                    setPageContent({
                      ...pageContent,
                      hero: { ...pageContent.hero, image_url: e.target.value },
                    })
                  }
                  className={INPUT_CLS}
                />
              </Field>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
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
              <Field label="Hero Photo Alt Text">
                <input
                  type="text"
                  value={pageContent.hero.image_alt}
                  onChange={(e) =>
                    setPageContent({
                      ...pageContent,
                      hero: { ...pageContent.hero, image_alt: e.target.value },
                    })
                  }
                  className={INPUT_CLS}
                />
              </Field>
            </div>

            <Field label="Hero Description">
              <textarea
                rows={3}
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

            {/* 2. Our Services Section Copy */}
            <div className="border-t border-slate-200 pt-6 dark:border-slate-800">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                2. Our Services Section Copy
              </h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <Field label="Section Heading">
                  <input
                    type="text"
                    value={pageContent.catalog.heading}
                    onChange={(e) =>
                      setPageContent({
                        ...pageContent,
                        catalog: {
                          ...pageContent.catalog,
                          heading: e.target.value,
                        },
                      })
                    }
                    className={INPUT_CLS}
                  />
                </Field>
                <Field label="Card Click Prompt">
                  <input
                    type="text"
                    value={pageContent.catalog.select_prompt}
                    onChange={(e) =>
                      setPageContent({
                        ...pageContent,
                        catalog: {
                          ...pageContent.catalog,
                          select_prompt: e.target.value,
                        },
                      })
                    }
                    className={INPUT_CLS}
                  />
                </Field>
              </div>
              <div className="mt-4">
                <Field label="Section Subheading">
                  <textarea
                    rows={2}
                    value={pageContent.catalog.subheading}
                    onChange={(e) =>
                      setPageContent({
                        ...pageContent,
                        catalog: {
                          ...pageContent.catalog,
                          subheading: e.target.value,
                        },
                      })
                    }
                    className={INPUT_CLS}
                  />
                </Field>
              </div>
            </div>

            {/* 3. Services Details Section */}
            <div className="border-t border-slate-200 pt-6 dark:border-slate-800">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                3. Services Details Section (Default Custom Services & Selected Service CTA)
              </h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-3">
                <Field label="Default Badge">
                  <input
                    type="text"
                    value={pageContent.default_detail.badge}
                    onChange={(e) =>
                      setPageContent({
                        ...pageContent,
                        default_detail: {
                          ...pageContent.default_detail,
                          badge: e.target.value,
                        },
                      })
                    }
                    className={INPUT_CLS}
                  />
                </Field>
                <Field label="Default Title">
                  <input
                    type="text"
                    value={pageContent.default_detail.title}
                    onChange={(e) =>
                      setPageContent({
                        ...pageContent,
                        default_detail: {
                          ...pageContent.default_detail,
                          title: e.target.value,
                        },
                      })
                    }
                    className={INPUT_CLS}
                  />
                </Field>
                <Field label="Default Redirect Button Label">
                  <input
                    type="text"
                    value={pageContent.default_detail.cta_label}
                    onChange={(e) =>
                      setPageContent({
                        ...pageContent,
                        default_detail: {
                          ...pageContent.default_detail,
                          cta_label: e.target.value,
                        },
                      })
                    }
                    className={INPUT_CLS}
                  />
                </Field>
              </div>

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <Field label="Default Description">
                  <textarea
                    rows={3}
                    value={pageContent.default_detail.description}
                    onChange={(e) =>
                      setPageContent({
                        ...pageContent,
                        default_detail: {
                          ...pageContent.default_detail,
                          description: e.target.value,
                        },
                      })
                    }
                    className={INPUT_CLS}
                  />
                </Field>
                <Field label="Default Highlights (comma-separated)">
                  <textarea
                    rows={3}
                    value={pageContent.default_detail.highlights.join(", ")}
                    onChange={(e) =>
                      setPageContent({
                        ...pageContent,
                        default_detail: {
                          ...pageContent.default_detail,
                          highlights: e.target.value
                            .split(",")
                            .map((s) => s.trim())
                            .filter(Boolean),
                        },
                      })
                    }
                    className={INPUT_CLS}
                  />
                </Field>
              </div>

              <div className="mt-4 grid gap-4 sm:grid-cols-3">
                <Field label="Default Button Link">
                  <input
                    type="text"
                    value={pageContent.default_detail.cta_href}
                    onChange={(e) =>
                      setPageContent({
                        ...pageContent,
                        default_detail: {
                          ...pageContent.default_detail,
                          cta_href: e.target.value,
                        },
                      })
                    }
                    className={INPUT_CLS}
                  />
                </Field>
                <Field label="Custom Budget CTA Label">
                  <input
                    type="text"
                    value={pageContent.selected_detail.custom_budget_cta_label}
                    onChange={(e) =>
                      setPageContent({
                        ...pageContent,
                        selected_detail: {
                          ...pageContent.selected_detail,
                          custom_budget_cta_label: e.target.value,
                        },
                      })
                    }
                    className={INPUT_CLS}
                  />
                </Field>
                <Field label="Custom Budget Contact Link">
                  <input
                    type="text"
                    value={pageContent.selected_detail.custom_budget_cta_href}
                    onChange={(e) =>
                      setPageContent({
                        ...pageContent,
                        selected_detail: {
                          ...pageContent.selected_detail,
                          custom_budget_cta_href: e.target.value,
                        },
                      })
                    }
                    className={INPUT_CLS}
                  />
                </Field>
              </div>
            </div>

            {/* 4. Services Quality & Reviews Section */}
            <div className="border-t border-slate-200 pt-6 dark:border-slate-800">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                4. Services Quality & Reviews Section
              </h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <Field label="Quality Section Heading">
                  <input
                    type="text"
                    value={pageContent.quality.heading}
                    onChange={(e) =>
                      setPageContent({
                        ...pageContent,
                        quality: {
                          ...pageContent.quality,
                          heading: e.target.value,
                        },
                      })
                    }
                    className={INPUT_CLS}
                  />
                </Field>
                <Field label="Trust Badges (comma-separated)">
                  <input
                    type="text"
                    value={pageContent.quality.badges.join(", ")}
                    onChange={(e) =>
                      setPageContent({
                        ...pageContent,
                        quality: {
                          ...pageContent.quality,
                          badges: e.target.value
                            .split(",")
                            .map((s) => s.trim())
                            .filter(Boolean),
                        },
                      })
                    }
                    className={INPUT_CLS}
                  />
                </Field>
                <Field label="Reviews Shown (1–4)">
                  <input
                    type="number"
                    min={1}
                    max={4}
                    value={pageContent.quality.reviews_count}
                    onChange={(e) =>
                      setPageContent({
                        ...pageContent,
                        quality: {
                          ...pageContent.quality,
                          reviews_count: Math.max(
                            1,
                            Math.min(4, Number(e.target.value) || 2)
                          ),
                        },
                      })
                    }
                    className={INPUT_CLS}
                  />
                </Field>
                <Field label="View More Reviews Button">
                  <input
                    type="text"
                    value={pageContent.quality.view_more_label}
                    onChange={(e) =>
                      setPageContent({
                        ...pageContent,
                        quality: {
                          ...pageContent.quality,
                          view_more_label: e.target.value,
                        },
                      })
                    }
                    className={INPUT_CLS}
                  />
                </Field>
                <Field label="View More Reviews Link">
                  <input
                    type="text"
                    value={pageContent.quality.view_more_href}
                    onChange={(e) =>
                      setPageContent({
                        ...pageContent,
                        quality: {
                          ...pageContent.quality,
                          view_more_href: e.target.value,
                        },
                      })
                    }
                    className={INPUT_CLS}
                  />
                </Field>
                <Field label="Publish New Review Button">
                  <input
                    type="text"
                    value={pageContent.quality.publish_review_label}
                    onChange={(e) =>
                      setPageContent({
                        ...pageContent,
                        quality: {
                          ...pageContent.quality,
                          publish_review_label: e.target.value,
                        },
                      })
                    }
                    className={INPUT_CLS}
                  />
                </Field>
              </div>

              <div className="mt-4">
                <Field label="Quality Section Subheading">
                  <textarea
                    rows={2}
                    value={pageContent.quality.subheading}
                    onChange={(e) =>
                      setPageContent({
                        ...pageContent,
                        quality: {
                          ...pageContent.quality,
                          subheading: e.target.value,
                        },
                      })
                    }
                    className={INPUT_CLS}
                  />
                </Field>
              </div>

              {/* Fallback / Seeded Reviews Shown When agency_reviews Has Fewer Rows */}
              <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Fallback Client Reviews ({pageContent.quality.fallback_reviews.length})
                </h3>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Displayed if approved rows in agency_reviews are not yet added.
                </p>

                <div className="mt-3 grid gap-3 sm:grid-cols-3">
                  <input
                    type="text"
                    value={reviewClientName}
                    onChange={(e) => setReviewClientName(e.target.value)}
                    placeholder="Client name"
                    className={INPUT_CLS}
                  />
                  <input
                    type="text"
                    value={reviewRoleOrOrg}
                    onChange={(e) => setReviewRoleOrOrg(e.target.value)}
                    placeholder="Role or organization"
                    className={INPUT_CLS}
                  />
                  <select
                    value={reviewRating}
                    onChange={(e) => setReviewRating(Number(e.target.value))}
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
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="Client review quote..."
                    className={`${INPUT_CLS} flex-1`}
                  />
                  <button
                    type="button"
                    onClick={handleAddFallbackReview}
                    className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-base text-white hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-500"
                  >
                    <Plus className="h-4 w-4" /> Add Review
                  </button>
                </div>

                {pageContent.quality.fallback_reviews.length > 0 && (
                  <div className="mt-4 space-y-2">
                    {pageContent.quality.fallback_reviews.map((rev) => (
                      <div
                        key={rev.id}
                        className="flex items-start justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3 text-xs dark:border-slate-800 dark:bg-slate-900"
                      >
                        <div>
                          <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
                            <span>{rev.client_name}</span>
                            {rev.role_or_org && (
                              <span className="font-normal text-slate-500 dark:text-slate-400">
                                • {rev.role_or_org}
                              </span>
                            )}
                            <span className="inline-flex items-center gap-0.5 text-amber-500">
                              <Star className="h-3 w-3 fill-amber-400" />
                              {rev.rating}
                            </span>
                          </div>
                          <p className="mt-1 text-slate-600 dark:text-slate-300">
                            “{rev.comment}”
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveFallbackReview(rev.id)}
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

        {/* TAB 2: SERVICE CARDS & 5 TIERS */}
        {activeMode === "catalog" && (
          <div className="mt-6 grid gap-6 lg:grid-cols-12">
            <form
              onSubmit={handleSaveService}
              className="space-y-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-7 dark:border-slate-800 dark:bg-slate-900/75 dark:shadow-none"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  {editingServiceId ? "Edit Service" : "Add Service"}
                </h2>
                {editingServiceId && (
                  <button
                    type="button"
                    onClick={resetServiceForm}
                    className="text-sm font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                  >
                    + New Service
                  </button>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Title">
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className={INPUT_CLS}
                  />
                </Field>
                <Field label="Subtitle">
                  <input
                    type="text"
                    value={subtitle}
                    onChange={(e) => setSubtitle(e.target.value)}
                    placeholder="e.g., Web & Full-Stack"
                    className={INPUT_CLS}
                  />
                </Field>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Icon">
                  <select
                    value={iconName}
                    onChange={(e) => setIconName(e.target.value)}
                    className={INPUT_CLS}
                  >
                    <option value="Code2">Code2</option>
                    <option value="Globe">Globe</option>
                    <option value="Palette">Palette</option>
                    <option value="Smartphone">Smartphone</option>
                    <option value="TrendingUp">TrendingUp</option>
                    <option value="Languages">Languages</option>
                  </select>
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

              <Field label="Short Description (shown on card)">
                <textarea
                  rows={2}
                  required
                  value={shortDescription}
                  onChange={(e) => setShortDescription(e.target.value)}
                  className={INPUT_CLS}
                />
              </Field>

              <Field label="Full Description (shown in details section)">
                <textarea
                  rows={3}
                  value={fullDescription}
                  onChange={(e) => setFullDescription(e.target.value)}
                  className={INPUT_CLS}
                />
              </Field>

              <div className="space-y-3 border-t border-slate-200 pt-4 dark:border-slate-800">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                  5 Pricing Tiers
                </h3>
                {tiers.map((tier, idx) => (
                  <div
                    key={tier.tier_number}
                    className="grid gap-2 rounded-xl border border-slate-200 p-3 sm:grid-cols-12 dark:border-slate-800"
                  >
                    <div className="sm:col-span-4">
                      <label className="text-[11px] font-semibold text-slate-500">
                        Tier {tier.tier_number} Name
                      </label>
                      <input
                        type="text"
                        value={tier.name}
                        onChange={(e) =>
                          updateTier(idx, { name: e.target.value })
                        }
                        className={INPUT_CLS}
                      />
                    </div>
                    <div className="sm:col-span-3">
                      <label className="text-[11px] font-semibold text-slate-500">
                        Price (₹)
                      </label>
                      <input
                        type="number"
                        value={tier.price}
                        onChange={(e) =>
                          updateTier(idx, {
                            price: Number(e.target.value) || 0,
                          })
                        }
                        className={INPUT_CLS}
                      />
                    </div>
                    <div className="sm:col-span-5">
                      <label className="text-[11px] font-semibold text-slate-500">
                        Deliverables (comma-separated)
                      </label>
                      <input
                        type="text"
                        value={tier.deliverables.join(", ")}
                        onChange={(e) =>
                          updateTier(idx, {
                            deliverables: e.target.value
                              .split(",")
                              .map((d) => d.trim())
                              .filter(Boolean),
                          })
                        }
                        className={INPUT_CLS}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                />
                Active on /services
              </label>

              <button
                type="submit"
                disabled={savingService}
                className="font-aisha inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-xl text-white hover:bg-indigo-700 disabled:opacity-60"
              >
                {savingService ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Plus className="h-4 w-4" />
                )}
                {editingServiceId ? "Update Service" : "Save Service"}
              </button>
            </form>

            <div className="space-y-3 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-5 dark:border-slate-800 dark:bg-slate-900/75 dark:shadow-none">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Existing Services ({services.length})
              </h2>
              {loading ? (
                <p className="text-sm text-slate-500">Loading services...</p>
              ) : (
                services.map((srv) => (
                  <div
                    key={srv.id}
                    className="flex items-start justify-between gap-3 rounded-2xl border border-slate-200 p-4 dark:border-slate-800"
                  >
                    <div>
                      <p className="font-bold text-slate-900 dark:text-white">
                        {srv.title}
                      </p>
                      <p className="text-xs text-indigo-600 dark:text-indigo-400">
                        {srv.subtitle || srv.category}
                      </p>
                      <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                        {srv.short_description}
                      </p>
                    </div>
                    <div className="flex shrink-0 gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleEditService(srv)}
                        className="rounded-lg border border-slate-200 px-2.5 py-1 text-sm font-semibold text-indigo-600 hover:bg-indigo-50 dark:border-slate-700 dark:text-indigo-400"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteService(srv.id)}
                        aria-label="Delete service"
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