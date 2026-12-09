"use client";

import React from "react";
import {
  Calendar,
  IndianRupee,
  Loader2,
  MapPin,
  SlidersHorizontal,
  Sparkles,
  Users,
  Wand2,
} from "lucide-react";
import {
  EVENT_SUGGESTIONS,
  PREFERENCE_SUGGESTIONS,
  getTodayIsoDate,
} from "@/lib/schemas";

export interface EventFormValues {
  eventType: string;
  location: string;
  preferences: string[];
  date: string;
  budget: string;
  guests: string;
}

interface EventFormProps {
  values: EventFormValues;
  fieldErrors: Record<string, string>;
  isLoading: boolean;
  onChange: (next: EventFormValues) => void;
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
  onTryExample: () => void;
}

export function EventForm({
  values,
  fieldErrors,
  isLoading,
  onChange,
  onSubmit,
  onTryExample,
}: EventFormProps) {
  const minDate = getTodayIsoDate();
  const numericBudget = Number(values.budget);
  const numericGuests = Math.max(
    1,
    Math.min(10000, Number(values.guests) || 1)
  );

  const formattedBudget =
    Number.isFinite(numericBudget) && numericBudget > 0
      ? `₹${numericBudget.toLocaleString("en-IN")}`
      : "₹0";

  const perGuestEstimate =
    Number.isFinite(numericBudget) && numericBudget > 0 && numericGuests > 0
      ? `≈ ₹${Math.round(numericBudget / numericGuests).toLocaleString("en-IN")}/guest`
      : "";

  const togglePreference = (pref: string) => {
    const exists = values.preferences.includes(pref);
    const nextPrefs = exists
      ? values.preferences.filter((p) => p !== pref)
      : [...values.preferences, pref];
    onChange({ ...values, preferences: nextPrefs });
  };

  return (
    <section
      aria-labelledby="event-form-heading"
      className="glass-card rounded-2xl p-6"
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2
            id="event-form-heading"
            className="text-lg font-bold text-slate-900"
          >
            Configure Your Event
          </h2>
          <p className="text-xs text-slate-600">
            Plan any event anywhere in the world. Leave location blank for
            generic venue types.
          </p>
        </div>
        <button
          type="button"
          onClick={onTryExample}
          disabled={isLoading}
          className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Sparkles className="h-3.5 w-3.5 text-indigo-600" aria-hidden="true" />
          Try example
        </button>
      </div>

      <form onSubmit={onSubmit} noValidate className="space-y-5">
        <div>
          <label
            htmlFor="event-type"
            className="mb-1.5 block text-sm font-semibold text-slate-800"
          >
            Event Type (type anything or pick a suggestion)
          </label>
          <input
            id="event-type"
            name="eventType"
            type="text"
            minLength={2}
            maxLength={80}
            required
            placeholder="e.g. Naming ceremony, Product launch, Wedding..."
            value={values.eventType}
            onChange={(e) => onChange({ ...values, eventType: e.target.value })}
            disabled={isLoading}
            aria-invalid={Boolean(fieldErrors.eventType)}
            aria-describedby={
              fieldErrors.eventType ? "event-type-error" : undefined
            }
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:border-indigo-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 disabled:bg-slate-100"
          />
          {fieldErrors.eventType && (
            <p
              id="event-type-error"
              role="alert"
              className="mt-1 text-xs font-medium text-rose-700"
            >
              {fieldErrors.eventType}
            </p>
          )}

          <div
            className="mt-2.5 flex flex-wrap gap-1.5"
            aria-label="Event type suggestions"
          >
            {EVENT_SUGGESTIONS.map((chip) => {
              const selected =
                values.eventType.trim().toLowerCase() === chip.toLowerCase();
              return (
                <button
                  key={chip}
                  type="button"
                  disabled={isLoading}
                  onClick={() => onChange({ ...values, eventType: chip })}
                  className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 ${
                    selected
                      ? "border-indigo-600 bg-indigo-600 text-white shadow-sm"
                      : "border-slate-200 bg-slate-50 text-slate-700 hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-800"
                  }`}
                >
                  {chip}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label
            htmlFor="event-location"
            className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-slate-800"
          >
            <MapPin className="h-4 w-4 text-rose-500" aria-hidden="true" />
            Location (optional)
          </label>
          <input
            id="event-location"
            name="location"
            type="text"
            maxLength={120}
            placeholder="City, Country (e.g. Paris, France)"
            value={values.location}
            onChange={(e) => onChange({ ...values, location: e.target.value })}
            disabled={isLoading}
            aria-invalid={Boolean(fieldErrors.location)}
            aria-describedby={
              fieldErrors.location ? "event-location-error" : undefined
            }
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:border-indigo-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 disabled:bg-slate-100"
          />
          {fieldErrors.location && (
            <p
              id="event-location-error"
              role="alert"
              className="mt-1 text-xs font-medium text-rose-700"
            >
              {fieldErrors.location}
            </p>
          )}
        </div>

        <div>
          <span className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-slate-800">
            <SlidersHorizontal
              className="h-4 w-4 text-sky-600"
              aria-hidden="true"
            />
            Preferences (optional)
          </span>
          <div className="flex flex-wrap gap-2">
            {PREFERENCE_SUGGESTIONS.map((pref) => {
              const active = values.preferences.includes(pref);
              return (
                <button
                  key={pref}
                  type="button"
                  aria-pressed={active}
                  disabled={isLoading}
                  onClick={() => togglePreference(pref)}
                  className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 ${
                    active
                      ? "border-sky-500 bg-sky-50 text-sky-900 shadow-sm"
                      : "border-slate-200 bg-white text-slate-700 hover:border-sky-300 hover:bg-sky-50/50"
                  }`}
                >
                  {pref}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="event-date"
              className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-slate-800"
            >
              <Calendar
                className="h-4 w-4 text-indigo-600"
                aria-hidden="true"
              />
              Event Date
            </label>
            <input
              id="event-date"
              name="date"
              type="date"
              min={minDate}
              required
              value={values.date}
              onChange={(e) => onChange({ ...values, date: e.target.value })}
              disabled={isLoading}
              aria-invalid={Boolean(fieldErrors.date)}
              aria-describedby={
                fieldErrors.date ? "event-date-error" : undefined
              }
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus-visible:border-indigo-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 disabled:bg-slate-100"
            />
            {fieldErrors.date && (
              <p
                id="event-date-error"
                role="alert"
                className="mt-1 text-xs font-medium text-rose-700"
              >
                {fieldErrors.date}
              </p>
            )}
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <label
                htmlFor="event-budget"
                className="flex items-center gap-1.5 text-sm font-semibold text-slate-800"
              >
                <IndianRupee
                  className="h-4 w-4 text-emerald-600"
                  aria-hidden="true"
                />
                Budget
              </label>
              <span className="text-xs font-bold text-indigo-700">
                {formattedBudget}
              </span>
            </div>
            <input
              id="event-budget"
              name="budget"
              type="number"
              min={1}
              step={500}
              required
              placeholder="e.g. 200000"
              value={values.budget}
              onChange={(e) => onChange({ ...values, budget: e.target.value })}
              disabled={isLoading}
              aria-invalid={Boolean(fieldErrors.budget)}
              aria-describedby={
                fieldErrors.budget ? "event-budget-error" : undefined
              }
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus-visible:border-indigo-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 disabled:bg-slate-100"
            />
            {perGuestEstimate && (
              <p className="mt-1 text-[11px] font-medium text-slate-500">
                {perGuestEstimate}
              </p>
            )}
            {fieldErrors.budget && (
              <p
                id="event-budget-error"
                role="alert"
                className="mt-1 text-xs font-medium text-rose-700"
              >
                {fieldErrors.budget}
              </p>
            )}
          </div>
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <label
              htmlFor="event-guests"
              className="flex items-center gap-1.5 text-sm font-semibold text-slate-800"
            >
              <Users className="h-4 w-4 text-amber-600" aria-hidden="true" />
              Guests (1–10,000)
            </label>
            <span className="text-xs font-semibold text-slate-600">
              {numericGuests.toLocaleString("en-IN")} guests
            </span>
          </div>

          <div className="flex items-center gap-3">
            <input
              id="event-guests-slider"
              type="range"
              min={1}
              max={2000}
              step={10}
              aria-label="Guests quick slider"
              value={Math.min(2000, numericGuests)}
              onChange={(e) => onChange({ ...values, guests: e.target.value })}
              disabled={isLoading}
              className="h-2 flex-1 cursor-pointer appearance-none rounded-lg bg-indigo-100 accent-indigo-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 disabled:cursor-not-allowed disabled:opacity-60"
            />
            <input
              id="event-guests"
              name="guests"
              type="number"
              min={1}
              max={10000}
              step={1}
              required
              value={values.guests}
              onChange={(e) => onChange({ ...values, guests: e.target.value })}
              disabled={isLoading}
              aria-invalid={Boolean(fieldErrors.guests)}
              aria-describedby={
                fieldErrors.guests ? "event-guests-error" : undefined
              }
              className="w-24 rounded-xl border border-slate-300 bg-white px-3 py-2 text-right text-sm font-semibold text-slate-900 focus-visible:border-indigo-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 disabled:bg-slate-100"
            />
          </div>
          {fieldErrors.guests && (
            <p
              id="event-guests-error"
              role="alert"
              className="mt-1 text-xs font-medium text-rose-700"
            >
              {fieldErrors.guests}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 via-blue-600 to-cyan-500 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-500/25 transition hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isLoading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              Agents Collaborating...
            </>
          ) : (
            <>
              <Wand2 className="h-4 w-4" aria-hidden="true" />
              Generate plan
            </>
          )}
        </button>
      </form>
    </section>
  );
}
