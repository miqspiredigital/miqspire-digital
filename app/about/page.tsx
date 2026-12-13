"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  BookOpen,
  Compass,
  Eye,
  Flag,
  MapPin,
  Target,
  UserCheck,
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
    hero: {
      ...DEFAULT_ABOUT_PAGE_CONTENT.hero,
      ...(stored?.hero || {}),
    },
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

export default function AboutPage() {
  const supabase = createClient();
  const [content, setContent] = useState<AboutPageContent>(
    DEFAULT_ABOUT_PAGE_CONTENT
  );

  useEffect(() => {
    let active = true;

    async function loadContent() {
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
    }

    loadContent();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 pb-28 text-slate-900 dark:bg-slate-950 dark:text-white">
      {/* 1. Hero */}
      <section
        id="about-hero"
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
                    <div className="flex items-center justify-between gap-2">
                    <span className="rounded-lg bg-indigo-600/10 px-2.5 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
                        {content.identity_and_story.brand_name}
                    </span>
                    <Compass className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                    </div>

                    {/* Visual centerpiece in the middle */}
                    <div className="my-4 flex flex-1 items-center justify-center rounded-2xl border border-indigo-200/70 bg-white/80 p-4 dark:border-slate-800 dark:bg-slate-950/60">
                    <div className="grid w-full grid-cols-3 gap-2 text-center text-xs font-semibold">
                        <div className="rounded-xl bg-indigo-50 p-3 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300">
                        Web &amp; Apps
                        </div>
                        <div className="rounded-xl bg-slate-100 p-3 text-slate-800 dark:bg-slate-900 dark:text-slate-200">
                        UI/UX &amp; Brand
                        </div>
                        <div className="rounded-xl bg-indigo-50 p-3 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300">
                        Media &amp; CMS
                        </div>
                    </div>
                    </div>

                    <div>
                    <p className="text-base font-bold text-slate-900 dark:text-white">
                        Digital Services Agency
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                        {content.identity_and_story.brand_origin}
                    </p>
                    </div>
                </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Identity & Story */}
      <section id="our-story" className="scroll-mt-24 py-14 sm:py-16">
        <div className="mx-auto max-w-6xl pl-16 pr-4 sm:pl-20 sm:pr-6 lg:pl-24 lg:pr-8">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8 lg:p-10 dark:border-slate-800 dark:bg-slate-900/75 dark:shadow-none">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
                {content.identity_and_story.heading}
              </h2>
              <span className="rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700 dark:border-indigo-500/30 dark:bg-indigo-950/60 dark:text-indigo-300">
                {content.identity_and_story.brand_name}
              </span>
            </div>

            <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
              <MapPin className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
              {content.identity_and_story.brand_origin}
            </p>

            <div className="mt-5 space-y-4">
              {content.identity_and_story.story_paragraphs.map((para, idx) => (
                <p
                  key={idx}
                  className="text-sm leading-relaxed text-slate-700 sm:text-base dark:text-slate-300"
                >
                  {para}
                </p>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3. Mission & Vision */}
      <section
        id="mission-vision"
        className="scroll-mt-24 border-y border-slate-200/80 bg-white py-14 sm:py-16 dark:border-slate-800/80 dark:bg-slate-900/50"
      >
        <div className="mx-auto max-w-6xl pl-16 pr-4 sm:pl-20 sm:pr-6 lg:pl-24 lg:pr-8">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              {content.mission_vision.heading}
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 sm:text-base dark:text-slate-400">
              {content.mission_vision.subheading}
            </p>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-2">
            <div className="rounded-3xl border border-slate-200 bg-slate-50/75 p-6 sm:p-8 dark:border-slate-800 dark:bg-slate-900/85">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/70 dark:text-indigo-400">
                <Target className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-xl font-bold text-slate-900 dark:text-white">
                {content.mission_vision.mission_title}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
                {content.mission_vision.mission_text}
              </p>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-slate-50/75 p-6 sm:p-8 dark:border-slate-800 dark:bg-slate-900/85">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/70 dark:text-indigo-400">
                <Eye className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-xl font-bold text-slate-900 dark:text-white">
                {content.mission_vision.vision_title}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
                {content.mission_vision.vision_text}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Core Objectives */}
      <section id="objectives" className="scroll-mt-24 py-14 sm:py-16">
        <div className="mx-auto max-w-6xl pl-16 pr-4 sm:pl-20 sm:pr-6 lg:pl-24 lg:pr-8">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              {content.objectives.heading}
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 sm:text-base dark:text-slate-400">
              {content.objectives.subheading}
            </p>
          </div>

          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            {content.objectives.items.map((obj, index) => (
              <div
                key={obj.id}
                className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900/75"
              >
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-50 text-xs font-extrabold text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300">
                    0{index + 1}
                  </span>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    {obj.title}
                  </h3>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {obj.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. About the Founder */}
      <section
        id="founder"
        className="scroll-mt-24 border-y border-slate-200/80 bg-white py-14 sm:py-16 dark:border-slate-800/80 dark:bg-slate-900/50"
      >
        <div className="mx-auto max-w-6xl pl-16 pr-4 sm:pl-20 sm:pr-6 lg:pl-24 lg:pr-8">
          <div className="grid gap-8 rounded-3xl border border-slate-200 bg-slate-50/75 p-6 sm:p-8 lg:grid-cols-12 lg:p-10 dark:border-slate-800 dark:bg-slate-900/85">
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300">
                <UserCheck className="h-3.5 w-3.5" />
                {content.founder.role_badge}
              </span>

              <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
                {content.founder.heading}: {content.founder.name}
              </h2>

              <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
                <MapPin className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
                {content.founder.location_note}
              </p>

              <div className="mt-4 space-y-3.5">
                {content.founder.bio_paragraphs.map((p, idx) => (
                  <p
                    key={idx}
                    className="text-sm leading-relaxed text-slate-700 sm:text-base dark:text-slate-300"
                  >
                    {p}
                  </p>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-950/70">
                <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                  <BookOpen className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                  <span>Focus Areas & Strengths</span>
                </div>
                <ul className="mt-4 space-y-2.5">
                  {content.founder.highlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-xs font-medium leading-relaxed text-slate-700 sm:text-sm dark:text-slate-300"
                    >
                      <Award className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Milestones */}
      <section id="milestones" className="scroll-mt-24 py-14 sm:py-16">
        <div className="mx-auto max-w-6xl pl-16 pr-4 sm:pl-20 sm:pr-6 lg:pl-24 lg:pr-8">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              {content.milestones.heading}
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 sm:text-base dark:text-slate-400">
              {content.milestones.subheading}
            </p>
          </div>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {content.milestones.items.map((ms) => (
              <div
                key={ms.id}
                className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900/75"
              >
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-bold text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300">
                  <Flag className="h-3.5 w-3.5" />
                  {ms.period}
                </span>
                <h3 className="mt-3.5 text-base font-bold text-slate-900 dark:text-white">
                  {ms.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-600 sm:text-sm dark:text-slate-400">
                  {ms.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}