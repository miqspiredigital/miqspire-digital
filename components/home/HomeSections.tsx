"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  Check,
  CheckCircle2,
  Code2,
  Globe,
  HatGlasses,
  Languages,
  MessageCircleCheck,
  MessageCircleMore,
  Palette,
  ShieldCheck,
  Smartphone,
  TrendingUp,
  User,
  UserPen,
} from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import { AgencyProject, AgencyService, HeroContent } from "@/types/agency";
import SectionSlide from "@/components/ui/SectionSlide";

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Globe,
  Palette,
  Smartphone,
  TrendingUp,
  Languages,
  Code2,
};

const ACCESS_MODES = [
  {
    title: "Guest Enquiry",
    description:
      "Submit a quick project brief or custom budget estimate without creating an account. Receive a tailored admin response within 24 hours.",
    icon: HatGlasses,
  },
  {
    title: "Individual Client",
    description:
      "For founders, creators, and solo professionals. Track project milestones, chat directly with the admin, and manage invoices in one portal.",
    icon: User,
  },
  {
    title: "Institutional Client",
    description:
      "Designed for companies, schools, and organizations needing multi-service retainers, priority SLA support, and structured documentation.",
    icon: Building2,
  },
];

interface HomeSectionsProps {
  heroContent: HeroContent;
  services: AgencyService[];
  projects: AgencyProject[];
}

export default function HomeSections({
  heroContent,
  services,
  projects,
}: HomeSectionsProps) {
  const router = useRouter();
  const supabase = createClient();

  // Interactive 5-Tier Budget Slider State
  const [selectedServiceId, setSelectedServiceId] = useState<string>(
    services[0]?.id || ""
  );
  const activeService =
    services.find((s) => s.id === selectedServiceId) || services[0];

  const minPrice = activeService?.tiers[0]?.price || 5000;
  const maxPrice =
    activeService?.tiers[activeService.tiers.length - 1]?.price || 150000;
  const [budget, setBudget] = useState<number>(
    activeService?.tiers[1]?.price || minPrice
  );

  const handleSelectService = (service: AgencyService) => {
    setSelectedServiceId(service.id);
    setBudget(service.tiers[1]?.price || service.tiers[0]?.price || 15000);
  };

  // Floor Tier & Surplus Value Boost Calculations
  const sortedTiers = [...(activeService?.tiers || [])].sort(
    (a, b) => a.price - b.price
  );
  const floorTier =
    [...sortedTiers].reverse().find((t) => budget >= t.price) || sortedTiers[0];
  const surplus = Math.max(0, budget - (floorTier?.price || 0));

  // Featured Projects (Strictly 4 cards on Home page)
  const featuredFour = projects.filter((p) => p.is_featured).slice(0, 4);

  // Admin SLA Direct Chat Handler
  const handleChatHere = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      router.push("/dashboard/chat");
    } else {
      router.push("/auth?redirect=/dashboard/chat");
    }
  };

  return (
    <div className="relative overflow-x-clip">
      {/* 1. HERO SECTION */}
      <section id="hero">
        <SectionSlide effect="push-up">
          <div className="relative bg-transparent pb-16 pt-12 lg:pb-24 lg:pt-20">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:pl-20 lg:pr-8">
              <div className="grid items-center gap-12 lg:grid-cols-12">
                <div className="lg:col-span-7">
                  <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:leading-tight dark:text-white">
                    {heroContent.headline}
                  </h1>
                  <p className="mt-6 text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
                    {heroContent.subheadline}
                  </p>

                  <div className="mt-8 flex flex-wrap items-center gap-4">
                    <Link
                      href="/services"
                      className="font-aisha inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3.5 text-sm text-white shadow-lg shadow-indigo-600/20 transition-transform duration-300 hover:scale-105 hover:bg-indigo-700 dark:shadow-indigo-600/25 dark:hover:bg-indigo-500"
                    >
                      {heroContent.primary_cta} <ArrowRight className="h-4 w-4" />
                    </Link>
                    <Link
                      href="/auth"
                      className="font-aisha inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white px-6 py-3.5 text-sm text-slate-900 shadow-xs transition-transform duration-300 hover:scale-105 hover:border-indigo-500 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900/60 dark:text-white dark:hover:border-indigo-500 dark:hover:bg-slate-800"
                    >
                      {heroContent.secondary_cta}
                    </Link>
                  </div>
                </div>

                <div className="lg:col-span-5">
                  <div className="relative h-72 w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 p-2 shadow-xl sm:h-80 dark:border-slate-800 dark:bg-slate-900/40 dark:shadow-2xl">
                    <div className="relative h-full w-full overflow-hidden rounded-xl">
                      <Image
                        src={heroContent.hero_image_url}
                        alt="MIQSPIRE Digital Engineering Workflow"
                        fill
                        priority
                        sizes="(max-width: 1024px) 100vw, 40vw"
                        className="object-cover"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-14 flex flex-wrap gap-3 border-t border-slate-200 pt-8 dark:border-slate-800/80">
                {heroContent.badges.map((badge) => (
                  <span
                    key={badge}
                    className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-medium text-slate-700 dark:border-slate-800 dark:bg-slate-900/80 dark:text-slate-200"
                  >
                    <CheckCircle2 className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                    {badge}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </SectionSlide>
      </section>

      {/* 2. FEATURES & CAPABILITIES SECTION */}
      <section id="capabilities">
        <SectionSlide effect="cover-left">
          <div className="py-16 lg:py-24">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:pl-20 lg:pr-8">
              <div className="max-w-3xl">
                <h2 className="text-2xl font-bold text-slate-900 sm:text-4xl dark:text-white">
                  Features & Capabilities
                </h2>
                <p className="mt-4 text-base leading-relaxed text-slate-600 dark:text-slate-400">
                  Every service is engineered for clarity, measurable business outcomes, and flexible scaling. Choose a core capability below or combine multiple disciplines into a custom-fit bundle.
                </p>
              </div>

              <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {services.map((service) => {
                  const Icon = ICON_MAP[service.icon_name] || Code2;
                  return (
                    <div
                      key={service.id}
                      className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition hover:border-indigo-500/60 hover:shadow-md dark:border-slate-800 dark:bg-slate-900/60 dark:shadow-none"
                    >
                      <div>
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600/10 text-indigo-600 dark:bg-indigo-600/15 dark:text-indigo-400">
                          <Icon className="h-6 w-6" />
                        </div>
                        <h3 className="mt-5 text-lg font-bold text-slate-900 dark:text-white">
                          {service.title}
                        </h3>
                        <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                          {service.short_description}
                        </p>
                      </div>

                      <div className="mt-6 border-t border-slate-200 pt-4 dark:border-slate-800">
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          Starting Price Range
                        </p>
                        <p className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-white">
                          {service.starting_price_label}
                        </p>
                        <Link
                          href="/#budget-model"
                          onClick={() => handleSelectService(service)}
                          className="font-aisha mt-4 inline-flex items-center gap-1.5 text-xs text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300"
                        >
                          Select Service{" "}
                          <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 ease-out group-hover:translate-x-1" />
                        </Link>
                      </div>
                    </div>
                  );
                })}

                <div className="group flex flex-col justify-between rounded-2xl border border-indigo-200 bg-gradient-to-br from-indigo-50 to-white p-6 shadow-xs dark:border-indigo-500/50 dark:from-indigo-950/60 dark:to-slate-900 dark:shadow-none">
                  <div>
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600 text-white">
                      <UserPen className="h-6 w-6" />
                    </div>
                    <h3 className="mt-5 text-lg font-bold text-slate-900 dark:text-white">
                      Custom Scope or Multi-Service Bundle
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      Have a tight micro-budget below Tier 1 or need a combined brand, website, and launch system? Submit your ceiling for a custom-engineered fit.
                    </p>
                  </div>

                  <div className="mt-6 pt-4">
                    <Link
                      href="/contact"
                      className="font-aisha inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-base text-white transition-transform duration-300 ease-in-out group-hover:scale-105 hover:bg-indigo-700 dark:hover:bg-indigo-500"
                    >
                      Request Custom Scope (24h SLA)
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </SectionSlide>
      </section>

      {/* 3. 5-TIER BUDGET MODEL SECTION */}
      <section id="budget-model">
        <SectionSlide effect="scale-up">
          <div className="border-y border-slate-200/80 bg-slate-50/70 py-16 lg:py-24 dark:border-slate-800/80 dark:bg-slate-900/30">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:pl-20 lg:pr-8">
              <div className="max-w-3xl">
                <h2 className="text-2xl font-bold text-slate-900 sm:text-4xl dark:text-white">
                  How Our 5-Tier Budget Model Works
                </h2>
                <p className="mt-3 text-base text-slate-600 dark:text-slate-400">
                  Select a service below and adjust the budget slider to instantly preview your matched tier and automatic surplus boost.
                </p>
              </div>

              <div className="mt-8 flex flex-wrap gap-3">
                {services.map((srv) => (
                  <button
                    key={srv.id}
                    onClick={() => handleSelectService(srv)}
                    className={`font-aisha rounded-xl border px-4 py-2.5 text-base transition ${
                      srv.id === activeService?.id
                        ? "border-indigo-600 bg-indigo-600 text-white shadow-xs"
                        : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-slate-700"
                    }`}
                  >
                    {srv.title}
                  </button>
                ))}
              </div>

              {activeService && (
                <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-950 dark:shadow-none">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <span className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Your Estimated Budget
                      </span>
                      <p className="text-2xl font-extrabold text-slate-900 dark:text-white">
                        ₹{budget.toLocaleString("en-IN")}
                      </p>
                    </div>
                    <div className="rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2 text-right dark:border-indigo-500/40 dark:bg-indigo-950/40">
                      <p className="text-xs text-indigo-800 dark:text-indigo-300">
                        Matched Tier:{" "}
                        <strong>
                          Tier {floorTier?.tier_number} ({floorTier?.name})
                        </strong>
                      </p>
                      {surplus > 0 && (
                        <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                          +₹{surplus.toLocaleString("en-IN")} Surplus Value Boost Unlocked!
                        </p>
                      )}
                    </div>
                  </div>

                  <input
                    type="range"
                    min={minPrice}
                    max={maxPrice}
                    step={1000}
                    value={budget}
                    onChange={(e) => setBudget(Number(e.target.value))}
                    className="mt-5 h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-200 accent-indigo-600 dark:bg-slate-800 dark:accent-indigo-500"
                  />
                  <div className="mt-2 flex justify-between text-xs text-slate-500">
                    <span>₹{minPrice.toLocaleString("en-IN")}</span>
                    <span>₹{maxPrice.toLocaleString("en-IN")}</span>
                  </div>

                  <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                    {sortedTiers.map((tier) => {
                      const isMatched = tier.tier_number === floorTier?.tier_number;
                      return (
                        <div
                          key={tier.tier_number}
                          className={`rounded-xl border p-4 transition ${
                            isMatched
                              ? "border-indigo-600 bg-indigo-50/70 ring-1 ring-indigo-600 dark:border-indigo-500 dark:bg-indigo-950/30 dark:ring-indigo-500"
                              : "border-slate-200 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-900/50"
                          }`}
                        >
                          <span className="text-[11px] font-semibold uppercase text-indigo-600 dark:text-indigo-400">
                            Tier {tier.tier_number}
                          </span>
                          <h4 className="mt-1 text-base font-bold text-slate-900 dark:text-white">
                            {tier.name}
                          </h4>
                          <p className="mt-1 text-sm font-semibold text-slate-800 dark:text-slate-200">
                            ₹{tier.price.toLocaleString("en-IN")}
                          </p>
                          <ul className="mt-3 space-y-1.5 border-t border-slate-200 pt-3 text-xs text-slate-600 dark:border-slate-800 dark:text-slate-400">
                            {tier.deliverables.map((item) => (
                              <li key={item} className="flex items-start gap-1.5">
                                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-600 dark:text-indigo-400" />
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </SectionSlide>
      </section>

      {/* 4. FLOOR-TIER + SURPLUS VALUE BOOST PROMISE */}
      <section id="floor-tier-promise">
        <SectionSlide effect="wipe-right">
          <div className="py-16 lg:py-24">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:pl-20 lg:pr-8">
              <h2 className="text-2xl font-bold text-slate-900 sm:text-4xl dark:text-white">
                Our Floor-Tier + Surplus Value Boost Promise
              </h2>

              <div className="mt-10 grid gap-6 md:grid-cols-2">
                <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-xs dark:border-slate-800 dark:bg-slate-900/70 dark:shadow-none">
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                    Between Two Tiers?
                  </h3>
                  <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    If your budget falls between two tiers (for example, ₹40,000 on a service where Growth is ₹30,000 and Business Pro is ₹50,000), your project is placed under Growth and you automatically receive +₹10,000 in Surplus Value Boost (extra pages, revisions, or priority features).
                  </p>
                </div>

                <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-7 shadow-xs dark:border-slate-800 dark:bg-slate-900/70 dark:shadow-none">
                  <div>
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                      Below Starter or Custom Scope?
                    </h3>
                    <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      Submit your budget anyway—connect directly via WhatsApp or our Instant FAQ Chatbot, and our admin team reviews every request within 24 hours.
                    </p>
                  </div>

                  <div className="mt-6">
                    <Link
                      href="/contact"
                      className="font-aisha group inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm text-white transition-transform duration-300 ease-in-out hover:scale-105 hover:bg-indigo-700 dark:hover:bg-indigo-500"
                    >
                      Make an Enquiry{" "}
                      <ArrowRight className="h-4 w-4 transition-transform duration-200 ease-out group-hover:translate-x-1" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </SectionSlide>
      </section>

      {/* 5. FEATURED PROJECTS SECTION */}
      <section id="featured-projects">
        <SectionSlide effect="book-open">
          <div className="border-y border-slate-200/80 bg-slate-50/70 py-16 lg:py-24 dark:border-slate-800/80 dark:bg-slate-900/30">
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
          </div>
        </SectionSlide>
      </section>

      {/* 6. CLIENT ACCESS & SUPPORT SECTION */}
      <section id="client-access">
        <SectionSlide effect="curtains-open">
          <div className="py-16 lg:py-24">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:pl-20 lg:pr-8">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <h2 className="text-2xl font-bold text-slate-900 sm:text-4xl dark:text-white">
                  Client Access & Support
                </h2>
                <Link
                  href="/auth"
                  className="font-aisha group inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm text-white transition-transform duration-300 ease-in-out hover:scale-105 hover:bg-indigo-700 dark:hover:bg-indigo-500"
                >
                  Join{" "}
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 ease-out group-hover:translate-x-1" />
                </Link>
              </div>

              <div className="mt-10 grid gap-6 md:grid-cols-3">
                {ACCESS_MODES.map(({ title, description, icon: Icon }) => (
                  <div
                    key={title}
                    className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition-transform duration-100 ease-in-out hover:border-indigo-500/60 hover:shadow-md dark:border-slate-800 dark:bg-slate-900/60 dark:shadow-none"
                  >
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600/10 text-indigo-600 dark:bg-indigo-600/15 dark:text-indigo-400">
                      <Icon className="h-6 w-6" />
                    </div>
                    <h3 className="mt-5 text-lg font-bold text-slate-900 dark:text-white">
                      {title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                      {description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </SectionSlide>
      </section>

      {/* 7. 24-HOUR ADMIN RESPONSE SLA SECTION */}
      <section id="admin-sla">
        <SectionSlide effect="popup">
          <div className="pb-20 pt-6 lg:pb-28">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:pl-20 lg:pr-8">
              <div className="rounded-3xl border border-indigo-200 bg-gradient-to-r from-indigo-50 via-white to-slate-50 p-8 shadow-xs sm:p-12 dark:border-indigo-500/40 dark:from-indigo-950/70 dark:via-slate-900 dark:to-slate-900 dark:shadow-none">
                <div className="max-w-2xl">
                  <h2 className="text-2xl font-bold text-slate-900 sm:text-4xl dark:text-white">
                    24 - Hour Admin Response SLA
                  </h2>
                  <p className="mt-4 text-base leading-relaxed text-slate-600 dark:text-slate-300">
                    Have a project brief, budget question, or custom requirement? Connect instantly via WhatsApp or open a direct real-time conversation with our admin team—guaranteed response within 24 hours.
                  </p>

                  <div className="mt-8 flex flex-wrap gap-4">
                    <a
                      href="https://wa.me/918137017304"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-aisha inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3.5 text-sm text-white transition-transform duration-300 ease-in-out hover:scale-105 hover:bg-emerald-700 dark:hover:bg-emerald-500"
                    >
                      <MessageCircleCheck className="h-4 w-4" /> Chat on WhatsApp
                    </a>

                    <button
                      onClick={handleChatHere}
                      className="font-aisha inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3.5 text-sm text-white transition-transform duration-300 ease-in-out hover:scale-105 hover:bg-indigo-700 dark:hover:bg-indigo-500"
                    >
                      <MessageCircleMore className="h-4 w-4" /> Chat here
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </SectionSlide>
      </section>
    </div>
  );
}