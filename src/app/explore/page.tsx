"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { MotionConfig } from "framer-motion";
import { Compass, ExternalLink, Info, MapPin, Search, Sparkles } from "lucide-react";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import {
  TAMIL_NADU_SEED,
  buildGoogleMapsSearchUrl,
  detectTamilNaduCity,
} from "@/data/tamilnadu";

const EXAMPLE_CITIES = [
  "Mumbai",
  "Dubai",
  "London",
  "New York",
  "Singapore",
  "Chennai",
] as const;

const CATEGORIES = [
  "All",
  "Venue",
  "Catering",
  "Decoration",
  "Shopping/Malls",
] as const;

interface ExploreCard {
  name: string;
  category: string;
  type: string;
  area: string;
  description: string;
  typicalRange: string;
  suggestedEvent: string;
}

const GENERIC_WORLDWIDE_IDEAS: Array<{
  category: "Venue" | "Catering" | "Decoration" | "Shopping/Malls";
  buildName: (city: string) => string;
  type: string;
  description: string;
  typicalRange: string;
  suggestedEvent: string;
}> = [
  {
    category: "Venue",
    buildName: (city) => `Central Banquet & Convention Hall in ${city}`,
    type: "Indoor AC Event & Banquet Venue",
    description:
      "Flexible seating hall with dedicated dining space suited for weddings, conferences, and milestone parties.",
    typicalRange: "Check local mid-to-premium hall rates",
    suggestedEvent: "Wedding",
  },
  {
    category: "Venue",
    buildName: (city) => `Boutique Garden Lawn & Hotel Ballroom in ${city}`,
    type: "Outdoor Lawn / Hotel Ballroom",
    description:
      "Ideal for receptions, corporate offsites, product launches, and evening celebrations.",
    typicalRange: "Varies by guest count & season",
    suggestedEvent: "Corporate Offsite",
  },
  {
    category: "Catering",
    buildName: (city) => `Full-Service Event Catering & Live Counters in ${city}`,
    type: "Custom Multi-Cuisine Event Catering",
    description:
      "Tailored menus covering vegetarian, vegan, and regional specialties for seated or buffet dining.",
    typicalRange: "Per-plate pricing by menu tier",
    suggestedEvent: "Birthday Party",
  },
  {
    category: "Decoration",
    buildName: (city) => `Event Floral & Stage Backdrop Studio in ${city}`,
    type: "Theme Decor & Ambient Lighting",
    description:
      "Custom focal stage, entrance florals, photo backdrop, and warm event lighting.",
    typicalRange: "10–15% of total event budget",
    suggestedEvent: "Engagement",
  },
  {
    category: "Shopping/Malls",
    buildName: (city) => `Downtown Shopping Mall & Gift Market in ${city}`,
    type: "Apparel, Hampers & Return-Gift Hub",
    description:
      "Convenient stop for event attire, curated gift hampers, and celebration favors.",
    typicalRange: "Flexible per-guest gift budget",
    suggestedEvent: "Housewarming",
  },
];

export default function ExplorePage() {
  const [cityQuery, setCityQuery] = useState("Mumbai");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");

  const activeCity = cityQuery.trim() || "Your City";

  const cards: ExploreCard[] = useMemo(() => {
    // Silently use built-in curated seed data when location matches a covered Indian city
    const matchedSeedCity = detectTamilNaduCity(activeCity);

    if (matchedSeedCity) {
      return TAMIL_NADU_SEED.filter((item) => {
        const cityMatch = item.city === matchedSeedCity;
        const catMatch =
          selectedCategory === "All" || item.category === selectedCategory;
        return cityMatch && catMatch;
      }).map((item) => ({
        name: item.name,
        category: item.category,
        type: item.type,
        area: item.area,
        description: item.description,
        typicalRange: item.typicalCostRangeInr,
        suggestedEvent: item.bestFor[0] ?? "Wedding",
      }));
    }

    return GENERIC_WORLDWIDE_IDEAS.filter(
      (idea) =>
        selectedCategory === "All" || idea.category === selectedCategory
    ).map((idea) => ({
      name: idea.buildName(activeCity),
      category: idea.category,
      type: idea.type,
      area: activeCity,
      description: idea.description,
      typicalRange: idea.typicalRange,
      suggestedEvent: idea.suggestedEvent,
    }));
  }, [activeCity, selectedCategory]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col">
        <SiteHeader />

        <main className="mx-auto w-full max-w-6xl flex-1 space-y-8 px-4 py-8 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full border border-purple-300/30 bg-purple-500/20 px-3 py-1 text-xs font-semibold text-purple-100">
                <Compass className="h-3.5 w-3.5 text-yellow-300" aria-hidden="true" />
                Worldwide Venue &amp; Vendor Explorer
              </div>
              <h1 className="mt-2 text-2xl font-extrabold text-white sm:text-3xl">
                Explore Ideas for Any City
              </h1>
              <p className="mt-1 text-sm text-purple-200">
                Search any city worldwide, filter by event category, and jump
                straight into the 3-agent planner with local-aware
                recommendations.
              </p>
            </div>

            <Link
              href={`/planner?location=${encodeURIComponent(activeCity)}`}
              className="inline-flex items-center gap-2 rounded-xl bg-[#FACC15] px-4 py-2.5 text-xs font-extrabold text-[#14081F] shadow-md transition hover:bg-[#FDE047] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-300 sm:text-sm"
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              Generate ideas for my city
            </Link>
          </div>

          {/* Global City Search + Example Chips + Category Filters */}
          <section
            aria-label="City search and category filters"
            className="glass-card space-y-4 rounded-2xl p-5"
          >
            <div>
              <label
                htmlFor="explore-city-search"
                className="mb-2 block text-xs font-bold uppercase tracking-wider text-purple-200"
              >
                City or Location
              </label>
              <div className="relative max-w-xl">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-purple-300"
                  aria-hidden="true"
                />
                <input
                  id="explore-city-search"
                  type="text"
                  placeholder="Type any city (e.g. Paris, Tokyo, Mumbai, Austin...)"
                  value={cityQuery}
                  onChange={(e) => setCityQuery(e.target.value)}
                  className="w-full rounded-xl border border-purple-300/25 bg-[#14081F]/80 py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-purple-300/50 focus-visible:border-yellow-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-300"
                />
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                {EXAMPLE_CITIES.map((city) => {
                  const active =
                    cityQuery.trim().toLowerCase() === city.toLowerCase();
                  return (
                    <button
                      key={city}
                      type="button"
                      onClick={() => setCityQuery(city)}
                      className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-300 ${
                        active
                          ? "border-yellow-300 bg-[#FACC15] text-[#14081F] font-bold"
                          : "border-purple-300/20 bg-purple-950/50 text-purple-100 hover:border-purple-300/45"
                      }`}
                    >
                      {city}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <span className="mb-2 block text-xs font-bold uppercase tracking-wider text-purple-200">
                Category
              </span>
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map((cat) => {
                  const active = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className={`rounded-full border px-3 py-1 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-300 ${
                        active
                          ? "border-violet-300 bg-violet-600 text-white"
                          : "border-purple-300/20 bg-purple-950/40 text-purple-200 hover:text-white"
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          <div className="flex items-start gap-2.5 rounded-xl border border-yellow-300/30 bg-yellow-400/10 px-4 py-3 text-xs font-medium text-yellow-100">
            <Info
              className="mt-0.5 h-4 w-4 shrink-0 text-yellow-300"
              aria-hidden="true"
            />
            <span>
              Local-aware venue types and suggestions for{" "}
              <strong className="text-white">{activeCity}</strong>. Verify
              availability and prices before booking.
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {cards.map((item) => {
              const mapsUrl = buildGoogleMapsSearchUrl(item.name, activeCity);
              return (
                <article
                  key={`${item.category}-${item.name}`}
                  className="glass-card flex flex-col justify-between rounded-2xl p-5 transition hover:border-yellow-300/40"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full border border-violet-300/30 bg-violet-500/25 px-2.5 py-0.5 text-[11px] font-semibold text-purple-100">
                        {item.category}
                      </span>
                      <span className="text-xs font-medium text-yellow-300">
                        {item.area}
                      </span>
                    </div>

                    <h2 className="mt-3 text-base font-bold text-white">
                      {item.name}
                    </h2>
                    <p className="mt-0.5 text-xs font-medium text-purple-200">
                      {item.type}
                    </p>
                    <p className="mt-2.5 text-xs leading-relaxed text-purple-100">
                      {item.description}
                    </p>

                    <div className="mt-3 rounded-lg border border-purple-300/15 bg-purple-950/50 px-3 py-2 text-xs">
                      <span className="text-purple-200">Guidance: </span>
                      <span className="font-bold text-white">
                        {item.typicalRange}
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 flex gap-2 border-t border-purple-300/15 pt-3">
                    <a
                      href={mapsUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#FACC15] px-3 py-2 text-xs font-bold text-[#14081F] transition hover:bg-[#FDE047] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-300"
                    >
                      <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                      Maps
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                    <Link
                      href={`/planner?event=${encodeURIComponent(item.suggestedEvent)}&location=${encodeURIComponent(activeCity)}`}
                      className="inline-flex items-center justify-center rounded-lg border border-purple-300/25 bg-purple-900/50 px-3 py-2 text-xs font-semibold text-white hover:border-yellow-300/45"
                    >
                      Use in Planner
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </main>

        <SiteFooter />
      </div>
    </MotionConfig>
  );
}
