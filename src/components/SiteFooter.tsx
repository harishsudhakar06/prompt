import React from "react";
import Link from "next/link";
import { Github } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="no-print border-t border-indigo-100 bg-white/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-6 text-xs text-slate-600 sm:px-6">
        <div className="flex flex-wrap items-center gap-3">
          <span className="font-bold text-slate-900">
            Built for PromptWars x Syntax Squad
          </span>
          <span className="text-slate-400">·</span>
          <span>Plan any event anywhere in the world</span>
        </div>

        <div className="flex items-center gap-4">
          <Link
            href="/how-it-works"
            className="rounded font-medium text-slate-700 transition hover:text-indigo-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
          >
            Architecture
          </Link>
          <a
            href="https://github.com/harishsudhakar06/prompt"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 font-semibold text-slate-700 transition hover:text-indigo-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
          >
            <Github className="h-4 w-4" aria-hidden="true" />
            GitHub
          </a>
        </div>
      </div>
    </footer>
  );
}
