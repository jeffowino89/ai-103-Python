# AI-103 Journey — 90 Days to Azure AI Engineer

**New: December Studio.** A laptop-first December 2026 roadmap now opens by default, with a short diagnostic, conditional Python/identity acceleration, 31 dated sessions, practical Python labs, artifact notes, backup import/export and an objective-to-evidence review. The original 90-day journey and 60-question bank remain intact. See [the curriculum review](docs/DECEMBER-2026.md) and [Mac lab instructions](labs/december/README.md). Practice points are percentage-based refreshers, not Microsoft's scaled exam score; the Exam Tracker shows self-rated coverage.

A zero-dependency, Apple-style static web app that guides a working engineer through
90 days of preparation for **Microsoft Exam AI-103: Developing AI Apps and Agents on Azure**,
starting from Python foundations and ending at exam day — with a built-in Azure spend tracker
for a $150/month lab budget.

No npm, no build step, no frameworks, no network calls. Plain HTML/CSS/JS.

## Screenshots

| Dark (default) | Light | Day tutorial |
| --- | --- | --- |
| ![Today view, dark](docs/screenshots/today-dark.png) | ![Today view, light](docs/screenshots/today-light.png) | ![Day detail with tutorial](docs/screenshots/day-detail.png) |

## Run it

Either of these works:

```bash
cd ai-103-journey
python3 -m http.server 8000
# then open http://localhost:8000
```

…or simply double-click `index.html` — everything runs from `file://` too.

## What's inside

| View | What it does |
| --- | --- |
| **Today** | Day N of 90 (computed from your start date), animated progress ring, phase badge, streak counter, hours/tasks/readiness chips, today's checklist, resource links, hour logging, a "next up" preview, plus stats and achievements cards. |
| **Roadmap** | All 90 days across 3 phases / 13 weeks. Collapsible weeks and days, per-phase progress bars, domain-tagged chips, animated task checkboxes. |
| **Exam Tracker** | The 5 official AI-103 skill domains with their real skills measured, weighted self-rated coverage ring, and per-skill confidence checkboxes. |
| **Practice** | Full 40-question timed mock (100 min, weighted by official domain shares, practice points to 1000, not an official score) and a 10-question quick drill with instant feedback — attempt history persisted. |
| **Library** | Every resource link from all 90 days, deduplicated by URL, grouped by domain, with live filter and "used in Day N" cross-references. |
| **Azure Lab & Budget** | Monthly spend ring against $150 (green → orange → red at 60%/85%/100%), itemized spend log, recommended free/low-cost service setup, and cost guardrails. |
| **Settings** | Start date, dark/light theme (dark default), JSON export, and full reset. |

## Features beyond the views

- **Day tutorials** — each of the 90 days has a full written tutorial: objectives, sections with syntax-highlighted code, pitfalls, and an exam tie-in (`#/day/N`).
- **Quizzes** — every day ends with a multiple-choice quiz; scores persist and perfect runs get a glow.
- **Notes** — per-day notes with debounced auto-save, searchable from Spotlight.
- **Spotlight search** — `⌘K` / `Ctrl+K` (or `/`) opens a Spotlight-style modal over days, tutorial content, exam skills, your notes, and resources, with full keyboard navigation.
- **Focus timer** — floating pomodoro capsule (25/5, 50/10, or custom) that auto-logs completed work sessions to the current day.
- **Stats & insights** — weekly-hours bar chart, 90-day completion heatmap, hours-by-domain donut, and headline chips on the Today view.
- **Achievements** — 12 Apple Fitness-style badges (streaks, phases, hours, quiz, exam, budget) with one-time unlock toasts and a gallery card.

## How progress is stored

All state lives in your browser's `localStorage` under the key `ai103journey.v1`:

```json
{
  "startDate": "2026-07-21",
  "theme": "dark",
  "doneTasks": { "1": [0, 1, 3] },
  "doneSkills": { "plan-0-1": true },
  "spendEntries": [{ "id": "…", "date": "2026-07-21", "label": "Azure OpenAI tokens", "amount": 3.42 }],
  "hoursLogged": { "1": 2.5 },
  "notes": { "1": "remember to re-activate the venv" },
  "quizResults": { "1": { "score": 4, "total": 4, "at": "2026-07-21T…" } },
  "examAttempts": [{ "at": "…", "mode": "full", "score": 700, "correct": 28, "total": 40 }],
  "achievements": { "quiz-master": "2026-07-21T…" }
}
```

- **Export:** December Studio → *Export progress* (or Settings → *Export JSON*) downloads the full state object.
- **Import:** December Studio → *Import backup* accepts old Journey exports and new backups; it merges original progress while preserving existing notes.
- **Reset:** Settings → *Reset all data* clears localStorage after a confirmation.
- Progress is per-browser/device; the export file is your backup/portable copy.

## Optional: free deploy to Azure Static Web Apps

The app is a perfect fit for the **Azure Static Web Apps Free tier**:

1. Push this folder to a GitHub repo.
2. In the Azure portal: *Create a resource → Static Web App → Free plan*, connect the repo.
3. Set app location to `/` (no API, no build command — leave output location empty or `/`).
4. GitHub Actions deploys automatically; you get an `https://<name>.azurestaticapps.net` URL.

Note: localStorage is per-origin, so progress tracked on `localhost` won't appear on the
deployed URL — use the JSON export to move it over manually.

## Azure cost guardrails (summary)

- Set an **Azure Budget of $150** with alert emails at **$120 and $150**.
- Run everything in **one resource group** (e.g. `rg-ai103-labs`) and delete the group when done.
- Prefer **serverless / pay-per-call SKUs** — never leave provisioned throughput running.
- Use **F0/free tiers** (Search, Vision, Language, Speech) and **mini-class models** for labs.
- Check **Cost Analysis weekly**. Per-unit prices change — always verify on the current pricing pages.

## Files

- `index.html` — app shell, sidebar nav, inline SVG icons, theme boot script
- `styles.css` — full design system (dark default, light theme, reduced-motion support)
- `data.js` — 90-day curriculum, 5 exam domains with skills, Azure setup guidance
- `app.js` — state store, hash router (`#/today`, `#/roadmap`, `#/exam`, `#/practice`, `#/library`, `#/azure`, `#/settings`), renderers
- `day.js` — day detail view: tutorial, quiz, notes (`#/day/N`)
- `practice.js` — practice exam + quick drill (`#/practice`)
- `search.js` — Spotlight search modal (⌘K)
- `timer.js` — floating focus timer with auto hour logging
- `stats.js` — Today-view stats & insights (bars, heatmap, donut)
- `achievements.js` — badge evaluation, celebration toasts, gallery card
- `library.js` — resource library (`#/library`)
- `content/week-01.js` … `week-13.js` — the 90 day tutorials
- `content/exam-bank.js` — 60-question practice bank
- `scripts/` — content validator and smoke tests (`node scripts/<name>.js`)

*Built for Exam AI-103 · Skills measured as of April 16, 2026.*
