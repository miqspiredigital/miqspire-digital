import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { HeroContent } from "@/types/agency";

export default function HeroSection({ data }: { data: HeroContent }) {
  return (
    <section className="relative bg-transparent pb-16 pt-12 lg:pb-24 lg:pt-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:pl-20 lg:pr-8">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          {/* Left Text & CTAs */}
          <div className="lg:col-span-7">
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:leading-tight dark:text-white">
              {data.headline}
            </h1>
            <p className="mt-6 text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
              {data.subheadline}
            </p>

            {/* Primary & Secondary Buttons */}
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                href="/services"
                className="font-aisha inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3.5 text-sm text-white shadow-lg shadow-indigo-600/20 transition-transform duration-300 hover:scale-105 hover:bg-indigo-700 dark:shadow-indigo-600/25 dark:hover:bg-indigo-500"
              >
                {data.primary_cta} <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/auth"
                className="font-aisha inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white px-6 py-3.5 text-sm text-slate-900 shadow-xs transition-transform duration-300 hover:scale-105 hover:border-indigo-500 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900/60 dark:text-white dark:hover:border-indigo-500 dark:hover:bg-slate-800"
              >
                {data.secondary_cta}
              </Link>
            </div>
          </div>

          {/* Right Tech Visual */}
          <div className="lg:col-span-5">
            <div className="relative h-72 w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 p-2 shadow-xl sm:h-80 dark:border-slate-800 dark:bg-slate-900/40 dark:shadow-2xl">
              <div className="relative h-full w-full overflow-hidden rounded-xl">
                <Image
                  src={data.hero_image_url}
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

        {/* Credibility & Trust Badges */}
        <div className="mt-14 flex flex-wrap gap-3 border-t border-slate-200 pt-8 dark:border-slate-800/80">
          {data.badges.map((badge) => (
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
    </section>
  );
}