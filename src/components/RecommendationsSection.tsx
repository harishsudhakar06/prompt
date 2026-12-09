"use client";

import React from "react";
import { ExternalLink, Info, MapPin, Sparkles } from "lucide-react";
import { buildGoogleMapsSearchUrl } from "@/data/tamilnadu";
import { RecommendationCategoryGroup } from "@/lib/schemas";

interface RecommendationsSectionProps {
  groups: RecommendationCategoryGroup[];
  location: string;
}

export function RecommendationsSection({
  groups,
  location,
}: RecommendationsSectionProps) {
  return (
    <section
      aria-labelledby="recommendations-heading"
      className="glass-card rounded-2xl p-6"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <MapPin className="h-5 w-5 text-rose-500" aria-hidden="true" />
          <h3
            id="recommendations-heading"
            className="text-lg font-bold text-slate-900"
          >
            Local Recommendations — {location}
          </h3>
        </div>
        <span className="rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-800">
          {groups.length} categories
        </span>
      </div>

      <div className="mb-6 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-900">
        <Info
          className="mt-0.5 h-4 w-4 shrink-0 text-amber-600"
          aria-hidden="true"
        />
        <span>
          AI suggestions. Verify availability and prices before booking. Google
          Maps links open a live search for each place and city.
        </span>
      </div>

      <div className="space-y-6">
        {groups.map((group) => (
          <div key={group.category} className="space-y-3">
            <h4 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-indigo-700">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              {group.category}
            </h4>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {group.suggestions.map((item, idx) => {
                const mapsUrl = buildGoogleMapsSearchUrl(item.name, location);
                return (
                  <article
                    key={`${group.category}-${idx}`}
                    className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-indigo-300 hover:shadow-md"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h5 className="text-sm font-bold text-slate-900">
                          {item.name}
                        </h5>
                        <span className="shrink-0 rounded-full border border-indigo-200 bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-800">
                          {item.suggestedBudgetShare}% share
                        </span>
                      </div>

                      <p className="mt-0.5 text-xs font-semibold text-sky-700">
                        {item.type}
                      </p>

                      <p className="mt-2 text-xs leading-relaxed text-slate-600">
                        {item.whyItFits}
                      </p>

                      <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs">
                        <span className="text-slate-600">Est. Cost: </span>
                        <span className="font-bold text-slate-900">
                          {item.currency}{" "}
                          {item.estimatedCostMin.toLocaleString("en-IN")} –{" "}
                          {item.estimatedCostMax.toLocaleString("en-IN")}
                        </span>
                      </div>

                      <p className="mt-2.5 text-[11px] text-slate-600">
                        <span className="font-semibold text-indigo-700">
                          Tip:
                        </span>{" "}
                        {item.bookingTip}
                      </p>
                    </div>

                    <div className="no-print mt-4 border-t border-slate-100 pt-3">
                      <a
                        href={mapsUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                      >
                        <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                        Search on Google Maps
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
