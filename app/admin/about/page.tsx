"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  ArrowUpRight,
  CheckCircle2,
  Loader2,
  Plus,
  Save,
  Trash2,
} from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import {
  AboutPageContent,
  DEFAULT_ABOUT_PAGE_CONTENT,
} from "@/types/about-page";

function mergeAboutContent(
  stored?: Partial<AboutPageContent> | null
): AboutPageContent {
  return {
    hero: { ...DEFAULT_ABOUT_PAGE_CONTENT.hero, ...(stored?.hero || {}) },
    identity_and_story: {
      ...DEFAULT_ABOUT_PAGE_CONTENT.identity_and_story,
      ...(stored?.identity_and_story || {}),
      story_paragraphs:
        Array.isArray(stored?.identity_and_story?.story_paragraphs) &&
        stored.identity_and_story.story_paragraphs.length > 0
          ? stored.identity_and_story.story_paragraphs
          : DEFAULT_ABOUT_PAGE_CONTENT.identity_and_story.story_paragraphs,
    },
    mission_vision: {
      ...DEFAULT_ABOUT_PAGE_CONTENT.mission_vision,
      ...(stored?.mission_vision || {}),
    },
    objectives: {
      ...DEFAULT_ABOUT_PAGE_CONTENT.objectives,
      ...(stored?.objectives || {}),
      items:
        Array.isArray(stored?.objectives?.items) &&
        stored.objectives.items.length > 0
          ? stored.objectives.items
          : DEFAULT_ABOUT_PAGE_CONTENT.objectives.items,
    },
    founder: {
      ...DEFAULT_ABOUT_PAGE_CONTENT.founder,
      ...(stored?.founder || {}),
      bio_paragraphs:
        Array.isArray(stored?.founder?.bio_paragraphs) &&
        stored.founder.bio_paragraphs.length > 0
          ? stored.founder.bio_paragraphs
          : DEFAULT_ABOUT_PAGE_CONTENT.founder.bio_paragraphs,
      highlights:
        Array.isArray(stored?.founder?.highlights) &&
        stored.founder.highlights.length > 0
          ? stored.founder.highlights
          : DEFAULT_ABOUT_PAGE_CONTENT.founder.highlights,
    },
    milestones: {
      ...DEFAULT_ABOUT_PAGE_CONTENT.milestones,
      ...(stored?.milestones || {}),
      items:
        Array.isArray(stored?.milestones?.items) &&
        stored.milestones.items.length > 0
          ? stored.milestones.items
          : DEFAULT_ABOUT_PAGE_CONTENT.milestones.items,
    },
  };
}

export default function AdminAboutPage() {
  const router = useRouter();
  const supabase = createClient();

  const [checkingAuth, setCheckingAuth] = useState(true);
  const [saving, setSaving] = useState(false);
  const [content, setContent] = useState<AboutPageContent>(
    DEFAULT_ABOUT_PAGE_CONTENT
  );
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
        .select("home_sections")
        .eq("id", "about_page")
        .maybeSingle();

      if (!active) return;

      if (data?.home_sections && typeof data.home_sections === "object") {
        setContent(
          mergeAboutContent(data.home_sections as Partial<AboutPageContent>)
        );
      }

      setCheckingAuth(false);
    }

    init();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router]);

  const handleSave = async () => {
    setSaving(true);
    setStatus(null);

    const { error } = await supabase.from("site_content").upsert(
      {
        id: "about_page",
        home_sections: content,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "id" }
    );

    if (error) {
      setStatus({ type: "error", message: error.message });
    } else {
      setStatus({ type: "success", message: "About page content saved." });
      router.refresh();
    }

    setSaving(false);
  };

  const addObjective = () => {
    setContent((prev) => ({
      ...prev,
      objectives: {
        ...prev.objectives,
        items: [
          ...prev.objectives.items,
          {
            id: `obj-${Date.now()}`,
            title: "",
            description: "",
          },
        ],
      },
    }));
  };

  const removeObjective = (index: number) => {
    setContent((prev) => ({
      ...prev,
      objectives: {
        ...prev.objectives,
        items: prev.objectives.items.filter((_, i) => i !== index),
      },
    }));
  };

  const addMilestone = () => {
    setContent((prev) => ({
      ...prev,
      milestones: {
        ...prev.milestones,
        items: [
          ...prev.milestones.items,
          {
            id: `ms-${Date.now()}`,
            period: "",
            title: "",
            description: "",
          },
        ],
      },
    }));
  };

  const removeMilestone = (index: number) => {
    setContent((prev) => ({
      ...prev,
      milestones: {
        ...prev.milestones,
        items: prev.milestones.items.filter((_, i) => i !== index),
      },
    }));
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
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900/75 dark:shadow-none">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              About CMS
            </p>
            <h1 className="mt-1 text-2xl font-extrabold text-slate-900 sm:text-3xl dark:text-white">
              Manage About Page
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Edit brand story, mission, vision, objectives, founder profile, and milestones.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/about"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-indigo-500 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              View /about <ArrowUpRight className="h-4 w-4" />
            </Link>
            <Link
              href="/admin/dashboard"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-indigo-500 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <ArrowLeft className="h-4 w-4" /> Dashboard
            </Link>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              Save Changes
            </button>
          </div>
        </div>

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

        <div className="mt-6 space-y-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8 dark:border-slate-800 dark:bg-slate-900/75 dark:shadow-none">
          {/* 1. Hero & Brand Identity */}
          <section className="space-y-4">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              1. Hero &amp; Brand Identity
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Hero Heading">
                <input
                  type="text"
                  value={content.hero.heading}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      hero: { ...content.hero, heading: e.target.value },
                    })
                  }
                  className={INPUT_CLS}
                />
              </Field>
              <Field label="Hero Image URL">
                <input
                  type="text"
                  value={content.hero.image_url}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      hero: { ...content.hero, image_url: e.target.value },
                    })
                  }
                  placeholder="/about-hero.png or https://..."
                  className={INPUT_CLS}
                />
              </Field>
              <Field label="Brand Name">
                <input
                  type="text"
                  value={content.identity_and_story.brand_name}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      identity_and_story: {
                        ...content.identity_and_story,
                        brand_name: e.target.value,
                      },
                    })
                  }
                  className={INPUT_CLS}
                />
              </Field>
              <Field label="Origin / Location Line">
                <input
                  type="text"
                  value={content.identity_and_story.brand_origin}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      identity_and_story: {
                        ...content.identity_and_story,
                        brand_origin: e.target.value,
                      },
                    })
                  }
                  className={INPUT_CLS}
                />
              </Field>
            </div>

            <Field label="Story Paragraphs (one paragraph per line)">
              <textarea
                rows={4}
                value={content.identity_and_story.story_paragraphs.join("\n")}
                onChange={(e) =>
                  setContent({
                    ...content,
                    identity_and_story: {
                      ...content.identity_and_story,
                      story_paragraphs: e.target.value
                        .split("\n")
                        .map((p) => p.trim())
                        .filter(Boolean),
                    },
                  })
                }
                className={INPUT_CLS}
              />
            </Field>
          </section>

          {/* 2. Mission & Vision */}
          <section className="space-y-4 border-t border-slate-200 pt-6 dark:border-slate-800">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              2. Mission &amp; Vision
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Mission Statement">
                <textarea
                  rows={3}
                  value={content.mission_vision.mission_text}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      mission_vision: {
                        ...content.mission_vision,
                        mission_text: e.target.value,
                      },
                    })
                  }
                  className={INPUT_CLS}
                />
              </Field>
              <Field label="Vision Statement">
                <textarea
                  rows={3}
                  value={content.mission_vision.vision_text}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      mission_vision: {
                        ...content.mission_vision,
                        vision_text: e.target.value,
                      },
                    })
                  }
                  className={INPUT_CLS}
                />
              </Field>
            </div>
          </section>

          {/* 3. Core Objectives */}
          <section className="space-y-4 border-t border-slate-200 pt-6 dark:border-slate-800">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  3. Core Objectives
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Add, edit, or remove objective cards shown on /about.
                </p>
              </div>
              <button
                type="button"
                onClick={addObjective}
                className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100 dark:border-indigo-500/30 dark:bg-indigo-950/60 dark:text-indigo-300"
              >
                <Plus className="h-3.5 w-3.5" /> Add Objective
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Section Heading">
                <input
                  type="text"
                  value={content.objectives.heading}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      objectives: {
                        ...content.objectives,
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
                  value={content.objectives.subheading}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      objectives: {
                        ...content.objectives,
                        subheading: e.target.value,
                      },
                    })
                  }
                  className={INPUT_CLS}
                />
              </Field>
            </div>

            <div className="space-y-3">
              {content.objectives.items.map((obj, idx) => (
                <div
                  key={obj.id}
                  className="rounded-2xl border border-slate-200 p-4 dark:border-slate-800"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                      Objective 0{idx + 1}
                    </span>
                    {content.objectives.items.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeObjective(idx)}
                        className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Remove
                      </button>
                    )}
                  </div>

                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <Field label="Title">
                      <input
                        type="text"
                        value={obj.title}
                        onChange={(e) => {
                          const next = [...content.objectives.items];
                          next[idx] = { ...obj, title: e.target.value };
                          setContent({
                            ...content,
                            objectives: { ...content.objectives, items: next },
                          });
                        }}
                        className={INPUT_CLS}
                      />
                    </Field>
                    <Field label="Description">
                      <input
                        type="text"
                        value={obj.description}
                        onChange={(e) => {
                          const next = [...content.objectives.items];
                          next[idx] = { ...obj, description: e.target.value };
                          setContent({
                            ...content,
                            objectives: { ...content.objectives, items: next },
                          });
                        }}
                        className={INPUT_CLS}
                      />
                    </Field>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 4. About the Founder */}
          <section className="space-y-4 border-t border-slate-200 pt-6 dark:border-slate-800">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              4. About the Founder
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Founder Name">
                <input
                  type="text"
                  value={content.founder.name}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      founder: { ...content.founder, name: e.target.value },
                    })
                  }
                  className={INPUT_CLS}
                />
              </Field>
              <Field label="Role Badge">
                <input
                  type="text"
                  value={content.founder.role_badge}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      founder: {
                        ...content.founder,
                        role_badge: e.target.value,
                      },
                    })
                  }
                  className={INPUT_CLS}
                />
              </Field>
            </div>
            <Field label="Founder Bio Paragraphs (one per line)">
              <textarea
                rows={3}
                value={content.founder.bio_paragraphs.join("\n")}
                onChange={(e) =>
                  setContent({
                    ...content,
                    founder: {
                      ...content.founder,
                      bio_paragraphs: e.target.value
                        .split("\n")
                        .map((p) => p.trim())
                        .filter(Boolean),
                    },
                  })
                }
                className={INPUT_CLS}
              />
            </Field>
            <Field label="Highlights (comma-separated)">
              <input
                type="text"
                value={content.founder.highlights.join(", ")}
                onChange={(e) =>
                  setContent({
                    ...content,
                    founder: {
                      ...content.founder,
                      highlights: e.target.value
                        .split(",")
                        .map((h) => h.trim())
                        .filter(Boolean),
                    },
                  })
                }
                className={INPUT_CLS}
              />
            </Field>
          </section>

          {/* 5. Milestones */}
          <section className="space-y-4 border-t border-slate-200 pt-6 dark:border-slate-800">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  5. Key Milestones
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Manage milestone timeline cards shown on /about.
                </p>
              </div>
              <button
                type="button"
                onClick={addMilestone}
                className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100 dark:border-indigo-500/30 dark:bg-indigo-950/60 dark:text-indigo-300"
              >
                <Plus className="h-3.5 w-3.5" /> Add Milestone
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Section Heading">
                <input
                  type="text"
                  value={content.milestones.heading}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      milestones: {
                        ...content.milestones,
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
                  value={content.milestones.subheading}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      milestones: {
                        ...content.milestones,
                        subheading: e.target.value,
                      },
                    })
                  }
                  className={INPUT_CLS}
                />
              </Field>
            </div>

            <div className="space-y-3">
              {content.milestones.items.map((ms, idx) => (
                <div
                  key={ms.id}
                  className="rounded-2xl border border-slate-200 p-4 dark:border-slate-800"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                      Milestone 0{idx + 1}
                    </span>
                    {content.milestones.items.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeMilestone(idx)}
                        className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Remove
                      </button>
                    )}
                  </div>

                  <div className="mt-3 grid gap-3 sm:grid-cols-3">
                    <Field label="Period / Tag">
                      <input
                        type="text"
                        value={ms.period}
                        onChange={(e) => {
                          const next = [...content.milestones.items];
                          next[idx] = { ...ms, period: e.target.value };
                          setContent({
                            ...content,
                            milestones: { ...content.milestones, items: next },
                          });
                        }}
                        placeholder="e.g. 2026 / Launch"
                        className={INPUT_CLS}
                      />
                    </Field>
                    <Field label="Title">
                      <input
                        type="text"
                        value={ms.title}
                        onChange={(e) => {
                          const next = [...content.milestones.items];
                          next[idx] = { ...ms, title: e.target.value };
                          setContent({
                            ...content,
                            milestones: { ...content.milestones, items: next },
                          });
                        }}
                        className={INPUT_CLS}
                      />
                    </Field>
                    <Field label="Description">
                      <input
                        type="text"
                        value={ms.description}
                        onChange={(e) => {
                          const next = [...content.milestones.items];
                          next[idx] = { ...ms, description: e.target.value };
                          setContent({
                            ...content,
                            milestones: { ...content.milestones, items: next },
                          });
                        }}
                        className={INPUT_CLS}
                      />
                    </Field>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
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