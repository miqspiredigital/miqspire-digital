"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import { AgencyService } from "@/types/agency";

export default function BudgetModelSection({ services }: { services: AgencyService[] }) {
  const [selectedServiceId, setSelectedServiceId] = useState(services[0]?.id || "");
  const activeService = services.find((s) => s.id === selectedServiceId) || services[0];

  const minPrice = activeService?.tiers[0]?.price || 5000;
  const maxPrice = activeService?.tiers[activeService.tiers.length - 1]?.price || 150000;
  const [budget, setBudget] = useState<number>(activeService?.tiers[1]?.price || minPrice);

  const handleSelectService = (service: AgencyService) => {
    setSelectedServiceId(service.id);
    setBudget(service.tiers[1]?.price || service.tiers[0]?.price || 15000);
  };

  // Determine Floor Tier & Surplus Value Boost
  const sortedTiers = [...(activeService?.tiers || [])].sort((a, b) => a.price - b.price);
  const floorTier =
    [...sortedTiers].reverse().find((t) => budget >= t.price) || sortedTiers[0];
  const surplus = Math.max(0, budget - (floorTier?.price || 0));

  return (
    <section className="border-y border-slate-200/80 bg-slate-50/70 py-16 lg:py-24 dark:border-slate-800/80 dark:bg-slate-900/30">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:pl-20 lg:pr-8">
        <div className="max-w-3xl">
          <h2 className="text-2xl font-bold text-slate-900 sm:text-4xl dark:text-white">
            How Our 5-Tier Budget Model Works
          </h2>
          <p className="mt-3 text-base text-slate-600 dark:text-slate-400">
            Select a service below and adjust the budget slider to instantly preview your matched tier and automatic surplus boost.
          </p>
        </div>

        {/* Service Names Selector Cards */}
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

        {/* Interactive Budget Slider */}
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

            {/* 5 Tiers Grid */}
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
    </section>
  );
}