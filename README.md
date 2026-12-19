![BriefReady Logo](public/logo-full.png)

# BriefReady

Paste a vague client request. Get an honest brief.

BriefReady reviews one client message and separates every point into **Confirmed** (stated, with the exact
quoted words), **Unclear** (mentioned, but too vague to build from) and **Missing** (an important decision the
request never settles). It then generates an editable draft brief, a deliverables checklist and up to seven
prioritised questions to send back.

The one rule the whole build obeys: **no quote, no Confirmed.** If the client did not say it, it is labelled
Unclear or Missing and shown as "To be confirmed" - never presented as a fact.

## Live Demo & Round 3 Status

- **Live URL:** https://briefready-ochre.vercel.app/ (static Vite PWA, zero login required, installable offline)
- **Repository:** https://github.com/samarth5310/CodeEncoders-BriefReady.git
- **Round 3 Status:** CodeEncoders India 2026 — Full intake-to-proposal lifecycle implemented with deterministic TypeScript engines, zero backend, zero login, and zero paid APIs.

### Round 3 Major Improvements

1. **Close the Loop — Import Client Answers** (`src/engine/reply.ts`): Paste a client's reply on **Review** or **Ask Client** to match open `Unclear`/`Missing` items, preview a merged diff with per-update accept/reject checkboxes, apply exact quotes (`from reply`), merge multiple replies without wiping earlier ones, handle negations/withdrawals (`"no"`, `"drop"`, `"too much for now"`), undo the last reply, and update the Readiness Score live.
2. **Thread + Contradiction Engine** (`src/engine/thread.ts`): Paste a full multi-message WhatsApp thread to build versioned snapshots (`v1..vN`), track scope changes and withdrawals (removing dropped pages/features and dependent items like `Online payment` when `Online ordering` is withdrawn), chain contradictions per category with speakers & timestamps, cap status/risk at `Needs Clarification` / `Medium` while HIGH contradictions remain, and emit deduped `P0` questions in **Ask Client**.
3. **Quote-Ready Scope-Locked Proposal PDF + Zero-Backend Shareable Snapshot Link** (`src/engine/proposal.ts`, `src/engine/exportProposalPdf.tsx`, `src/engine/snapshot.ts`, `src/pages/SnapshotPage.tsx`, `src/ui/ProposalPreviewModal.tsx`):
   - **Scope-Locked Proposal PDF & Preview Modal:** Confirmed-only scope & commercial terms, explicit bordered **Out-of-Scope Lock** clause listing every `Unclear`/`Missing` item, optional freelancer/studio header with logo upload (`<= 200 KB`, stored in `briefready_profile`), content-signature versioning (`v1, v2...` — EN/HI/KN of the same proposal share the same version), Client Sign-Off block (`Name / Date / Approved`), and full EN/HI/KN rendering.
   - **Zero-Backend Snapshot Link (`#s=...`):** Compresses read-only brief, readiness, studio header, out-of-scope lock, and open questions into the URL hash via native `CompressionStream('gzip')` (with plain UTF-8 fallback, zero extra deps), shows the selectable URL + char count + `"Copied ✓"` + real `wa.me` anchor + `> 1800` char warning, and opens read-only in any browser (including incognito) with EN/HI/KN switch without touching local history.

## Team Axovent

- **Samarth Kulkarni (Team Lead)** — Product + Logic Lead (extraction & vague-term engine, citation enforcement, brief/checklist/question generators, architecture, documentation)
- **Nagaraj Kamatagi** — Full-Stack UI + QA Lead (interface & editing experience, responsive layout, testing, usability checks, Vercel deployment)

## Completed Features

- **Paste + Analyse** (`NewBriefPage.tsx`): Paste up to 5000 characters, use 4 sample prompt chips, or launch 3 one-click Demo requests (`DEMO_REQUESTS`).
- **Deterministic Extraction & Future-Scope Guard** (`src/engine/`): Separates points into **Confirmed** (with exact substring quote), **Unclear** (vague terms, comparisons like `"like WhatsApp"`, relative dates like `"by tomorrow"`, future wishes like `"mobile app later"`), and **Missing** (checklist decisions). Also normalises budgets to `₹50,000` and extracts `Location`, `Technical` (`domain and hosting`), and `Content` (`photos of my cakes`).
- **Citation Validator** (`enforceCitations()`): Downgrades any non-Missing point without an exact substring quote to Missing.
- **Interactive Review & Inline Quote Highlighting** (`ReviewPage.tsx`, `PointCard.tsx`): Highlights exact quoted spans right inside the original message (Confirmed green, Unclear amber, Red flag red; click to jump to the card). Edit, relabel (with quote validation and clause picker), delete, or add points; live **Weighted Evidence-Based Readiness Score** (0–100 with Critical-gap and HIGH-contradiction overrides), **Scope Creep Risk** (`Low` / `Medium` / `High`), and **Red Flag Detector**.
- **Brief, Checklist & Out-of-Scope Lock** (`BriefPage.tsx`, `ProposalPreviewModal.tsx`): Editable brief, `INCLUDED` checklist covering all Confirmed items, `"Not Included Until Confirmed"` list covering both Missing and Unclear points, Scope-Locked Proposal preview & PDF, and shareable `#s=` Snapshot link.
- **Ask Client & WhatsApp (`wa.me`)** (`AskClientPage.tsx`): Top 5 P0/P1/P2 prioritised questions (including deduped conflict questions from multi-turn threads) formatted for WhatsApp and Email with `+91` Indian mobile validation, direct `wa.me` send link, and honest **Share Brief PDF** flow.
- **Multi-Language Output (`en` / `hi` / `kn`)** (`src/i18n/brief.ts`): Switch Brief, Proposal PDF, Proposal Preview, Snapshot view, and WhatsApp/Email output between **English**, **हिन्दी**, and **ಕನ್ನಡ** using a curated deterministic dictionary while keeping original client quotes, names, `₹` amounts, and dates verbatim.
- **Branded PDF Exports** (`src/engine/exportPdf.tsx`, `src/engine/exportProposalPdf.tsx`, `PrintReport.tsx`): Lazy-loaded `@react-pdf/renderer` A4 PDFs with bundled Noto Sans Devanagari & Kannada fonts and embedded logo mark.
- **PWA Offline Support & JSON Workspace Backup** (`public/manifest.webmanifest`, `public/sw.js`, `src/engine/backup.ts`, `HistoryPage.tsx`): Installable as a standalone app on Android/iOS/desktop with offline asset caching, plus one-click `.json` Export / Import backup for `briefready_history` + `briefready_profile`.
- **Core UX Polish** (`Toast.tsx`, `ThemeToggle.tsx`, `NewBriefPage.tsx`): Unified bottom-right toast notifications, `Ctrl+Enter` to analyse, `Esc` to close modals, client-side privacy trust strip on snapshots, and light/dark mode.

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
  manifest.webmanifest     PWA install manifest
  sw.js                    offline-ready service worker (network-first nav, cache-first assets)
  fonts/                   NotoSansDevanagari & NotoSansKannada (Regular/Bold TTF)
src/
  main.tsx  App.tsx        state-driven pages, #s= snapshot routing, masthead, What's new panel, footer, SW registration
  types.ts                 Label, ReviewPoint, Analysis (with quoteSource)
  i18n/
    brief.ts               curated en / hi / kn dictionary, reasons, questions, proposal & snapshot strings
  engine/
    normalize.ts           clause splitting, quote lookup, span masking
    extractors.ts          deliverables, pages, features, negations, future wishes, dates, budgets, approver, location, domain/hosting
    vagueTerms.ts          vague-term dictionary + scanner
    checklist.ts           standard decisions and P0/P1/P2 priority order
    classify.ts            analyse(), enforceCitations(), relabel guard
    generate.ts            generateBrief / generateChecklistGroups / generateQuestions
    insights.ts            calculateReadiness(), scopeRisk(), detectRedFlags(), WhatsApp/Email ask-back, contradiction P0 questions
    reply.ts               importClientReply(), applySelectedReplyUpdates() (Close the Loop)
    thread.ts              parseThread(), analyseThread(), contradiction chaining & withdrawals
    proposal.ts            buildProposalData(), proposalContentSignature(), PROFILE_STORAGE_KEY
    snapshot.ts            buildSnapshotPayload(), encodeSnapshot(), decodeSnapshot() (gzip + plain fallback)
    backup.ts              buildWorkspaceBackup(), parseWorkspaceBackup() (.json export/import)
    exportPdf.tsx          @react-pdf/renderer branded Brief PDF (lazy-loaded)
    exportProposalPdf.tsx  @react-pdf/renderer Scope-Locked Proposal PDF (lazy-loaded)
    __tests__/             analyse, insights, reply, thread, proposalSnapshot, acceptanceRound3, backup tests
  components/
    PrintReport.tsx        print-only fallback report
    __tests__/             render.test.ts (22 tests)
  pages/
    NewBriefPage.tsx  ReviewPage.tsx  BriefPage.tsx  AskClientPage.tsx  HistoryPage.tsx  SnapshotPage.tsx
  ui/
    BrandLogo.tsx  Button.tsx  Card.tsx  PointCard.tsx  ProposalPreviewModal.tsx  ScoreRing.tsx  Stepper.tsx  ThemeToggle.tsx  Toast.tsx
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

The Vitest suite (**124/124 passing tests** across 8 test files) asserts these outcomes, checks that every Confirmed and Unclear quote is an exact substring of its input, verifies Close-the-Loop preview/merge/negation, Thread withdrawals & contradiction chains, Proposal scope lock, Snapshot gzip/plain round-trips & large-payload safety, JSON backup export/import, weighted readiness scores (`17 / 26 / 45`), and `en`/`hi`/`kn` PDF generation.

## Deploy

Static site, no server code, no environment variables.

- **Vercel** - import the repository, framework preset **Vite**, build command `npm run build`, output
  directory `dist`.
- **Netlify** - build command `npm run build`, publish directory `dist`.

## Out of scope (deliberately)

No backend, database, login, API key or paid API. No CRM, invoicing, payments, messaging, price/quote
generation or contracts. Everything runs in the browser; only the last 5 briefs (`briefready_history`),
theme preference (`briefready_theme`), and optional studio header (`briefready_profile`) are stored in `localStorage`.
