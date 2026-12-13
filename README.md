![BriefReady Logo](public/logo-full.png)

# BriefReady

Paste a vague client request. Get an honest brief.

BriefReady reviews one client message and separates every point into **Confirmed** (stated, with the exact
quoted words), **Unclear** (mentioned, but too vague to build from) and **Missing** (an important decision the
request never settles). It then generates an editable draft brief, a deliverables checklist and up to seven
prioritised questions to send back.

The one rule the whole build obeys: **no quote, no Confirmed.** If the client did not say it, it is labelled
Unclear or Missing and shown as "To be confirmed" - never presented as a fact.

## Live Demo & Round 2 Status

- **Live URL:** https://briefready-ochre.vercel.app/ (static Vite build, zero login required)
- **Repository:** https://github.com/samarth5310/CodeEncoders-BriefReady.git
- **Round 2 Status:** CodeEncoders India 2026 — Core workflow implemented end-to-end with deterministic TypeScript rules, zero backend, zero login, and zero paid APIs.

## Team Axovent

- **Samarth Kulkarni (Team Lead)** — Product + Logic Lead (extraction & vague-term engine, citation enforcement, brief/checklist/question generators, architecture, documentation)
- **Nagaraj Kamatagi** — Full-Stack UI + QA Lead (interface & editing experience, responsive layout, testing, usability checks, Vercel deployment)

## Completed Features

- **Paste + Analyse** (`NewBriefPage.tsx`): Paste up to 5000 characters, use 4 sample prompt chips, or launch 3 one-click Demo requests (`DEMO_REQUESTS`).
- **Deterministic Extraction & Future-Scope Guard** (`src/engine/`): Separates points into **Confirmed** (with exact substring quote), **Unclear** (vague terms, comparisons like `"like WhatsApp"`, relative dates like `"by tomorrow"`, future wishes like `"mobile app later"`), and **Missing** (checklist decisions). Also normalises budgets to `₹50,000` and extracts `Location`, `Technical` (`domain and hosting`), and `Content` (`photos of my cakes`).
- **Citation Validator** (`enforceCitations()`): Downgrades any non-Missing point without an exact substring quote to Missing.
- **Interactive Review** (`ReviewPage.tsx`, `PointCard.tsx`): Edit, relabel (with quote validation and clause picker), delete, or add points; live **Weighted Evidence-Based Readiness Score** (0–100 with Critical-gap overrides), **Scope Creep Risk** (`Low` / `Medium` / `High`), critical-decision counter, and **Red Flag Detector**.
- **Brief, Checklist & Out-of-Scope Lock** (`BriefPage.tsx`): Editable brief, deliverables checklist, and `"Not Included Until Confirmed"` list covering both Missing and Unclear points, plus Copy Brief / Copy All.
- **Ask Client & WhatsApp (`wa.me`)** (`AskClientPage.tsx`): Top 5 P0/P1/P2 prioritised questions formatted for WhatsApp and Email with one-click copy, `+91` Indian mobile validation, direct `wa.me` send link, and honest **Share Brief PDF** (Web Share API on mobile, download + attach steps on desktop).
- **Multi-Language Output (`en` / `hi` / `kn`)** (`src/i18n/brief.ts`): Switch PDF and WhatsApp/Email output between **English**, **हिन्दी**, and **ಕನ್ನಡ** using a curated deterministic dictionary while keeping original client quotes untouched.
- **Branded PDF Export** (`src/engine/exportPdf.tsx`, `PrintReport.tsx`): One-click `@react-pdf/renderer` download (`BriefReady-Brief-YYYY-MM-DD.pdf`) supporting **English**, **हिन्दी**, and **ಕನ್ನಡ** with bundled Noto Sans Devanagari & Kannada fonts (`PrintReport.tsx` kept as `@media print` fallback).
- **Local History & Theme** (`HistoryPage.tsx`, `ThemeToggle.tsx`): Last 5 briefs saved in browser `localStorage` (including edits), plus light/dark mode.

## Run

```bash
npm install
npm run dev        # http://localhost:5173
```

```bash
npm run test       # engine test suite (Vitest)
npm run build      # type-check + production build into dist/
npm run preview    # serve the production build locally
```

No environment variables, no API keys, no backend.

## How the rules work

Everything is deterministic TypeScript under `src/engine`. There is no model call anywhere in the product.

1. **Normalise** (`normalize.ts`) - the original string is never mutated: it is the only source of quotes.
   A same-length lowercased copy is used for matching. The text is split into clauses (full stops, commas,
   "and", line breaks) so a phrase can be picked from the request when a point is corrected by hand.
2. **Extract** (`extractors.ts`) - deliverable, pages/screens, features, dates, responsibilities, budget,
   revisions and handover. Each extractor fires only on a real match and copies its quote from the original
   with original casing. Page names are masked before feature extraction, so "Gallery" in a page list is not
   counted again as a feature.
3. **Flag vague terms** (`vagueTerms.ts`) - `modern`, `premium`, `simple`, `quickly`, `ASAP`, `good quality`,
   `low budget`, `etc.` and friends become Unclear points, quoting the word and giving the reason it cannot
   be built from. A vague deadline or budget is dropped when a real date or amount is also stated.
4. **Missing checklist** (`checklist.ts`) - the 8 standard decisions (pages, features, content, deadline,
   budget, revisions, definition of done, technical basics) plus the ones that only apply to a logo, a social
   brief or an app. A decision that already has a Confirmed or Unclear point is skipped; decisions irrelevant
   to the deliverable type are skipped as well.
5. **Citation validator** (`classify.ts`) - `enforceCitations()` runs on every analysis. Any point that is not
   Missing whose quote is empty or not an exact substring of the original request is downgraded to Missing and
   its quote is deleted. A point can never be upgraded without a quote. The same rule guards the UI through
   `quoteProblem()` / `relabelPoint()`.
6. **Generators** (`generate.ts`) - brief, checklist and questions read `ReviewPoint[]` only. They never re-read
   the raw request and never add a fact, so an edited or deleted point cannot reappear in the output. A line
   only lands in "Confirmed from your request" when the point is Confirmed **and** carries a quote.

## Files

```text
public/
  favicon.ico  favicon.svg  logo-mark.png  logo-full.png
  fonts/                   NotoSansDevanagari & NotoSansKannada (Regular/Bold TTF)
src/
  main.tsx  App.tsx        state-driven pages, masthead, What's new panel, footer
  types.ts                 Label, ReviewPoint, Analysis
  i18n/
    brief.ts               curated en / hi / kn dictionary, reasons, and questions
  engine/
    normalize.ts           clause splitting, quote lookup, span masking
    extractors.ts          deliverables, pages, features, future wishes, dates, budgets, location, domain/hosting
    vagueTerms.ts          vague-term dictionary + scanner
    checklist.ts           standard decisions and P0/P1/P2 priority order
    classify.ts            analyse(), enforceCitations(), relabel guard
    generate.ts            generateBrief / generateChecklistGroups / generateQuestions
    insights.ts            calculateReadiness(), scopeRisk(), detectRedFlags(), WhatsApp/Email ask-back
    exportPdf.tsx          @react-pdf/renderer branded A4 PDF generator (lazy-loaded)
    __tests__/             analyse.test.ts (43 tests), insights.test.ts (31 tests)
  components/
    PrintReport.tsx        print-only fallback report
    __tests__/             render.test.ts (22 tests)
  pages/
    NewBriefPage.tsx  ReviewPage.tsx  BriefPage.tsx  AskClientPage.tsx  HistoryPage.tsx
  ui/
    BrandLogo.tsx  Button.tsx  Card.tsx  PointCard.tsx  ScoreRing.tsx  Stepper.tsx  ThemeToggle.tsx
  data/samples.ts          5 test samples, 4 prompt chips, and 3 one-click demo requests
```

## Structure

One page at a time, chosen by React state `page` (`"new" | "review" | "brief" | "ask" | "history"`) in
`src/App.tsx` (no router, so static hosting needs no rewrites). `App.tsx` owns `rawText`, `ReviewPoint[]`,
`briefDraft`, `history`, and the derived score/risk; pages receive them as props and never re-read the raw text.
A top masthead navigation bar switches between all 5 pages, and the 4-step `Stepper` moves between Paste,
Review, Brief and Send.

## Theme (light / dark)

`src/ui/ThemeToggle.tsx` owns the theme: it applies `.dark` to `<html>`, follows your system preference
on first visit, and remembers the choice in `localStorage` under `briefready_theme`. All colours come
from CSS variables in `src/index.css` (black/white/gray invert, label text uses the lighter green,
amber and red shades for dark), so every surface, button and rule follows without a second stylesheet.
Print output stays black on white in both themes.

## Design tokens (`tailwind.config.js`, `src/index.css`)

Colors `navy` (primary black), `accent #DC2626`, `page #F5F5F5`, `surface #FFFFFF`, `line #E5E7EB`,
`ink #000000`, `muted #4B5563`, `ok #15803D`, `warn #92400E`, `bad #B91C1C`; Helvetica Neue first;
type `h1` 60/700, `h2` 24/700, `body` 16/400, `small` 14/400, `lead` 20/400; zero radius, no shadow,
12-column grids, 48px buttons. Buttons, pills, cards and empty states come only from `src/ui`.

## Scoring & Output Rules (`src/engine/insights.ts`)

- **Readiness score**: `round(100 * sum(w_c * s_c) / sum(w_c))`, **aggregated per category** (each category counted once; `s_c` is the mean of `Confirmed = 1.0`, `Unclear = 0.25`, `Missing = 0.0` across points in that category).
  - **Published weight table (`CATEGORY_PRIORITY_LEVEL`):**
    - **Critical (`3`):** `Deliverable`, `Features`, `Budget`
    - **Important (`2`):** `Content`, `Deadline`, `Technical`, `Revisions`, `Approval`, `Pages`, `Definition of done`, `Platform`, `Files`, `Usage`, `Topics`, `Footage`, `Duration`
    - **Optional (`1`):** `Style`, `Location`, `Scope`, `Quality`, `Audience`, `Format`, `Custom`
  - **Critical-gap override:** any Critical Missing → `Not Ready` (`High` risk); any Critical Unclear → `Needs Clarification` (`Medium` risk); else `>= 85` `Ready to quote` (`Low`), `65–84` `Needs Clarification` (`Medium`), `< 65` `Not Ready` (`High`).
  - **Frozen demo scores:** **17 / 26 / 45** (`Demo 1`: `3.75/22 = 17`, `Demo 2`: `4.5/17 = 26`, `Demo 3`: `10/22 = 45`).
- **Scope creep risk**: Derived directly from `calculateReadiness()` (`High` / `Medium` / `Low`), so `"Ready to quote"` never appears with `High` risk.
- **Red flags**: exact phrases (asap, quickly, urgent, cheap, low budget, no budget, unlimited
  revisions, exposure, free, do it fast, as soon as possible), matched case-insensitively and quoted
  from the request. A longer phrase wins over the phrase it contains.
- **Ask-back**: the top 5 open questions in checklist priority order (P0 before quoting, P1 before
  starting, P2 early), for WhatsApp (`+91` `wa.me` link) and for Email.
- **History**: the last 5 analysed briefs in `localStorage` under `briefready_history` (with `DD/MM/YYYY` dates and edit sync), newest first.
- **PDF**: `@react-pdf/renderer` (`src/engine/exportPdf.tsx`) generates a branded, multi-page A4 `.pdf` download directly in the browser in `en`, `hi`, and `kn`, with `PrintReport.tsx` kept as a `@media print` fallback.

## Samples and expected results

| # | Input | Expectation |
|---|-------|-------------|
| 1 | "Build a modern website quickly" | 1 Confirmed (website), 2 Unclear (modern, quickly), 7 Missing |
| 2 | five-page website, contact form, client supplies text and photos, live by 20 January | pages, form, content and date Confirmed; budget, revisions and done Missing |
| 3 | "Make a logo for my bakery, something premium and attractive, low budget" | logo Confirmed; premium/attractive and low budget Unclear; formats, usage, revisions, deadline Missing |
| 4 | "Post daily on Instagram for my shop, good quality reels etc." | good quality and etc. Unclear; duration, filming, approval, topics Missing |
| 5 | "Build an app like WhatsApp but simple, ASAP" | no feature Confirmed from "like WhatsApp"; simple and ASAP Unclear; features, platform and deadline asked |

The Vitest suite (**96/96 passing tests** across `analyse.test.ts`, `insights.test.ts`, and `render.test.ts`) asserts these outcomes, checks that every Confirmed and Unclear quote is an exact substring of its input, checks that no unquoted fact can reach the brief, and verifies weighted readiness scores and `en`/`hi`/`kn` PDF generation.

## Deploy

Static site, no server code, no environment variables.

- **Vercel** - import the repository, framework preset **Vite**, build command `npm run build`, output
  directory `dist`.
- **Netlify** - build command `npm run build`, publish directory `dist`.

## Out of scope (deliberately)

No backend, database, login, API key or paid API. No CRM, invoicing, payments, messaging, price/quote
generation or contracts. Everything runs in the browser; only the last 5 briefs (`briefready_history`)
and theme preference (`briefready_theme`) are stored in `localStorage`.
