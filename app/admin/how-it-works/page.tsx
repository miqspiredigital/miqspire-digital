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
  Save,
} from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import {
  DEFAULT_HOW_IT_WORKS_CONTENT,
  HowItWorksPageContent,
} from "@/types/how-it-works";

export default function AdminHowItWorksPage() {
  const router = useRouter();
  const supabase = createClient();

  const [checkingAuth, setCheckingAuth] = useState(true);
  const [saving, setSaving] = useState(false);
  const [content, setContent] = useState<HowItWorksPageContent>(
    DEFAULT_HOW_IT_WORKS_CONTENT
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
        .eq("id", "how_it_works_page")
        .maybeSingle();

      if (!active) return;

      if (data?.home_sections && typeof data.home_sections === "object") {
        const stored = data.home_sections as Partial<HowItWorksPageContent>;
        setContent({
          hero: {
            ...DEFAULT_HOW_IT_WORKS_CONTENT.hero,
            ...(stored.hero || {}),
          },
          workflow: {
            ...DEFAULT_HOW_IT_WORKS_CONTENT.workflow,
            ...(stored.workflow || {}),
            steps:
              Array.isArray(stored.workflow?.steps) &&
              stored.workflow.steps.length > 0
                ? stored.workflow.steps
                : DEFAULT_HOW_IT_WORKS_CONTENT.workflow.steps,
          },
          tracks: {
            ...DEFAULT_HOW_IT_WORKS_CONTENT.tracks,
            ...(stored.tracks || {}),
            items:
              Array.isArray(stored.tracks?.items) &&
              stored.tracks.items.length > 0
                ? stored.tracks.items
                : DEFAULT_HOW_IT_WORKS_CONTENT.tracks.items,
          },
          faq: {
            ...DEFAULT_HOW_IT_WORKS_CONTENT.faq,
            ...(stored.faq || {}),
            items:
              Array.isArray(stored.faq?.items) && stored.faq.items.length > 0
                ? stored.faq.items
                : DEFAULT_HOW_IT_WORKS_CONTENT.faq.items,
          },
        });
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
        id: "how_it_works_page",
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
        message: "How It Works page content saved.",
      });
      router.refresh();
    }

    setSaving(false);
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
              How It Works CMS
            </p>
            <h1 className="mt-1 text-2xl font-extrabold text-slate-900 sm:text-3xl dark:text-white">
              Manage How It Works Page
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Update hero copy & image, workflow stages, tracks, and process FAQs.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/how-it-works"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-indigo-500 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              View /how-it-works <ArrowUpRight className="h-4 w-4" />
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
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-base font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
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

        <div className="mt-6 space-y-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8 dark:border-slate-800 dark:bg-slate-900/75 dark:shadow-none">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            1. Hero Section
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Heading">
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
                placeholder="https://..."
                className={INPUT_CLS}
              />
            </Field>
            <Field label="Hero Image Alt">
              <input
                type="text"
                value={content.hero.image_alt}
                onChange={(e) =>
                  setContent({
                    ...content,
                    hero: { ...content.hero, image_alt: e.target.value },
                  })
                }
                className={INPUT_CLS}
              />
            </Field>
          </div>
          <Field label="Subheading">
            <input
              type="text"
              value={content.hero.subheading}
              onChange={(e) =>
                setContent({
                  ...content,
                  hero: { ...content.hero, subheading: e.target.value },
                })
              }
              className={INPUT_CLS}
            />
          </Field>
          <Field label="Description">
            <textarea
              rows={2}
              value={content.hero.description}
              onChange={(e) =>
                setContent({
                  ...content,
                  hero: { ...content.hero, description: e.target.value },
                })
              }
              className={INPUT_CLS}
            />
          </Field>

          <div className="border-t border-slate-200 pt-6 dark:border-slate-800">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              2. Workflow Steps
            </h2>
            <div className="mt-4 space-y-4">
              {content.workflow.steps.map((step, idx) => (
                <div
                  key={step.id}
                  className="rounded-2xl border border-slate-200 p-4 dark:border-slate-800"
                >
                  <div className="grid gap-3 sm:grid-cols-3">
                    <Field label="Step Number">
                      <input
                        type="text"
                        value={step.step_number}
                        onChange={(e) => {
                          const next = [...content.workflow.steps];
                          next[idx] = { ...step, step_number: e.target.value };
                          setContent({
                            ...content,
                            workflow: { ...content.workflow, steps: next },
                          });
                        }}
                        className={INPUT_CLS}
                      />
                    </Field>
                    <Field label="Title">
                      <input
                        type="text"
                        value={step.title}
                        onChange={(e) => {
                          const next = [...content.workflow.steps];
                          next[idx] = { ...step, title: e.target.value };
                          setContent({
                            ...content,
                            workflow: { ...content.workflow, steps: next },
                          });
                        }}
                        className={INPUT_CLS}
                      />
                    </Field>
                    <Field label="Duration">
                      <input
                        type="text"
                        value={step.duration}
                        onChange={(e) => {
                          const next = [...content.workflow.steps];
                          next[idx] = { ...step, duration: e.target.value };
                          setContent({
                            ...content,
                            workflow: { ...content.workflow, steps: next },
                          });
                        }}
                        className={INPUT_CLS}
                      />
                    </Field>
                  </div>
                  <div className="mt-3">
                    <Field label="Summary">
                      <textarea
                        rows={2}
                        value={step.summary}
                        onChange={(e) => {
                          const next = [...content.workflow.steps];
                          next[idx] = { ...step, summary: e.target.value };
                          setContent({
                            ...content,
                            workflow: { ...content.workflow, steps: next },
                          });
                        }}
                        className={INPUT_CLS}
                      />
                    </Field>
                  </div>
                  <div className="mt-3">
                    <Field label="Checklist Items (comma-separated)">
                      <input
                        type="text"
                        value={step.details.join(", ")}
                        onChange={(e) => {
                          const next = [...content.workflow.steps];
                          next[idx] = {
                            ...step,
                            details: e.target.value
                              .split(",")
                              .map((d) => d.trim())
                              .filter(Boolean),
                          };
                          setContent({
                            ...content,
                            workflow: { ...content.workflow, steps: next },
                          });
                        }}
                        className={INPUT_CLS}
                      />
                    </Field>
                  </div>
                </div>
              ))}
            </div>
          </div>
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