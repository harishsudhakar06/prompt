import React from "react";
import Link from "next/link";
import { Github } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="no-print border-t border-purple-300/15 bg-[#14081F]/70">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-6 text-xs text-purple-200 sm:px-6">
        <div className="flex flex-wrap items-center gap-3">
          <span className="font-semibold text-white">
            Built for PromptWars x Syntax Squad
          </span>
          <span className="text-purple-300/70">·</span>
          <span>Plan any event anywhere in the world</span>
        </div>

        <div className="flex items-center gap-4">
          <Link
            href="/how-it-works"
            className="font-medium text-purple-200 transition hover:text-yellow-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-300 rounded"
          >
            Architecture
          </Link>
          <a
            href="https://github.com/harishsudhakar06/prompt"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 font-semibold text-purple-200 transition hover:text-yellow-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-300"
          >
            <Github className="h-4 w-4" aria-hidden="true" />
            GitHub
          </a>
        </div>
      </div>
    </footer>
  );
}
