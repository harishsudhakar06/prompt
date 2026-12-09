# Event Manager AI

**Plan any event anywhere in the world.** Event Manager AI is a multi-agent event planning web application built with Next.js (App Router), TypeScript, Tailwind CSS, Framer Motion, Recharts, and Google Gemini.

Three AI agents (**Mastermind**, **Workhorse**, and **Devil's Advocate**) collaborate in real time—streamed over Server-Sent Events (SSE)—to produce a verified day-of schedule, exact budget breakdown, action checklist, and local-aware vendor/venue recommendations with Google Maps links (with extra built-in knowledge for India).

## Architecture

```mermaid
flowchart LR
    UI["5-Page Next.js App<br/>(/, /planner, /explore, /plans, /how-it-works)"] -->|POST /api/plan| API["API Route<br/>(Zod Validation + Rate Limit)"]
    API --> Orch["Orchestrator<br/>(Live AI or Offline Smart Mode)"]
    Orch --> MM["Mastermind Agent<br/>Classifies event + regional context"]
    MM --> WH["Workhorse Agent (Promise.all)<br/>Schedule · Budget · Checklist · Recommendations"]
    WH --> DA["Devil's Advocate Agent<br/>8 Deterministic Checks + LLM Critique"]
    DA -->|Approved| Final["Return Final Plan + Trace"]
    DA -->|Rejected with Feedback<br/>Max 3 Revisions| WH
    Orch -.->|SSE meta + trace + result| UI
```

### How Each Agent Works

1. **Mastermind (`src/agents/mastermind.ts`)**: Interprets any free-text event type (e.g., *Wedding*, *Naming ceremony*, *Product launch*, *Charity gala*), classifies category, cultural context, and key needs for the target city, and dispatches four Workhorse assignments.
2. **Workhorse (`src/agents/workhorse.ts`)**: Executes **Schedule**, **Budget**, **Checklist**, and **Recommendations** concurrently via `Promise.all`, returning strict Zod-validated JSON (with 1 automatic JSON retry). Never fabricates URLs, phone numbers, or ratings; Google Maps links are generated deterministically from `name + location`.
3. **Devil's Advocate (`src/agents/devilsAdvocate.ts`)**: Combines **deterministic validators** (`src/lib/validators.ts`) with an **LLM critique**:
   - Budget percentages sum to `100%` and amounts sum to total budget.
   - No overlapping schedule blocks and valid 24-hour `HH:MM` times (`endTime > startTime`).
   - Checklist due dates are between today and the event date.
   - Per-guest budget fits event-type bounds (with a generic fallback range for custom events).
   - Recommendations contain no fabricated URLs or phone numbers, do not exceed their budget share, include required categories, and match the target location.
   - Rejects flawed output and loops targeted feedback back to Workhorse for up to **3 revision rounds**.

### Resilient Fallback ("Offline Smart Mode")

If `GEMINI_API_KEY` is missing, placeholder, or fails after one retry, `createResilientProvider` (`src/lib/llm.ts`) logs the server-side error and automatically switches to **Offline Smart Mode** (`src/lib/offlinePlanner.ts`), using generic global templates and extra built-in knowledge for India while still running the full Mastermind → Workhorse → Devil's Advocate verification loop.

## Pages

- **`/` (Home)**: Hero, 3-agent preview, popular global event ideas, and quick-start links.
- **`/planner`**: Free-text event type + suggestion chips, optional location & preferences, live animated 3-node pipeline, and tabbed results (`Schedule | Budget | Checklist | Recommendations`) with `localStorage` save, PDF print, and `.ics` calendar export.
- **`/explore`**: Browse venue and vendor ideas by city worldwide and category filters, with Google Maps links and planner deep-links.
- **`/plans`**: Manage saved browser plans (`localStorage`), reopen full visualizations, export JSON/ICS/PDF, or delete.
- **`/how-it-works`**: Visual architecture diagram, deterministic validator checklist, and stack overview.

## Setup Steps

```bash
npm install
cp .env.example .env.local
# Set GEMINI_API_KEY in .env.local
npm run dev
```

Run tests, typecheck, and production build:

```bash
npm test
npm run typecheck
npm run build
```

## Environment Variables

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `GEMINI_API_KEY` | Optional* | — | Google Gemini API key (*Offline Smart Mode activates automatically if missing or failing) |
| `GEMINI_MODEL` | No | `gemini-2.5-flash` | Gemini model identifier |
| `PORT` | No | `3000` | Server port (set automatically by Render / Cloud Run) |

## Deploy Steps

### Render (Docker)

1. Push the repository to GitHub.
2. Create a **New Web Service** on Render using **Docker** (`Dockerfile`).
3. Set `GEMINI_API_KEY` in Environment Variables and set Health Check Path to `/api/health`.

### Google Cloud Run

```bash
gcloud run deploy event-manager-ai \
  --source . \
  --platform managed \
  --region asia-south1 \
  --allow-unauthenticated \
  --set-env-vars GEMINI_API_KEY=your_actual_gemini_api_key
```
