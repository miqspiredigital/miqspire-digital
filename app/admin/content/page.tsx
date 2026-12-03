"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Save,
  RotateCcw,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ArrowUpRight,
  LayoutTemplate,
  Star,
  Sliders,
  Shield,
  FolderKanban,
  Users,
  Headset,
} from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import {
  AccessModeItem,
  DEFAULT_HOME_SECTIONS_CONTENT,
  HomeSectionsContent,
} from "@/types/home-content";

type SectionTab =
  | "hero"
  | "capabilities"
  | "budget_model"
  | "floor_tier_promise"
  | "featured_projects"
  | "client_access"
  | "admin_sla";

const SECTION_TABS: {
  id: SectionTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: "hero", label: "1. Hero & Badges", icon: LayoutTemplate },
  { id: "capabilities", label: "2. Capabilities", icon: Star },
  { id: "budget_model", label: "3. Budget Model", icon: Sliders },
  { id: "floor_tier_promise", label: "4. Floor-Tier Promise", icon: Shield },
  { id: "featured_projects", label: "5. Featured Projects", icon: FolderKanban },
  { id: "client_access", label: "6. Client Access", icon: Users },
  { id: "admin_sla", label: "7. 24h Admin SLA", icon: Headset },
];

function mergeHomeContent(
  raw?: Partial<HomeSectionsContent> | null
): HomeSectionsContent {
  if (!raw) return DEFAULT_HOME_SECTIONS_CONTENT;
  return {
    hero: {
      ...DEFAULT_HOME_SECTIONS_CONTENT.hero,
      ...(raw.hero || {}),
      badges: Array.isArray(raw.hero?.badges)
        ? raw.hero.badges
        : DEFAULT_HOME_SECTIONS_CONTENT.hero.badges,
    },
    capabilities: {
      ...DEFAULT_HOME_SECTIONS_CONTENT.capabilities,
      ...(raw.capabilities || {}),
    },
    budget_model: {
      ...DEFAULT_HOME_SECTIONS_CONTENT.budget_model,
      ...(raw.budget_model || {}),
    },
    floor_tier_promise: {
      ...DEFAULT_HOME_SECTIONS_CONTENT.floor_tier_promise,
      ...(raw.floor_tier_promise || {}),
    },
    featured_projects: {
      ...DEFAULT_HOME_SECTIONS_CONTENT.featured_projects,
      ...(raw.featured_projects || {}),
    },
    client_access: {
      ...DEFAULT_HOME_SECTIONS_CONTENT.client_access,
      ...(raw.client_access || {}),
      modes: Array.isArray(raw.client_access?.modes)
        ? raw.client_access.modes
        : DEFAULT_HOME_SECTIONS_CONTENT.client_access.modes,
    },
    admin_sla: {
      ...DEFAULT_HOME_SECTIONS_CONTENT.admin_sla,
      ...(raw.admin_sla || {}),
    },
  };
}

export default function AdminContentPage() {
  const router = useRouter();
  const supabase = createClient();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<SectionTab>("hero");
  const [content, setContent] = useState<HomeSectionsContent>(
    DEFAULT_HOME_SECTIONS_CONTENT
  );
  const [newBadge, setNewBadge] = useState("");
  const [status, setStatus] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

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

      const { data } = await supabase
        .from("site_content")
        .select("home_sections, hero_content")
        .eq("id", "home")
        .maybeSingle();

      if (!active) return;

      if (data) {
        const merged = mergeHomeContent(data.home_sections);
        // Backwards compatibility if hero_content column was populated earlier
        if (data.hero_content && Object.keys(data.hero_content).length > 0) {
          merged.hero = {
            ...merged.hero,
            ...data.hero_content,
          };
        }
        setContent(merged);
      }

      setLoading(false);
    }

    init();
    return () => {
      active = false;
    };
  }, [router, supabase]);

  const handleSave = async () => {
    setSaving(true);
    setStatus(null);

    try {
      const heroPayload = {
        headline: content.hero.headline,
        subheadline: content.hero.subheadline,
        primary_cta: content.hero.primary_cta,
        secondary_cta: content.hero.secondary_cta,
        hero_image_url: content.hero.hero_image_url,
        badges: content.hero.badges,
      };

      const { error } = await supabase.from("site_content").upsert(
        {
          id: "home",
          hero_content: heroPayload,
          home_sections: content,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "id" }
      );

      if (error) {
        setStatus({ type: "error", message: error.message });
      } else {
        setStatus({
          type: "success",
          message: "Homepage content saved and published.",
        });
        router.refresh();
      }
    } catch {
      setStatus({
        type: "error",
        message: "Failed to save homepage content. Please try again.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleResetDefaults = () => {
    setContent(DEFAULT_HOME_SECTIONS_CONTENT);
    setStatus({
      type: "success",
      message: "Restored default copy in editor. Click Save Changes to publish.",
    });
  };

  const addBadge = () => {
    const trimmed = newBadge.trim();
    if (!trimmed) return;
    setContent((prev) => ({
      ...prev,
      hero: {
        ...prev.hero,
        badges: [...prev.hero.badges, trimmed],
      },
    }));
    setNewBadge("");
  };

  const removeBadge = (index: number) => {
    setContent((prev) => ({
      ...prev,
      hero: {
        ...prev.hero,
        badges: prev.hero.badges.filter((_, idx) => idx !== index),
      },
    }));
  };

  const updateAccessMode = (
    index: number,
    patch: Partial<AccessModeItem>
  ) => {
    setContent((prev) => ({
      ...prev,
      client_access: {
        ...prev.client_access,
        modes: prev.client_access.modes.map((mode, idx) =>
          idx === index ? { ...mode, ...patch } : mode
        ),
      },
    }));
  };

  const addAccessMode = () => {
    setContent((prev) => ({
      ...prev,
      client_access: {
        ...prev.client_access,
        modes: [
          ...prev.client_access.modes,
          {
            title: "New Access Tier",
            description: "Describe client benefits and support level.",
            icon_name: "ShieldCheck",
          },
        ],
      },
    }));
  };

  const removeAccessMode = (index: number) => {
    setContent((prev) => ({
      ...prev,
      client_access: {
        ...prev.client_access,
        modes: prev.client_access.modes.filter((_, idx) => idx !== index),
      },
    }));
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-sm text-slate-600 dark:text-slate-400">
        Loading homepage editor...
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-50/70 pb-24 pt-8 lg:pt-12 dark:bg-slate-950">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900/75 dark:shadow-none">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Homepage CMS
            </p>
            <h1 className="mt-1 text-2xl font-extrabold text-slate-900 sm:text-3xl dark:text-white">
              Edit Homepage Sections
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Update every headline, description, CTA button, link, and badge across all 7 homepage sections.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/"
              target="_blank"
              className="group font-aisha inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xl text-slate-700 transition hover:border-indigo-500 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-indigo-400"
            >
              Preview Home <ArrowUpRight className="h-4 w-4 -translate-y-0.5 transition duration-200 ease-out group-hover:-translate-y-1 group-hover:translate-x-1" />
            </Link>

            <button
              type="button"
              onClick={handleResetDefaults}
              className="group font-aisha inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xl text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <RotateCcw className="h-4 w-4 -translate-y-0.5 transition-all duration-200 group-hover:-rotate-360" /> Reset Defaults
            </button>

            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="font-aisha inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-xl text-white shadow-sm transition-transform duration-300 ease-in-out hover:scale-105 hover:bg-indigo-700 disabled:opacity-60 dark:hover:bg-indigo-500"
            >
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  Save Changes
                </>
              )}
            </button>
          </div>
        </div>

        {/* Status Alert */}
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

        {/* Section Selector Pills */}
        <div className="mt-6 flex flex-wrap gap-2">
          {SECTION_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`font-sans inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition sm:text-sm ${
                  active
                    ? "border-indigo-600 bg-indigo-600 text-white shadow-xs"
                    : "border-slate-200 bg-white text-slate-700 hover:border-indigo-400 hover:text-indigo-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-slate-700"
                }`}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Editor Card */}
        <div className="mt-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8 dark:border-slate-800 dark:bg-slate-900/75 dark:shadow-none">
          {/* 1. HERO SECTION */}
          {activeTab === "hero" && (
            <div className="space-y-6">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                Section 1: Hero & Trust Badges
              </h2>

              <Field label="Hero Headline">
                <input
                  type="text"
                  value={content.hero.headline}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      hero: { ...content.hero, headline: e.target.value },
                    })
                  }
                  className={INPUT_CLS}
                />
              </Field>

              <Field label="Hero Subheadline">
                <textarea
                  rows={3}
                  value={content.hero.subheadline}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      hero: { ...content.hero, subheadline: e.target.value },
                    })
                  }
                  className={INPUT_CLS}
                />
              </Field>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Primary Button Text">
                  <input
                    type="text"
                    value={content.hero.primary_cta}
                    onChange={(e) =>
                      setContent({
                        ...content,
                        hero: { ...content.hero, primary_cta: e.target.value },
                      })
                    }
                    className={INPUT_CLS}
                  />
                </Field>
                <Field label="Primary Button Link">
                  <input
                    type="text"
                    value={content.hero.primary_cta_href}
                    onChange={(e) =>
                      setContent({
                        ...content,
                        hero: {
                          ...content.hero,
                          primary_cta_href: e.target.value,
                        },
                      })
                    }
                    className={INPUT_CLS}
                  />
                </Field>
                <Field label="Secondary Button Text">
                  <input
                    type="text"
                    value={content.hero.secondary_cta}
                    onChange={(e) =>
                      setContent({
                        ...content,
                        hero: {
                          ...content.hero,
                          secondary_cta: e.target.value,
                        },
                      })
                    }
                    className={INPUT_CLS}
                  />
                </Field>
                <Field label="Secondary Button Link">
                  <input
                    type="text"
                    value={content.hero.secondary_cta_href}
                    onChange={(e) =>
                      setContent({
                        ...content,
                        hero: {
                          ...content.hero,
                          secondary_cta_href: e.target.value,
                        },
                      })
                    }
                    className={INPUT_CLS}
                  />
                </Field>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Hero Image URL">
                  <input
                    type="text"
                    value={content.hero.hero_image_url}
                    onChange={(e) =>
                      setContent({
                        ...content,
                        hero: {
                          ...content.hero,
                          hero_image_url: e.target.value,
                        },
                      })
                    }
                    className={INPUT_CLS}
                  />
                </Field>
                <Field label="Hero Image Alt Text">
                  <input
                    type="text"
                    value={content.hero.hero_image_alt}
                    onChange={(e) =>
                      setContent({
                        ...content,
                        hero: {
                          ...content.hero,
                          hero_image_alt: e.target.value,
                        },
                      })
                    }
                    className={INPUT_CLS}
                  />
                </Field>
              </div>

              {/* Trust Badges */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                  Trust Badges
                </label>
                <div className="mt-2 flex flex-wrap gap-2">
                  {content.hero.badges.map((badge, idx) => (
                    <span
                      key={`${badge}-${idx}`}
                      className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-medium text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    >
                      {badge}
                      <button
                        type="button"
                        onClick={() => removeBadge(idx)}
                        aria-label={`Remove ${badge}`}
                        className="text-slate-400 hover:text-rose-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </span>
                  ))}
                </div>
                <div className="mt-3 flex gap-2">
                  <input
                    type="text"
                    value={newBadge}
                    onChange={(e) => setNewBadge(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addBadge();
                      }
                    }}
                    placeholder="Add a trust badge..."
                    className={INPUT_CLS}
                  />
                  <button
                    type="button"
                    onClick={addBadge}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-xl text-white hover:bg-indigo-700"
                  >
                    <Plus className="h-4 w-4" /> Add
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* 2. CAPABILITIES SECTION */}
          {activeTab === "capabilities" && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                  Section 2: Features & Capabilities
                </h2>
                <Link
                  href="/admin/services"
                  className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                >
                  Edit individual service cards in Services Manager →
                </Link>
              </div>

              <Field label="Section Heading">
                <input
                  type="text"
                  value={content.capabilities.heading}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      capabilities: {
                        ...content.capabilities,
                        heading: e.target.value,
                      },
                    })
                  }
                  className={INPUT_CLS}
                />
              </Field>

              <Field label="Section Subheading">
                <textarea
                  rows={3}
                  value={content.capabilities.subheading}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      capabilities: {
                        ...content.capabilities,
                        subheading: e.target.value,
                      },
                    })
                  }
                  className={INPUT_CLS}
                />
              </Field>

              <Field label="Service Card Link Label">
                <input
                  type="text"
                  value={content.capabilities.service_cta_label}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      capabilities: {
                        ...content.capabilities,
                        service_cta_label: e.target.value,
                      },
                    })
                  }
                  className={INPUT_CLS}
                />
              </Field>

              <div className="border-t border-slate-200 pt-5 dark:border-slate-800">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Custom Scope Highlight Card
                </h3>
                <div className="mt-4 space-y-4">
                  <Field label="Custom Card Title">
                    <input
                      type="text"
                      value={content.capabilities.custom_card_title}
                      onChange={(e) =>
                        setContent({
                          ...content,
                          capabilities: {
                            ...content.capabilities,
                            custom_card_title: e.target.value,
                          },
                        })
                      }
                      className={INPUT_CLS}
                    />
                  </Field>
                  <Field label="Custom Card Description">
                    <textarea
                      rows={3}
                      value={content.capabilities.custom_card_description}
                      onChange={(e) =>
                        setContent({
                          ...content,
                          capabilities: {
                            ...content.capabilities,
                            custom_card_description: e.target.value,
                          },
                        })
                      }
                      className={INPUT_CLS}
                    />
                  </Field>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Custom Card Button Text">
                      <input
                        type="text"
                        value={content.capabilities.custom_card_cta_label}
                        onChange={(e) =>
                          setContent({
                            ...content,
                            capabilities: {
                              ...content.capabilities,
                              custom_card_cta_label: e.target.value,
                            },
                          })
                        }
                        className={INPUT_CLS}
                      />
                    </Field>
                    <Field label="Custom Card Button Link">
                      <input
                        type="text"
                        value={content.capabilities.custom_card_cta_href}
                        onChange={(e) =>
                          setContent({
                            ...content,
                            capabilities: {
                              ...content.capabilities,
                              custom_card_cta_href: e.target.value,
                            },
                          })
                        }
                        className={INPUT_CLS}
                      />
                    </Field>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 3. BUDGET MODEL SECTION */}
          {activeTab === "budget_model" && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                  Section 3: 5-Tier Budget Model
                </h2>
                <Link
                  href="/admin/services"
                  className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                >
                  Edit tier prices & deliverables in Services Manager →
                </Link>
              </div>

              <Field label="Section Heading">
                <input
                  type="text"
                  value={content.budget_model.heading}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      budget_model: {
                        ...content.budget_model,
                        heading: e.target.value,
                      },
                    })
                  }
                  className={INPUT_CLS}
                />
              </Field>

              <Field label="Section Subheading">
                <textarea
                  rows={2}
                  value={content.budget_model.subheading}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      budget_model: {
                        ...content.budget_model,
                        subheading: e.target.value,
                      },
                    })
                  }
                  className={INPUT_CLS}
                />
              </Field>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Budget Label">
                  <input
                    type="text"
                    value={content.budget_model.budget_label}
                    onChange={(e) =>
                      setContent({
                        ...content,
                        budget_model: {
                          ...content.budget_model,
                          budget_label: e.target.value,
                        },
                      })
                    }
                    className={INPUT_CLS}
                  />
                </Field>
                <Field label="Slider Step (₹)">
                  <input
                    type="number"
                    min={100}
                    step={100}
                    value={content.budget_model.slider_step}
                    onChange={(e) =>
                      setContent({
                        ...content,
                        budget_model: {
                          ...content.budget_model,
                          slider_step: Number(e.target.value) || 1000,
                        },
                      })
                    }
                    className={INPUT_CLS}
                  />
                </Field>
                <Field label="Matched Tier Prefix">
                  <input
                    type="text"
                    value={content.budget_model.matched_tier_prefix}
                    onChange={(e) =>
                      setContent({
                        ...content,
                        budget_model: {
                          ...content.budget_model,
                          matched_tier_prefix: e.target.value,
                        },
                      })
                    }
                    className={INPUT_CLS}
                  />
                </Field>
                <Field label="Surplus Boost Suffix">
                  <input
                    type="text"
                    value={content.budget_model.surplus_suffix}
                    onChange={(e) =>
                      setContent({
                        ...content,
                        budget_model: {
                          ...content.budget_model,
                          surplus_suffix: e.target.value,
                        },
                      })
                    }
                    className={INPUT_CLS}
                  />
                </Field>
              </div>
            </div>
          )}

          {/* 4. FLOOR-TIER PROMISE SECTION */}
          {activeTab === "floor_tier_promise" && (
            <div className="space-y-6">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                Section 4: Floor-Tier + Surplus Value Boost Promise
              </h2>

              <Field label="Section Heading">
                <input
                  type="text"
                  value={content.floor_tier_promise.heading}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      floor_tier_promise: {
                        ...content.floor_tier_promise,
                        heading: e.target.value,
                      },
                    })
                  }
                  className={INPUT_CLS}
                />
              </Field>

              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-4 rounded-2xl border border-slate-200 p-4 dark:border-slate-800">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    Left Card
                  </h3>
                  <Field label="Title">
                    <input
                      type="text"
                      value={content.floor_tier_promise.left_card_title}
                      onChange={(e) =>
                        setContent({
                          ...content,
                          floor_tier_promise: {
                            ...content.floor_tier_promise,
                            left_card_title: e.target.value,
                          },
                        })
                      }
                      className={INPUT_CLS}
                    />
                  </Field>
                  <Field label="Description">
                    <textarea
                      rows={4}
                      value={content.floor_tier_promise.left_card_description}
                      onChange={(e) =>
                        setContent({
                          ...content,
                          floor_tier_promise: {
                            ...content.floor_tier_promise,
                            left_card_description: e.target.value,
                          },
                        })
                      }
                      className={INPUT_CLS}
                    />
                  </Field>
                </div>

                <div className="space-y-4 rounded-2xl border border-slate-200 p-4 dark:border-slate-800">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    Right Card
                  </h3>
                  <Field label="Title">
                    <input
                      type="text"
                      value={content.floor_tier_promise.right_card_title}
                      onChange={(e) =>
                        setContent({
                          ...content,
                          floor_tier_promise: {
                            ...content.floor_tier_promise,
                            right_card_title: e.target.value,
                          },
                        })
                      }
                      className={INPUT_CLS}
                    />
                  </Field>
                  <Field label="Description">
                    <textarea
                      rows={4}
                      value={content.floor_tier_promise.right_card_description}
                      onChange={(e) =>
                        setContent({
                          ...content,
                          floor_tier_promise: {
                            ...content.floor_tier_promise,
                            right_card_description: e.target.value,
                          },
                        })
                      }
                      className={INPUT_CLS}
                    />
                  </Field>
                  <Field label="CTA Button Label">
                    <input
                      type="text"
                      value={content.floor_tier_promise.right_card_cta_label}
                      onChange={(e) =>
                        setContent({
                          ...content,
                          floor_tier_promise: {
                            ...content.floor_tier_promise,
                            right_card_cta_label: e.target.value,
                          },
                        })
                      }
                      className={INPUT_CLS}
                    />
                  </Field>
                  <Field label="CTA Button Link">
                    <input
                      type="text"
                      value={content.floor_tier_promise.right_card_cta_href}
                      onChange={(e) =>
                        setContent({
                          ...content,
                          floor_tier_promise: {
                            ...content.floor_tier_promise,
                            right_card_cta_href: e.target.value,
                          },
                        })
                      }
                      className={INPUT_CLS}
                    />
                  </Field>
                </div>
              </div>
            </div>
          )}

          {/* 5. FEATURED PROJECTS SECTION */}
          {activeTab === "featured_projects" && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                  Section 5: Featured Projects
                </h2>
                <Link
                  href="/admin/portfolio"
                  className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                >
                  Edit projects & featured flags in Portfolio Manager →
                </Link>
              </div>

              <Field label="Section Heading">
                <input
                  type="text"
                  value={content.featured_projects.heading}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      featured_projects: {
                        ...content.featured_projects,
                        heading: e.target.value,
                      },
                    })
                  }
                  className={INPUT_CLS}
                />
              </Field>

              <Field label="Section Subheading">
                <input
                  type="text"
                  value={content.featured_projects.subheading}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      featured_projects: {
                        ...content.featured_projects,
                        subheading: e.target.value,
                      },
                    })
                  }
                  className={INPUT_CLS}
                />
              </Field>

              <div className="grid gap-4 sm:grid-cols-3">
                <Field label="Portfolio Link Label">
                  <input
                    type="text"
                    value={content.featured_projects.cta_label}
                    onChange={(e) =>
                      setContent({
                        ...content,
                        featured_projects: {
                          ...content.featured_projects,
                          cta_label: e.target.value,
                        },
                      })
                    }
                    className={INPUT_CLS}
                  />
                </Field>
                <Field label="Portfolio Link URL">
                  <input
                    type="text"
                    value={content.featured_projects.cta_href}
                    onChange={(e) =>
                      setContent({
                        ...content,
                        featured_projects: {
                          ...content.featured_projects,
                          cta_href: e.target.value,
                        },
                      })
                    }
                    className={INPUT_CLS}
                  />
                </Field>
                <Field label="Max Featured Cards">
                  <input
                    type="number"
                    min={1}
                    max={8}
                    value={content.featured_projects.max_items}
                    onChange={(e) =>
                      setContent({
                        ...content,
                        featured_projects: {
                          ...content.featured_projects,
                          max_items: Number(e.target.value) || 4,
                        },
                      })
                    }
                    className={INPUT_CLS}
                  />
                </Field>
              </div>
            </div>
          )}

          {/* 6. CLIENT ACCESS SECTION */}
          {activeTab === "client_access" && (
            <div className="space-y-6">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                Section 6: Client Access & Support
              </h2>

              <div className="grid gap-4 sm:grid-cols-3">
                <Field label="Section Heading">
                  <input
                    type="text"
                    value={content.client_access.heading}
                    onChange={(e) =>
                      setContent({
                        ...content,
                        client_access: {
                          ...content.client_access,
                          heading: e.target.value,
                        },
                      })
                    }
                    className={INPUT_CLS}
                  />
                </Field>
                <Field label="Join Button Label">
                  <input
                    type="text"
                    value={content.client_access.cta_label}
                    onChange={(e) =>
                      setContent({
                        ...content,
                        client_access: {
                          ...content.client_access,
                          cta_label: e.target.value,
                        },
                      })
                    }
                    className={INPUT_CLS}
                  />
                </Field>
                <Field label="Join Button Link">
                  <input
                    type="text"
                    value={content.client_access.cta_href}
                    onChange={(e) =>
                      setContent({
                        ...content,
                        client_access: {
                          ...content.client_access,
                          cta_href: e.target.value,
                        },
                      })
                    }
                    className={INPUT_CLS}
                  />
                </Field>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    Access Mode Cards ({content.client_access.modes.length})
                  </h3>
                  <button
                    type="button"
                    onClick={addAccessMode}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Card
                  </button>
                </div>

                {content.client_access.modes.map((mode, idx) => (
                  <div
                    key={idx}
                    className="rounded-2xl border border-slate-200 p-4 dark:border-slate-800"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold uppercase text-indigo-600 dark:text-indigo-400">
                        Card {idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeAccessMode(idx)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 hover:underline"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Remove
                      </button>
                    </div>

                    <div className="mt-3 grid gap-4 sm:grid-cols-2">
                      <Field label="Card Title">
                        <input
                          type="text"
                          value={mode.title}
                          onChange={(e) =>
                            updateAccessMode(idx, { title: e.target.value })
                          }
                          className={INPUT_CLS}
                        />
                      </Field>
                      <Field label="Icon">
                        <select
                          value={mode.icon_name}
                          onChange={(e) =>
                            updateAccessMode(idx, {
                              icon_name: e.target
                                .value as AccessModeItem["icon_name"],
                            })
                          }
                          className={INPUT_CLS}
                        >
                          <option value="HatGlasses">HatGlasses (Guest)</option>
                          <option value="User">User (Individual)</option>
                          <option value="Building2">
                            Building2 (Institutional)
                          </option>
                          <option value="ShieldCheck">ShieldCheck</option>
                          <option value="Globe">Globe</option>
                        </select>
                      </Field>
                    </div>

                    <div className="mt-3">
                      <Field label="Card Description">
                        <textarea
                          rows={2}
                          value={mode.description}
                          onChange={(e) =>
                            updateAccessMode(idx, {
                              description: e.target.value,
                            })
                          }
                          className={INPUT_CLS}
                        />
                      </Field>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 7. 24-HOUR ADMIN SLA SECTION */}
          {activeTab === "admin_sla" && (
            <div className="space-y-6">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                Section 7: 24-Hour Admin Response SLA
              </h2>

              <Field label="Banner Heading">
                <input
                  type="text"
                  value={content.admin_sla.heading}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      admin_sla: {
                        ...content.admin_sla,
                        heading: e.target.value,
                      },
                    })
                  }
                  className={INPUT_CLS}
                />
              </Field>

              <Field label="Banner Description">
                <textarea
                  rows={3}
                  value={content.admin_sla.description}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      admin_sla: {
                        ...content.admin_sla,
                        description: e.target.value,
                      },
                    })
                  }
                  className={INPUT_CLS}
                />
              </Field>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="WhatsApp Button Label">
                  <input
                    type="text"
                    value={content.admin_sla.whatsapp_label}
                    onChange={(e) =>
                      setContent({
                        ...content,
                        admin_sla: {
                          ...content.admin_sla,
                          whatsapp_label: e.target.value,
                        },
                      })
                    }
                    className={INPUT_CLS}
                  />
                </Field>
                <Field label="WhatsApp URL">
                  <input
                    type="text"
                    value={content.admin_sla.whatsapp_url}
                    onChange={(e) =>
                      setContent({
                        ...content,
                        admin_sla: {
                          ...content.admin_sla,
                          whatsapp_url: e.target.value,
                        },
                      })
                    }
                    className={INPUT_CLS}
                  />
                </Field>
                <Field label="Direct Chat Button Label">
                  <input
                    type="text"
                    value={content.admin_sla.chat_label}
                    onChange={(e) =>
                      setContent({
                        ...content,
                        admin_sla: {
                          ...content.admin_sla,
                          chat_label: e.target.value,
                        },
                      })
                    }
                    className={INPUT_CLS}
                  />
                </Field>
                <Field label="Authenticated Chat Route">
                  <input
                    type="text"
                    value={content.admin_sla.chat_authenticated_href}
                    onChange={(e) =>
                      setContent({
                        ...content,
                        admin_sla: {
                          ...content.admin_sla,
                          chat_authenticated_href: e.target.value,
                        },
                      })
                    }
                    className={INPUT_CLS}
                  />
                </Field>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const INPUT_CLS =
  "mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 transition focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:placeholder-slate-500 dark:focus:border-indigo-500";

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