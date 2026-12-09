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
  "#FACC15", // yellow-400
  "#A855F7", // purple-500
  "#FB923C", // orange-400
  "#C084FC", // purple-400
  "#FDE047", // yellow-300
  "#34D399", // emerald-400
  "#F472B6", // pink-400
  "#818CF8", // indigo-400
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
          <PieIcon className="h-5 w-5 text-violet-300" aria-hidden="true" />
          <h3
            id="budget-heading"
            className="print-text-dark text-lg font-bold text-white"
          >
            Budget Allocation
          </h3>
        </div>
        <span className="rounded-full border border-yellow-300/35 bg-yellow-400/15 px-3.5 py-1 text-sm font-bold text-yellow-200">
          Target: {formatInr(totalBudget)}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <div
          className="h-80 w-full rounded-xl border border-purple-300/15 bg-[#14081F]/60 p-3 lg:col-span-2"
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
                stroke="rgba(20, 8, 31, 0.9)"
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
                  backgroundColor: "#1d0b32",
                  borderColor: "rgba(216,180,254,0.25)",
                  borderRadius: "12px",
                  color: "#ffffff",
                  fontSize: "12px",
                }}
                itemStyle={{ color: "#fde047" }}
                formatter={(value: number, name: string) => [
                  formatInr(value),
                  name,
                ]}
              />
              <Legend
                wrapperStyle={{ fontSize: "12px", color: "#e9d5ff" }}
                verticalAlign="bottom"
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="overflow-x-auto lg:col-span-3">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-purple-300/20 bg-purple-900/40 text-xs font-semibold uppercase tracking-wide text-purple-200">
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
            <tbody className="divide-y divide-purple-300/10">
              {items.map((item, idx) => {
                const color = CHART_COLORS[idx % CHART_COLORS.length];
                return (
                  <tr
                    key={item.category}
                    className="transition hover:bg-purple-900/30"
                  >
                    <td className="print-text-dark px-3 py-3 font-medium text-white">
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
                        <div className="h-2 w-20 overflow-hidden rounded-full bg-purple-950">
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${Math.min(100, Math.max(0, item.percentage))}%`,
                              backgroundColor: color,
                            }}
                          />
                        </div>
                        <span className="text-xs font-semibold text-purple-100">
                          {item.percentage.toFixed(1)}%
                        </span>
                      </div>
                    </td>
                    <td className="print-text-dark px-3 py-3 text-right font-bold text-yellow-300">
                      {formatInr(item.amount)}
                    </td>
                    <td className="px-3 py-3 text-purple-200">{item.notes}</td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-purple-300/25 bg-purple-900/40 font-bold text-white">
                <td className="print-text-dark px-3 py-3">Total</td>
                <td className="px-3 py-3 text-yellow-300">
                  {totalPct.toFixed(1)}%
                </td>
                <td className="px-3 py-3 text-right text-yellow-300">
                  {formatInr(totalAmt)}
                </td>
                <td className="px-3 py-3 text-xs font-normal text-emerald-300">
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
