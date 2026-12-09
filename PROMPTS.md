# Prompt Log — Event Manager AI

This file documents the key engineering prompts used to build, harden, and upgrade **Event Manager AI** for PromptWars x Syntax Squad.

## 1. Initial Architecture & Multi-Agent Core
- **Goal**: Build a production-quality Next.js (App Router) + TypeScript + Tailwind + Recharts app with three collaborating agents (`Mastermind`, `Workhorse`, `Devil's Advocate`), Zod validation, deterministic checks (budget sum, schedule overlaps, checklist due dates, per-guest realism), SSE live trace streaming, in-memory rate limiting, Dockerfile, and Vitest tests.

## 2. Gemini Diagnostics, `/api/health`, & Resilient Fallback ("Offline Smart Mode")
- **Goal**: Add safe server-side Gemini error logging, placeholder/missing key detection, configurable `GEMINI_MODEL` (default `gemini-2.5-flash`), `GET /api/health` returning mode & error type, UI Retry flow, and automatic fallback to deterministic **Offline Smart Mode** when the API key is missing or Gemini fails after one retry.

## 3. UI Redesign Pass
- **Goal**: Upgrade to a glassmorphic layout with Framer Motion animated 3-node pipeline, skeleton loaders, animated stat count-ups, tabbed results, Recharts donut chart, `.ics` calendar export, and print stylesheet for PDF export while respecting `prefers-reduced-motion` and WCAG AA contrast.

## 4. Tamil Nadu-First Worldwide Upgrade, Recommendations & 5-Page Architecture
- **Prompt Summary**:
  - Replace fixed event-type dropdown with free-text input (2–80 chars) + suggestion chips, Location field (default `"Chennai, Tamil Nadu, India"`), and optional Preferences.
  - Add Mastermind event classification (`category`, `culturalContext`, `keyNeeds`) with generic per-guest budget fallback for unknown event types.
  - Add a 4th parallel Workhorse task (`recommendations`) backed by a curated Tamil Nadu seed (`src/data/tamilnadu.ts` for Chennai, Coimbatore, Madurai, Trichy, Salem, Tirunelveli), deterministic Google Maps search links, and `"Verify availability and prices before booking"` notice—never fabricating URLs, phone numbers, or ratings.
  - Extend Devil's Advocate validators & unit tests to catch fabricated URLs/phones, over-budget cost estimates, missing required categories, and city/location mismatches.
  - Expand to 5 Next.js App Router pages (`/`, `/planner`, `/explore`, `/plans`, `/how-it-works`) with shared navigation shell, `localStorage` saved plans, and Purple & Yellow theme (`#14081F`–`#2A0F4A` purple glass + `#FACC15` warm yellow CTAs).
