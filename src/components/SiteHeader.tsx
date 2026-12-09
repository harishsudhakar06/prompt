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

  useEffect(() => {
    const sync = () => {
      const current = loadUserSession();
      setSession(current && !current.isGuest ? current : null);
    };
    sync();
    window.addEventListener(AUTH_CHANGE_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(AUTH_CHANGE_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const handleLogout = () => {
    signOutUser();
    router.replace("/login");
  };

  return (
    <header className="no-print sticky top-0 z-40 border-b border-indigo-100 bg-white/95 shadow-sm">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
        <Link
          href={session ? "/" : "/login"}
          className="flex items-center gap-2.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 via-blue-600 to-cyan-500 text-white shadow-md shadow-indigo-500/20">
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
          {session &&
            NAV_LINKS.map((link) => {
              const isActive =
                link.href === "/"
                  ? pathname === "/"
                  : pathname?.startsWith(link.href);

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={isActive ? "page" : undefined}
                  className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition duration-150 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 sm:text-sm ${
                    isActive
                      ? "bg-indigo-600 text-white shadow-sm"
                      : "text-slate-700 hover:bg-indigo-50 hover:text-indigo-700"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}

          {session && executionMode !== undefined && (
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
            <div className="ml-1 flex items-center gap-2">
              <div className="flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50/70 py-1 pl-1.5 pr-3">
                <span
                  className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-600 text-[11px] font-bold text-white"
                  aria-hidden="true"
                >
                  {getInitials(session.name)}
                </span>
                <span className="max-w-[110px] truncate text-xs font-semibold text-slate-800">
                  {session.name}
                </span>
              </div>

              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700 transition duration-150 hover:bg-rose-100 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 sm:text-sm"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                Logout
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              aria-current={pathname === "/login" ? "page" : undefined}
              className="ml-1 inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-sm transition duration-150 hover:bg-indigo-700 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 sm:text-sm"
            >
              <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
              Login
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
