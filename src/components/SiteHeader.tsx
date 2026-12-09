"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LogIn, LogOut, Sparkles } from "lucide-react";
import {
  AUTH_CHANGE_EVENT,
  UserSession,
  getInitials,
  loadUserSession,
  signOutUser,
} from "@/lib/auth";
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
  const router = useRouter();
  const [session, setSession] = useState<UserSession | null>(null);

  const handleSignOut = () => {
    signOutUser();
    router.replace("/login");
  };

  useEffect(() => {
    const sync = () => setSession(loadUserSession());
    sync();
    window.addEventListener(AUTH_CHANGE_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(AUTH_CHANGE_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  return (
    <header className="no-print sticky top-0 z-40 border-b border-indigo-100 bg-white/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-2.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 via-blue-600 to-cyan-500 text-white shadow-md shadow-indigo-500/25">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
          </div>
          <span className="text-base font-extrabold tracking-tight text-slate-900 sm:text-lg">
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
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 sm:text-sm ${
                  isActive
                    ? "bg-indigo-600 text-white shadow-sm shadow-indigo-500/25"
                    : "text-slate-700 hover:bg-indigo-50 hover:text-indigo-700"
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
                  ? "border-amber-300 bg-amber-50 text-amber-900"
                  : "border-emerald-300 bg-emerald-50 text-emerald-900"
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  executionMode === "offline"
                    ? "bg-amber-500"
                    : "bg-emerald-500"
                }`}
                aria-hidden="true"
              />
              {executionMode === "offline" ? "Offline Smart Mode" : "Live AI"}
            </span>
          )}

          {session ? (
            <div className="ml-1 flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50/70 py-1 pl-1.5 pr-2.5">
              <span
                className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-600 text-[11px] font-bold text-white"
                aria-hidden="true"
              >
                {getInitials(session.name)}
              </span>
              <span className="max-w-[100px] truncate text-xs font-semibold text-slate-800">
                {session.name}
              </span>
              <button
                type="button"
                onClick={handleSignOut}
                aria-label="Sign out"
                title="Sign out"
                className="rounded-md p-1 text-slate-600 transition hover:bg-white hover:text-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              aria-current={pathname === "/login" ? "page" : undefined}
              className={`ml-1 inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 sm:text-sm ${
                pathname === "/login"
                  ? "border-indigo-600 bg-indigo-600 text-white"
                  : "border-indigo-200 bg-indigo-50 text-indigo-800 hover:bg-indigo-100"
              }`}
            >
              <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
              Sign in
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
