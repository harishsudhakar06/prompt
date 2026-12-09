"use client";

import React, { useMemo, useState } from "react";
import { CalendarDays, CheckSquare } from "lucide-react";
import { ChecklistItem } from "@/lib/schemas";

interface ChecklistSectionProps {
  items: ChecklistItem[];
}

const PRIORITY_STYLES: Record<ChecklistItem["priority"], string> = {
  High: "border-rose-400/40 bg-rose-500/20 text-rose-200",
  Medium: "border-amber-400/40 bg-amber-500/20 text-amber-200",
  Low: "border-emerald-400/40 bg-emerald-500/20 text-emerald-200",
};

export function ChecklistSection({ items }: ChecklistSectionProps) {
  const [checkedIds, setCheckedIds] = useState<Record<string, boolean>>({});

  const completedCount = items.filter((item) => checkedIds[item.id]).length;
  const pct =
    items.length > 0 ? Math.round((completedCount / items.length) * 100) : 0;

  const groupedByDate = useMemo(() => {
    const groups = new Map<string, ChecklistItem[]>();
    const sorted = [...items].sort((a, b) =>
      a.dueDate.localeCompare(b.dueDate)
    );
    for (const item of sorted) {
      const existing = groups.get(item.dueDate) ?? [];
      existing.push(item);
      groups.set(item.dueDate, existing);
    }
    return Array.from(groups.entries());
  }, [items]);

  const toggleItem = (id: string) => {
    setCheckedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section
      aria-labelledby="checklist-heading"
      className="glass-card rounded-2xl p-6"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <CheckSquare className="h-5 w-5 text-amber-300" aria-hidden="true" />
          <h3
            id="checklist-heading"
            className="print-text-dark text-lg font-bold text-white"
          >
            Action Checklist
          </h3>
        </div>
        <span className="rounded-full border border-purple-300/20 bg-purple-900/50 px-3 py-1 text-xs font-semibold text-purple-100">
          {completedCount} / {items.length} completed ({pct}%)
        </span>
      </div>

      <div className="mb-6">
        <div
          role="progressbar"
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Checklist completion progress"
          className="h-2.5 w-full overflow-hidden rounded-full bg-purple-950"
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-violet-500 via-purple-400 to-[#FACC15] transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      <div className="space-y-5">
        {groupedByDate.map(([dueDate, dateItems]) => (
          <div key={dueDate} className="space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-yellow-300">
              <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
              <time dateTime={dueDate}>Due {dueDate}</time>
            </div>

            <ul className="divide-y divide-purple-300/10 overflow-hidden rounded-xl border border-purple-300/15 bg-purple-950/40">
              {dateItems.map((item) => {
                const isChecked = Boolean(checkedIds[item.id]);
                const checkboxId = `checklist-item-${item.id}`;

                return (
                  <li
                    key={item.id}
                    className={`flex flex-wrap items-center justify-between gap-3 p-4 transition ${
                      isChecked ? "bg-purple-950/20" : "hover:bg-purple-900/30"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <input
                        id={checkboxId}
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => toggleItem(item.id)}
                        className="mt-0.5 h-4 w-4 cursor-pointer rounded border-purple-300/40 bg-[#14081F] text-[#FACC15] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-300"
                      />
                      <label
                        htmlFor={checkboxId}
                        className={`cursor-pointer text-sm font-medium ${
                          isChecked
                            ? "text-purple-300/60 line-through"
                            : "print-text-dark text-white"
                        }`}
                      >
                        {item.task}
                        <span className="mt-0.5 block text-xs font-normal text-purple-300">
                          Category: {item.category}
                        </span>
                      </label>
                    </div>

                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${PRIORITY_STYLES[item.priority]}`}
                    >
                      {item.priority}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
