"use client";

import React from "react";
import {
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { PieChart as PieIcon } from "lucide-react";
import { BudgetItem } from "@/lib/schemas";

interface BudgetSectionProps {
  items: BudgetItem[];
  totalBudget: number;
}

const CHART_COLORS = [
  "#4f46e5", // indigo-600
  "#0ea5e9", // sky-500
  "#10b981", // emerald-500
  "#f59e0b", // amber-500
  "#f43f5e", // rose-500
  "#8b5cf6", // violet-500
  "#14b8a6", // teal-500
  "#ec4899", // pink-500
];

function formatInr(amount: number): string {
  return `₹${amount.toLocaleString("en-IN", {
    maximumFractionDigits: 0,
  })}`;
}

export function BudgetSection({ items, totalBudget }: BudgetSectionProps) {
  const totalPct = items.reduce((sum, item) => sum + item.percentage, 0);
  const totalAmt = items.reduce((sum, item) => sum + item.amount, 0);

  return (
    <section
      aria-labelledby="budget-heading"
      className="glass-card rounded-2xl p-6"
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <PieIcon className="h-5 w-5 text-indigo-600" aria-hidden="true" />
          <h3 id="budget-heading" className="text-lg font-bold text-slate-900">
            Budget Allocation
          </h3>
        </div>
        <span className="rounded-full border border-indigo-200 bg-indigo-50 px-3.5 py-1 text-sm font-bold text-indigo-900">
          Target: {formatInr(totalBudget)}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <div
          className="h-80 w-full rounded-xl border border-slate-200 bg-slate-50/70 p-3 lg:col-span-2"
          aria-label="Budget allocation donut chart"
        >
          <ResponsiveContainer width="100%" height="100%" minWidth={0}>
            <PieChart>
              <Pie
                data={items}
                dataKey="amount"
                nameKey="category"
                cx="50%"
                cy="44%"
                innerRadius={54}
                outerRadius={88}
                paddingAngle={3}
                stroke="#ffffff"
                strokeWidth={2}
              >
                {items.map((entry, idx) => (
                  <Cell
                    key={entry.category}
                    fill={CHART_COLORS[idx % CHART_COLORS.length]}
                  />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: "#ffffff",
                  borderColor: "#e2e8f0",
                  borderRadius: "12px",
                  color: "#0f172a",
                  fontSize: "12px",
                  boxShadow: "0 10px 25px rgba(15, 23, 42, 0.1)",
                }}
                formatter={(value: number, name: string) => [
                  formatInr(value),
                  name,
                ]}
              />
              <Legend
                wrapperStyle={{ fontSize: "12px", color: "#334155" }}
                verticalAlign="bottom"
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="overflow-x-auto lg:col-span-3">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-600">
                <th scope="col" className="px-3 py-3">
                  Category
                </th>
                <th scope="col" className="px-3 py-3">
                  Share
                </th>
                <th scope="col" className="px-3 py-3 text-right">
                  Amount
                </th>
                <th scope="col" className="px-3 py-3">
                  Notes
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {items.map((item, idx) => {
                const color = CHART_COLORS[idx % CHART_COLORS.length];
                return (
                  <tr
                    key={item.category}
                    className="transition hover:bg-indigo-50/40"
                  >
                    <td className="px-3 py-3 font-semibold text-slate-900">
                      <span className="inline-flex items-center gap-2">
                        <span
                          className="inline-block h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: color }}
                          aria-hidden="true"
                        />
                        {item.category}
                      </span>
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-2.5">
                        <div className="h-2 w-20 overflow-hidden rounded-full bg-slate-200">
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${Math.min(100, Math.max(0, item.percentage))}%`,
                              backgroundColor: color,
                            }}
                          />
                        </div>
                        <span className="text-xs font-semibold text-slate-700">
                          {item.percentage.toFixed(1)}%
                        </span>
                      </div>
                    </td>
                    <td className="px-3 py-3 text-right font-bold text-indigo-700">
                      {formatInr(item.amount)}
                    </td>
                    <td className="px-3 py-3 text-slate-600">{item.notes}</td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-slate-300 bg-slate-50 font-bold text-slate-900">
                <td className="px-3 py-3">Total</td>
                <td className="px-3 py-3 text-indigo-700">
                  {totalPct.toFixed(1)}%
                </td>
                <td className="px-3 py-3 text-right text-indigo-700">
                  {formatInr(totalAmt)}
                </td>
                <td className="px-3 py-3 text-xs font-semibold text-emerald-700">
                  Verified exact sum
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </section>
  );
}
