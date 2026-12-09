"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sparkles } from "lucide-react";
import { ExecutionMode } from "@/lib/schemas";

interface SiteHeaderProps {
  executionMode?: ExecutionMode | null;
  fallbackReason?: string | null;
}

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/planner", label: "Planner" },
  { href: "/explore", label: "Explore" },
  { href: "/plans", label: "My Plans" },
  { href: "/how-it-works", label: "How It Works" },
] as const;

export function SiteHeader({
  executionMode,
  fallbackReason,
}: SiteHeaderProps) {
  const pathname = usePathname();

  return (
    <header className="no-print sticky top-0 z-40 border-b border-purple-300/15 bg-[#14081F]/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-2.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-300"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-yellow-400 text-[#14081F] shadow-md shadow-violet-600/30">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
          </div>
          <span className="text-base font-extrabold tracking-tight text-white sm:text-lg">
            Event Manager AI
          </span>
        </Link>

        <nav
          aria-label="Primary navigation"
          className="flex flex-wrap items-center gap-1.5 sm:gap-2"
        >
          {NAV_LINKS.map((link) => {
            const isActive =
              link.href === "/"
                ? pathname === "/"
                : pathname?.startsWith(link.href);

            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive ? "page" : undefined}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-300 sm:text-sm ${
                  isActive
                    ? "bg-[#FACC15] text-[#14081F] shadow-sm"
                    : "text-purple-200 hover:bg-purple-500/20 hover:text-white"
                }`}
              >
                {link.label}
              </Link>
            );
          })}

          {executionMode !== undefined && (
            <span
              title={fallbackReason ?? undefined}
              className={`ml-1 inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${
                executionMode === "offline"
                  ? "border-amber-300/40 bg-amber-500/15 text-amber-200"
                  : "border-emerald-300/40 bg-emerald-500/15 text-emerald-200"
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  executionMode === "offline"
                    ? "bg-amber-400"
                    : "bg-emerald-400"
                }`}
                aria-hidden="true"
              />
              {executionMode === "offline" ? "Offline Smart Mode" : "Live AI"}
            </span>
          )}
        </nav>
      </div>
    </header>
  );
}
