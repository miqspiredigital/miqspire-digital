"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowDownRight,
  ArrowRight,
  Award,
  Check,
  CheckCircle2,
  Code2,
  Globe,
  GraduationCap,
  Languages,
  MessageSquarePlus,
  Palette,
  Quote,
  Smartphone,
  Star,
  TrendingUp,
  BadgeX,
} from "lucide-react";
import { AgencyService, ServiceTier } from "@/types/agency";
import {
  DEFAULT_SERVICES_PAGE_CONTENT,
  getSortedServiceTiers,
  ServicesPageContent,
  ServicesPageReview,
} from "@/types/services-page";

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Globe,
  Palette,
  Smartphone,
  TrendingUp,
  Languages,
  Code2,
};

interface ServicesViewProps {
  services: AgencyService[];
  pageContent?: Partial<ServicesPageContent> | null;
  reviews?: ServicesPageReview[];
}

export default function ServicesView({
  services,
  pageContent,
  reviews = [],
}: ServicesViewProps) {
  const detailsRef = useRef<HTMLElement | null>(null);

  const content: ServicesPageContent = {
    hero: {
      ...DEFAULT_SERVICES_PAGE_CONTENT.hero,
      ...(pageContent?.hero || {}),
    },
    catalog: {
      ...DEFAULT_SERVICES_PAGE_CONTENT.catalog,
      ...(pageContent?.catalog || {}),
    },
    default_detail: {
      ...DEFAULT_SERVICES_PAGE_CONTENT.default_detail,
      ...(pageContent?.default_detail || {}),
      highlights: Array.isArray(pageContent?.default_detail?.highlights)
        ? pageContent.default_detail.highlights
        : DEFAULT_SERVICES_PAGE_CONTENT.default_detail.highlights,
    },
    selected_detail: {
      ...DEFAULT_SERVICES_PAGE_CONTENT.selected_detail,
      ...(pageContent?.selected_detail || {}),
    },
    quality: {
      ...DEFAULT_SERVICES_PAGE_CONTENT.quality,
      ...(pageContent?.quality || {}),
      badges: Array.isArray(pageContent?.quality?.badges)
        ? pageContent.quality.badges
        : DEFAULT_SERVICES_PAGE_CONTENT.quality.badges,
      fallback_reviews: Array.isArray(pageContent?.quality?.fallback_reviews)
        ? pageContent.quality.fallback_reviews
        : DEFAULT_SERVICES_PAGE_CONTENT.quality.fallback_reviews,
    },
  };

  const [selectedServiceId, setSelectedServiceId] = useState<string | null>(
    null
  );
  const selectedService =
    services.find((item) => item.id === selectedServiceId) || null;

  const sortedTiers = getSortedServiceTiers(selectedService || undefined);
  const minPrice = sortedTiers[0]?.price ?? 5000;
  const maxPrice =
    sortedTiers[sortedTiers.length - 1]?.price ?? Math.max(minPrice + 10000, 100000);

  const [budget, setBudget] = useState<number>(minPrice);

  const handleSelectServiceCard = (service: AgencyService) => {
    setSelectedServiceId(service.id);
    const tiers = getSortedServiceTiers(service);
    const initialBudget = tiers[0]?.price ?? 5000;
    setBudget(initialBudget);

    requestAnimationFrame(() => {
      detailsRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    });
  };

  const handleSelectTierCard = (tier: ServiceTier) => {
    setBudget(tier.price);
  };

  const matchedTier =
    [...sortedTiers].reverse().find((t) => budget >= t.price) || sortedTiers[0];
  const surplus = Math.max(0, budget - (matchedTier?.price || 0));

  const displayedReviews = (
    reviews.length > 0 ? reviews : content.quality.fallback_reviews
  ).slice(0, Math.max(1, Math.min(4, content.quality.reviews_count || 2)));

  return (
    <div className="min-h-screen bg-white text-slate-900 dark:bg-slate-950 dark:text-white">
      {/* 1. HERO SECTION */}
      <section
        id="services-hero"
        className="border-b border-slate-200/80 bg-gradient-to-b from-slate-50 to-white py-14 lg:py-20 dark:border-slate-800/80 dark:from-slate-900/50 dark:to-slate-950"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:pl-20 lg:pr-8">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:leading-tight dark:text-white">
                {content.hero.heading}
              </h1>
              <p className="mt-4 text-lg font-semibold leading-snug text-indigo-600 sm:text-xl dark:text-indigo-400">
                {content.hero.subheading}
              </p>
              <p className="mt-4 text-base leading-relaxed text-slate-600 dark:text-slate-300">
                {content.hero.description}
              </p>
            </div>

            <div className="lg:col-span-5">
              <div className="relative h-64 w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 p-2 shadow-lg sm:h-80 dark:border-slate-800 dark:bg-slate-900/60 dark:shadow-2xl">
                <div className="relative h-full w-full overflow-hidden rounded-xl">
                  <Image
                    src={content.hero.image_url}
                    alt={content.hero.image_alt}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 40vw"
                    className="object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. OUR SERVICES SECTION (CLICKABLE CARDS) */}
      <section id="our-services" className="py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:pl-20 lg:pr-8">
          <div className="max-w-3xl">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
              {content.catalog.heading}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-slate-600 dark:text-slate-400">
              {content.catalog.subheading}
            </p>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((service) => {
              const Icon = ICON_MAP[service.icon_name] || Code2;
              const isSelected = service.id === selectedServiceId;
              const subtitle =
                service.subtitle || service.category || "Digital Service";

              return (
                <button
                  key={service.id}
                  type="button"
                  onClick={() => handleSelectServiceCard(service)}
                  className={`group flex flex-col justify-between rounded-2xl border p-6 text-left transition-all duration-200 ${
                    isSelected
                      ? "border-indigo-600 bg-indigo-50/70 ring-2 ring-indigo-600/30 dark:border-indigo-500 dark:bg-indigo-950/35 dark:ring-indigo-500/30"
                      : "border-slate-200 bg-white shadow-xs hover:-translate-y-0.5 hover:border-indigo-500/70 hover:shadow-md dark:border-slate-800 dark:bg-slate-900/60 dark:shadow-none"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600/10 text-indigo-600 dark:bg-indigo-600/15 dark:text-indigo-400">
                        <Icon className="h-6 w-6" />
                      </div>
                      {isSelected && (
                        <span className="rounded-full bg-indigo-600 px-2.5 py-1 text-sm text-white">
                          Selected
                        </span>
                      )}
                    </div>

                    <h3 className="mt-5 text-xl font-bold text-slate-900 dark:text-white">
                      {service.title}
                    </h3>
                    <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                      {subtitle}
                    </p>
                    <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                      {service.short_description}
                    </p>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-slate-200 pt-4 text-xl text-indigo-600 dark:border-slate-800 dark:text-indigo-400">
                    <span>{content.catalog.select_prompt}</span>
                    <ArrowDownRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. SERVICES DETAILS SECTION (DEFAULT CUSTOM SERVICES OR SELECTED SERVICE + 5 TIERS + SLIDER) */}
      <section
        ref={detailsRef}
        id="service-details"
        className="scroll-mt-20 border-y border-slate-200/80 bg-slate-50/75 py-16 lg:py-24 dark:border-slate-800/80 dark:bg-slate-900/35"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:pl-20 lg:pr-8">
          {!selectedService ? (
            /* Default State: Custom Services Inquiry */
            <div className="rounded-3xl border border-indigo-200/80 bg-white p-8 shadow-xs sm:p-12 dark:border-indigo-500/30 dark:bg-slate-900/80 dark:shadow-none">
              <div className="max-w-3xl">
                <span className="inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3.5 py-1.5 text-xs font-semibold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
                  <GraduationCap className="h-4 w-4" />
                  {content.default_detail.badge}
                </span>

                <h2 className="mt-4 text-2xl font-extrabold text-slate-900 sm:text-4xl dark:text-white">
                  {content.default_detail.title}
                </h2>

                <p className="mt-4 text-base leading-relaxed text-slate-600 dark:text-slate-300">
                  {content.default_detail.description}
                </p>

                {content.default_detail.highlights.length > 0 && (
                  <ul className="mt-6 space-y-2.5 text-sm text-slate-700 dark:text-slate-300">
                    {content.default_detail.highlights.map((item) => (
                      <li key={item} className="flex items-center gap-2.5">
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                )}

                <div className="mt-8">
                  <Link
                    href={content.default_detail.cta_href || "/contact"}
                    className="font-aisha inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3.5 text-xl text-white shadow-md shadow-indigo-600/20 transition hover:scale-105 hover:bg-indigo-700 dark:hover:bg-indigo-500"
                  >
                    {content.default_detail.cta_label}
                    <ArrowRight className="h-4 w-4 -translate-y-0.5" />
                  </Link>
                </div>
              </div>
            </div>
          ) : (
            /* Selected Service State: Full Details + 5 Tier Cards + Budget Slider + Custom Budget Contact */
            <div className="space-y-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-10 dark:border-slate-800 dark:bg-slate-900/80 dark:shadow-none">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-6 dark:border-slate-800">
                <div className="max-w-3xl">
                  <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                    {selectedService.subtitle ||
                      selectedService.category ||
                      "Service Details"}
                  </span>
                  <h2 className="mt-1.5 text-2xl font-extrabold text-slate-900 sm:text-4xl dark:text-white">
                    {selectedService.title}
                  </h2>
                  <p className="mt-4 text-base leading-relaxed text-slate-600 dark:text-slate-300">
                    {selectedService.full_description ||
                      selectedService.short_description}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedServiceId(null)}
                  className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-indigo-500 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300 dark:hover:border-indigo-400"
                >
                <span className="inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-base text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
                  <BadgeX className="h-4 w-4 -translate-0.5" />
                  Clear
                </span>
                </button>
              </div>

              {/* Budget Slider & Matched Tier Summary */}
              {sortedTiers.length > 0 && (
                <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-6 dark:border-slate-800 dark:bg-slate-950/70">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        {content.selected_detail.budget_label}
                      </span>
                      <p className="text-2xl font-extrabold text-slate-900 sm:text-3xl dark:text-white">
                        ₹{budget.toLocaleString("en-IN")}
                      </p>
                    </div>

                    {matchedTier && (
                      <div className="rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-right dark:border-indigo-500/40 dark:bg-indigo-950/40">
                        <p className="text-xs text-indigo-900 dark:text-indigo-200">
                          {content.selected_detail.matched_tier_prefix}{" "}
                          <strong>
                            {content.selected_detail.tier_badge_prefix}{" "}
                            {matchedTier.tier_number} ({matchedTier.name})
                          </strong>
                        </p>
                        {surplus > 0 && (
                          <p className="mt-0.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                            +₹{surplus.toLocaleString("en-IN")}{" "}
                            {content.selected_detail.surplus_suffix}
                          </p>
                        )}
                      </div>
                    )}
                  </div>

                  <input
                    type="range"
                    min={minPrice}
                    max={maxPrice}
                    step={500}
                    value={Math.min(maxPrice, Math.max(minPrice, budget))}
                    onChange={(e) => setBudget(Number(e.target.value))}
                    aria-label="Service budget slider"
                    className="mt-5 h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-200 accent-indigo-600 dark:bg-slate-800 dark:accent-indigo-500"
                  />
                  <div className="mt-2 flex justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span>₹{minPrice.toLocaleString("en-IN")}</span>
                    <span>₹{maxPrice.toLocaleString("en-IN")}</span>
                  </div>

                  {/* 5 Tier Cards */}
                  <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                    {sortedTiers.map((tier) => {
                      const isMatched =
                        tier.tier_number === matchedTier?.tier_number;

                      return (
                        <button
                          key={tier.tier_number}
                          type="button"
                          onClick={() => handleSelectTierCard(tier)}
                          className={`flex flex-col justify-between rounded-2xl border p-4 text-left transition ${
                            isMatched
                              ? "border-indigo-600 bg-white ring-2 ring-indigo-600/30 dark:border-indigo-500 dark:bg-slate-900 dark:ring-indigo-500/30"
                              : "border-slate-200 bg-white/80 hover:border-indigo-400 dark:border-slate-800 dark:bg-slate-900/50 dark:hover:border-slate-700"
                          }`}
                        >
                          <div>
                            <span className="font-sans text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                              {content.selected_detail.tier_badge_prefix}{" "}
                              {tier.tier_number}
                            </span>
                            <h3 className="mt-1 text-base font-bold text-slate-900 dark:text-white">
                              {tier.name}
                            </h3>
                            <p className="mt-1 text-sm font-extrabold text-slate-800 dark:text-slate-200">
                              ₹{tier.price.toLocaleString("en-IN")}
                            </p>
                            {tier.delivery_days && (
                              <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                                Est. {tier.delivery_days} days
                              </p>
                            )}

                            <ul className="mt-3 space-y-1.5 border-t border-slate-200 pt-3 text-xs text-slate-600 dark:border-slate-800 dark:text-slate-400">
                              {tier.deliverables.map((item) => (
                                <li
                                  key={item}
                                  className="flex items-start gap-1.5"
                                >
                                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-600 dark:text-indigo-400" />
                                  <span>{item}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          <div className="mt-4 pt-2 text-base text-indigo-600 dark:text-indigo-400">
                            {isMatched
                              ? "Active Tier"
                              : content.selected_detail.select_tier_label}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Any Other Budget / Custom Inquiry CTA */}
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-indigo-200/80 bg-indigo-50/60 p-6 dark:border-indigo-500/30 dark:bg-indigo-950/30">
                <div className="max-w-2xl">
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    {content.selected_detail.custom_budget_heading}
                  </h3>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                    {content.selected_detail.custom_budget_description}
                  </p>
                </div>

                <Link
                  href={`${
                    content.selected_detail.custom_budget_cta_href || "/contact"
                  }?service=${encodeURIComponent(
                    selectedService.slug || selectedService.title
                  )}&budget=${budget}`}
                  className="font-aisha inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-lg text-white transition hover:scale-105 hover:bg-indigo-700 dark:hover:bg-indigo-500"
                >
                  {content.selected_detail.custom_budget_cta_label}
                  <ArrowRight className="h-4 w-4 -translate-y-0.5" />
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 4. SERVICES QUALITY SECTION (BADGES + REVIEWS + VIEW MORE & PUBLISH REVIEW) */}
      <section id="services-quality" className="py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:pl-20 lg:pr-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <h2 className="flex items-center gap-2.5 text-2xl font-bold text-slate-900 sm:text-4xl dark:text-white">
                <Award className="h-7 w-7 text-indigo-600 dark:text-indigo-400" />
                {content.quality.heading}
              </h2>
              <p className="mt-3 text-base leading-relaxed text-slate-600 dark:text-slate-400">
                {content.quality.subheading}
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                href={content.quality.view_more_href || "/portfolio#reviews"}
                className="font-aisha inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-5 py-3 text-lg text-slate-900 transition hover:border-indigo-500 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:hover:border-indigo-400"
              >
                {content.quality.view_more_label}
                <ArrowRight className="h-4 w-4 -translate-y-0.5" />
              </Link>

              <Link
                href={content.quality.publish_review_href || "/contact#review"}
                className="font-aisha inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-lg text-white transition hover:scale-105 hover:bg-indigo-700 dark:hover:bg-indigo-500"
              >
                <MessageSquarePlus className="h-4 w-4 -translate-y-0.5" />
                {content.quality.publish_review_label}
              </Link>
            </div>
          </div>

          {/* Trust & Promise Badges */}
          {content.quality.badges.length > 0 && (
            <div className="mt-8 flex flex-wrap gap-3">
              {content.quality.badges.map((badge) => (
                <span
                  key={badge}
                  className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-800 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
                >
                  <CheckCircle2 className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                  {badge}
                </span>
              ))}
            </div>
          )}

          {/* Client Reviews */}
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {displayedReviews.map((review) => (
              <div
                key={review.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900/60 dark:shadow-none"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1 text-amber-500">
                      {Array.from({ length: review.rating || 5 }).map(
                        (_, idx) => (
                          <Star
                            key={idx}
                            className="h-4 w-4 fill-amber-400 text-amber-400"
                          />
                        )
                      )}
                    </div>
                    <Quote className="h-5 w-5 text-slate-300 dark:text-slate-700" />
                  </div>

                  <p className="mt-4 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                    “{review.comment}”
                  </p>
                </div>

                <div className="mt-5 border-t border-slate-200 pt-3.5 dark:border-slate-800">
                  <p className="text-sm font-bold text-slate-900 dark:text-white">
                    {review.client_name}
                  </p>
                  {review.role_or_org && (
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {review.role_or_org}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}