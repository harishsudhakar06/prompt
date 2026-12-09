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
          <MapPin className="h-5 w-5 text-yellow-300" aria-hidden="true" />
          <h3
            id="recommendations-heading"
            className="print-text-dark text-lg font-bold text-white"
          >
            Local Recommendations — {location}
          </h3>
        </div>
        <span className="rounded-full border border-purple-300/25 bg-purple-500/20 px-3 py-1 text-xs font-semibold text-purple-100">
          {groups.length} categories
        </span>
      </div>

      <div className="mb-6 flex items-start gap-2.5 rounded-xl border border-yellow-300/30 bg-yellow-400/10 px-4 py-3 text-xs font-medium text-yellow-100">
        <Info
          className="mt-0.5 h-4 w-4 shrink-0 text-yellow-300"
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
            <h4 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-yellow-300">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              {group.category}
            </h4>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {group.suggestions.map((item, idx) => {
                const mapsUrl = buildGoogleMapsSearchUrl(item.name, location);
                return (
                  <article
                    key={`${group.category}-${idx}`}
                    className="flex flex-col justify-between rounded-xl border border-purple-300/15 bg-purple-950/45 p-4 transition hover:border-yellow-300/40"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h5 className="print-text-dark text-sm font-bold text-white">
                          {item.name}
                        </h5>
                        <span className="shrink-0 rounded-full border border-violet-300/30 bg-violet-500/25 px-2 py-0.5 text-[11px] font-semibold text-purple-100">
                          {item.suggestedBudgetShare}% share
                        </span>
                      </div>

                      <p className="mt-0.5 text-xs font-medium text-yellow-200">
                        {item.type}
                      </p>

                      <p className="mt-2 text-xs leading-relaxed text-purple-100">
                        {item.whyItFits}
                      </p>

                      <div className="mt-3 rounded-lg border border-purple-300/15 bg-purple-900/40 px-3 py-2 text-xs">
                        <span className="text-purple-200">Est. Cost: </span>
                        <span className="font-bold text-white">
                          {item.currency}{" "}
                          {item.estimatedCostMin.toLocaleString("en-IN")} –{" "}
                          {item.estimatedCostMax.toLocaleString("en-IN")}
                        </span>
                      </div>

                      <p className="mt-2.5 text-[11px] text-purple-200">
                        <span className="font-semibold text-yellow-300">
                          Tip:
                        </span>{" "}
                        {item.bookingTip}
                      </p>
                    </div>

                    <div className="no-print mt-4 pt-2 border-t border-purple-300/10">
                      <a
                        href={mapsUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#FACC15] px-3 py-2 text-xs font-bold text-[#14081F] transition hover:bg-[#FDE047] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#14081F]"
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
