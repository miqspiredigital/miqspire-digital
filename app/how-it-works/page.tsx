"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  FolderKanban,
  HelpCircle,
  Layers,
} from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import {
  DEFAULT_HOW_IT_WORKS_CONTENT,
  HowItWorksPageContent,
} from "@/types/how-it-works";

function mergeHowItWorksContent(
  stored?: Partial<HowItWorksPageContent> | null
): HowItWorksPageContent {
  return {
    hero: {
      ...DEFAULT_HOW_IT_WORKS_CONTENT.hero,
      ...(stored?.hero || {}),
    },
    workflow: {
      ...DEFAULT_HOW_IT_WORKS_CONTENT.workflow,
      ...(stored?.workflow || {}),
      steps:
        Array.isArray(stored?.workflow?.steps) && stored.workflow.steps.length > 0
          ? stored.workflow.steps
          : DEFAULT_HOW_IT_WORKS_CONTENT.workflow.steps,
    },
    tracks: {
      ...DEFAULT_HOW_IT_WORKS_CONTENT.tracks,
      ...(stored?.tracks || {}),
      items:
        Array.isArray(stored?.tracks?.items) && stored.tracks.items.length > 0
          ? stored.tracks.items
          : DEFAULT_HOW_IT_WORKS_CONTENT.tracks.items,
    },
    faq: {
      ...DEFAULT_HOW_IT_WORKS_CONTENT.faq,
      ...(stored?.faq || {}),
      items:
        Array.isArray(stored?.faq?.items) && stored.faq.items.length > 0
          ? stored.faq.items
          : DEFAULT_HOW_IT_WORKS_CONTENT.faq.items,
    },
  };
}

export default function HowItWorksPage() {
  const supabase = createClient();
  const [content, setContent] = useState<HowItWorksPageContent>(
    DEFAULT_HOW_IT_WORKS_CONTENT
  );
  const [activeStepId, setActiveStepId] = useState<string>(
    DEFAULT_HOW_IT_WORKS_CONTENT.workflow.steps[0].id
  );

  useEffect(() => {
    let active = true;

    async function loadContent() {
      const { data } = await supabase
        .from("site_content")
        .select("home_sections")
        .eq("id", "how_it_works_page")
        .maybeSingle();

      if (!active) return;

      if (data?.home_sections && typeof data.home_sections === "object") {
        const merged = mergeHowItWorksContent(
          data.home_sections as Partial<HowItWorksPageContent>
        );
        setContent(merged);
        setActiveStepId(merged.workflow.steps[0].id);
      }
    }

    loadContent();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const activeStep =
    content.workflow.steps.find((s) => s.id === activeStepId) ||
    content.workflow.steps[0];

  return (
    <div className="min-h-screen bg-slate-50 pb-28 text-slate-900 dark:bg-slate-950 dark:text-white">
      {/* 1. Hero */}
      <section
        id="process-hero"
        className="scroll-mt-24 border-b border-slate-200/80 bg-white pt-12 pb-16 sm:pt-16 sm:pb-20 dark:border-slate-800/80 dark:bg-slate-900/50"
      >
        <div className="mx-auto max-w-6xl pl-16 pr-4 sm:pl-20 sm:pr-6 lg:pl-24 lg:pr-8">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">

              <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl dark:text-white">
                {content.hero.heading}
              </h1>

              <p className="mt-4 text-lg font-medium text-slate-700 dark:text-slate-200">
                {content.hero.subheading}
              </p>

              <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-400">
                {content.hero.description}
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link
                  href={content.hero.primary_cta_href}
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700"
                >
                  {content.hero.primary_cta_label}
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href={content.hero.secondary_cta_href}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 transition hover:border-indigo-500 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-indigo-400"
                >
                  {content.hero.secondary_cta_label}
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-3xl border border-slate-200/90 bg-slate-100 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                {content.hero.image_url ? (
                  <div className="aspect-4/3 w-full overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={content.hero.image_url}
                      alt={content.hero.image_alt || content.hero.heading}
                      className="h-full w-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="flex aspect-4/3 flex-col justify-between bg-linear-to-br from-indigo-50 via-white to-slate-100 p-6 dark:from-indigo-950/50 dark:via-slate-900 dark:to-slate-950">
                    <div className="flex items-center justify-between">
                      <span className="rounded-lg bg-indigo-600/10 px-2.5 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
                        {content.workflow.steps.length} CLEAR STAGES
                      </span>
                      <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        MIQSPIRE PROCESS
                      </span>
                    </div>
                    <div className="space-y-2">
                      {content.workflow.steps.map((st) => (
                        <div
                          key={st.id}
                          className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-white/90 px-3.5 py-2 text-xs font-semibold text-slate-800 dark:border-slate-800 dark:bg-slate-900/90 dark:text-slate-200"
                        >
                          <span>
                            {st.step_number}. {st.title}
                          </span>
                          <span className="text-indigo-600 dark:text-indigo-400">
                            {st.duration}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Step-by-Step Workflow */}
      <section id="workflow-steps" className="scroll-mt-24 py-14 sm:py-16">
        <div className="mx-auto max-w-6xl pl-16 pr-4 sm:pl-20 sm:pr-6 lg:pl-24 lg:pr-8">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              {content.workflow.heading}
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 sm:text-base dark:text-slate-400">
              {content.workflow.subheading}
            </p>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {content.workflow.steps.map((step) => {
              const selected = activeStep?.id === step.id;
              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => setActiveStepId(step.id)}
                  className={`flex flex-col justify-between rounded-3xl border p-5 text-left transition ${
                    selected
                      ? "border-indigo-500 bg-white ring-2 ring-indigo-500/20 dark:border-indigo-400 dark:bg-slate-900 dark:ring-indigo-400/20"
                      : "border-slate-200 bg-white hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-900/75 dark:hover:border-slate-700"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-50 text-sm font-sans font-extrabold text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300">
                        {step.step_number}
                      </span>
                      <span className="inline-flex items-center gap-1 text-base font-medium text-slate-500 dark:text-slate-400">
                        <Clock className="h-3.5 w-3.5" />
                        {step.duration}
                      </span>
                    </div>
                    <h3 className="mt-4 text-base font-bold text-slate-900 dark:text-white">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-slate-600 sm:text-sm dark:text-slate-400">
                      {step.summary}
                    </p>
                  </div>

                  <span className="mt-4 inline-flex items-center gap-1 text-xl text-indigo-600 dark:text-indigo-400">
                    Inspect checklist <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </button>
              );
            })}
          </div>

          {activeStep && (
            <div className="mt-6 rounded-3xl border border-indigo-200/80 bg-white p-6 shadow-xs sm:p-8 dark:border-indigo-500/20 dark:bg-slate-900">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                    Stage {activeStep.step_number} • {activeStep.duration}
                  </p>
                  <h3 className="mt-1 text-xl font-extrabold text-slate-900 sm:text-2xl dark:text-white">
                    {activeStep.title}
                  </h3>
                </div>
                <Link
                  href="/portfolio"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-800 transition hover:border-indigo-500 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                >
                  <FolderKanban className="h-3.5 w-3.5" />
                  See Past Builds
                </Link>
              </div>

              <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {activeStep.summary}
              </p>

              {activeStep.details.length > 0 && (
                <div className="mt-5 grid gap-2.5 sm:grid-cols-3">
                  {activeStep.details.map((detail) => (
                    <div
                      key={detail}
                      className="flex items-start gap-2 rounded-2xl border border-slate-200/80 bg-slate-50/80 p-3.5 text-xs font-medium text-slate-800 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-200"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                      <span>{detail}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* 3. Engagement Tracks */}
      <section
        id="engagement-tracks"
        className="scroll-mt-24 border-y border-slate-200/80 bg-white py-14 sm:py-16 dark:border-slate-800/80 dark:bg-slate-900/50"
      >
        <div className="mx-auto max-w-6xl pl-16 pr-4 sm:pl-20 sm:pr-6 lg:pl-24 lg:pr-8">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              {content.tracks.heading}
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 sm:text-base dark:text-slate-400">
              {content.tracks.subheading}
            </p>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {content.tracks.items.map((track) => (
              <div
                key={track.id}
                className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-slate-50/70 p-6 sm:p-7 dark:border-slate-800 dark:bg-slate-900/85"
              >
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300">
                    <Layers className="h-3.5 w-3.5" />
                    {track.badge}
                  </span>
                  <h3 className="mt-3 text-xl font-bold text-slate-900 dark:text-white">
                    {track.title}
                  </h3>
                  <p className="mt-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                    {track.subtitle}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {track.description}
                  </p>

                  <ul className="mt-4 space-y-2">
                    {track.points.map((pt) => (
                      <li
                        key={pt}
                        className="flex items-start gap-2 text-xs font-medium text-slate-700 dark:text-slate-300"
                      >
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 pt-2">
                  <Link
                    href={track.cta_href}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-indigo-700"
                  >
                    {track.cta_label}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Process FAQ */}
      <section id="process-faq" className="scroll-mt-24 py-14 sm:py-16">
        <div className="mx-auto max-w-6xl pl-16 pr-4 sm:pl-20 sm:pr-6 lg:pl-24 lg:pr-8">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              {content.faq.heading}
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 sm:text-base dark:text-slate-400">
              {content.faq.subheading}
            </p>
          </div>

          <div className="mt-8 space-y-4">
            {content.faq.items.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900/75"
              >
                <div className="flex items-start gap-3">
                  <HelpCircle className="mt-0.5 h-5 w-5 shrink-0 text-indigo-600 dark:text-indigo-400" />
                  <div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      {item.question}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                      {item.answer}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}