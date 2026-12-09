"use client";

import React from "react";
import { Clock, Timer, UserCheck } from "lucide-react";
import { ScheduleItem } from "@/lib/schemas";

interface ScheduleTimelineProps {
  items: ScheduleItem[];
}

function formatDuration(startTime: string, endTime: string): string {
  const [sh, sm] = startTime.split(":").map(Number);
  const [eh, em] = endTime.split(":").map(Number);
  if (
    Number.isNaN(sh) ||
    Number.isNaN(sm) ||
    Number.isNaN(eh) ||
    Number.isNaN(em)
  ) {
    return "";
  }
  const diff = eh * 60 + em - (sh * 60 + sm);
  if (diff <= 0) return "";
  const hours = Math.floor(diff / 60);
  const mins = diff % 60;
  if (hours > 0 && mins > 0) return `${hours}h ${mins}m`;
  if (hours > 0) return `${hours}h`;
  return `${mins}m`;
}

export function ScheduleTimeline({ items }: ScheduleTimelineProps) {
  const sorted = [...items].sort((a, b) =>
    a.startTime.localeCompare(b.startTime)
  );

  return (
    <section
      aria-labelledby="schedule-heading"
      className="glass-card rounded-2xl p-6"
    >
      <div className="mb-5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Clock className="h-5 w-5 text-indigo-600" aria-hidden="true" />
          <h3
            id="schedule-heading"
            className="text-lg font-bold text-slate-900"
          >
            Event Day Schedule
          </h3>
        </div>
        <span className="rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-800">
          {sorted.length} blocks
        </span>
      </div>

      <ol className="relative space-y-5 border-l-2 border-indigo-200 pl-6">
        {sorted.map((item) => {
          const duration = formatDuration(item.startTime, item.endTime);

          return (
            <li key={item.id} className="relative">
              <span
                className="absolute -left-[31px] top-1.5 flex h-4 w-4 items-center justify-center rounded-full border-2 border-indigo-600 bg-white"
                aria-hidden="true"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-indigo-600" />
              </span>

              <div className="rounded-xl border border-slate-200 bg-slate-50/75 p-4 transition hover:border-indigo-300 hover:bg-white">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-xs font-bold text-indigo-900">
                      {item.startTime} – {item.endTime}
                    </span>
                    {duration && (
                      <span className="inline-flex items-center gap-1 rounded-lg border border-sky-200 bg-sky-50 px-2 py-1 text-xs font-semibold text-sky-900">
                        <Timer className="h-3 w-3" aria-hidden="true" />
                        {duration}
                      </span>
                    )}
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600">
                    <UserCheck
                      className="h-3.5 w-3.5 text-slate-500"
                      aria-hidden="true"
                    />
                    {item.owner}
                  </span>
                </div>

                <h4 className="mt-2.5 text-base font-semibold text-slate-900">
                  {item.title}
                </h4>
                <p className="mt-1 text-sm text-slate-600">
                  {item.description}
                </p>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
