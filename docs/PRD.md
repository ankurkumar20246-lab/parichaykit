# Product Requirements Document (PRD): ResumeForge

## 1. Overview
**ResumeForge** is a local-first, privacy-preserving, mobile-first web application that enables job seekers across all professions and experience levels to create ATS-friendly resumes, upgrade legacy resumes, and tailor applications to specific job descriptions at **$0 cost** with **no account or signup required**.

The application runs 100% locally in the browser using IndexedDB (`dexie`), deterministic rule-based parsing and ATS diagnostics, client-side PDF/DOCX generation, and clean adapter abstractions that allow effortless deployment to public hosting (such as Vercel + Upstash Redis) without refactoring core code.

---

## 2. Core Principles
1. **Zero-Cost & Offline-First Default:** Runs via `npm run dev` with zero `.env` keys. Every core workflow—creating, editing, scoring, importing, and exporting—functions offline in the browser.
2. **Privacy by Architecture:** No signup, no authentication, no tracking cookies. Uploaded documents are parsed inside browser memory. Resumes live in IndexedDB (`Your data stays on your device`), with one-click JSON backup/restore and one-click complete data wipe.
3. **Calm Editorial Stationery Aesthetic:** Warm paper tones, `Source Serif 4` headings, `Plus Jakarta Sans` UI typography, `JetBrains Mono` diagnostic views, crisp 1px borders, restrained `#1E4D40` forest green accent, and strict avoidance of automated hype labels ("AI" never appears in UI copy), gradients, glows, or novelty icons.
4. **Honesty Guardrail:** Tailoring suggestions and bullet rewrites never fabricate metrics or unverified skills; users are prompted inline for missing numbers and reminded to add keywords only if true.
5. **Global & Inclusive:** 16 profession presets, 6 regional formatting norms (India, US/Canada, UK, Europe, Middle East, Australia), and day-one `next-intl` internationalization (`en` in Phase 1, `hi` + `Noto Sans Devanagari` + RTL CSS logical properties in Phase 4).

---

## 3. Target User Flows
1. **Landing (`/[locale]`):** Choose one of four entry paths:
   - *Build from scratch* (creates a structured resume immediately)
   - *Upload my old resume* (PDF / DOCX client-side import)
   - *Tailor to a job* (paste job description & target role)
   - *Import from LinkedIn* (paste profile text)
2. **Guided 4-Step Workflow:**
   - **Choose template** -> **Fill details** -> **Check score** -> **Download (PDF / DOCX)**
3. **My Resumes (`/[locale]/resumes`):** Manage local Master Profiles and tailored resumes, duplicate, load realistic sample resumes, export/import `.json` backups, or wipe all local data.
4. **Builder (`/[locale]/builder/[id]`):** Split-screen desktop editor + live print-scaled preview (with dashed *"Page 1 ends here"* guide), mobile quick Preview toggle & sticky bottom bar (`>= 44px` touch targets), drag-and-drop sections and entries, undo/redo (`Ctrl+Z` / `Ctrl+Y`), and restricted ATS-safe formatting (bullets, bold, italics).

---

## 4. Phased Delivery Plan

### Phase 1 — Foundation & Core Builder
- Next.js App Router, TypeScript strict mode, Tailwind CSS, restyled shadcn/ui primitives, `next-intl` (`app/[locale]/...` with `en.json`).
- Complete editorial light/dark design tokens and CSS logical properties.
- Dexie IndexedDB schema, Zustand + `zundo` undo/redo state, React Hook Form + Zod validation helpers.
- Landing page, My Resumes page (with JSON export/import & data wipe), Template Gallery, and full Builder UI covering all 15 resume section types, drag-and-drop section/entry reordering, region/paper/typography customization, and live A4/Letter page-break preview.
- 5 core composable ATS-safe templates.
- Client-side Print-CSS PDF export (`@media print`, `@page`) and client-side `.docx` generation via `docx`.

### Phase 2 — Import & Deterministic Diagnostics
- Client-side PDF (`pdfjs-dist` X/Y coordinate line reconstruction), DOCX (`mammoth`), and lazy-loaded OCR (`tesseract.js`) parsing with side-by-side verification UI.
- Deterministic ATS & Health Score engine with synonym/alias dictionary (`JS <-> JavaScript`, `K8s <-> Kubernetes`, etc.).
- Resume Health Checklist with one-click *"Fix it"* field focus jumps.
- *"See What the Robot Sees"* plain-text extraction inspector with parser hazard warnings.
- Inline Weak-Phrase Linter (passive voice, cliches, repeated starting verbs, unquantified bullets, first-person pronouns, >28 word bullets).
- Vitest unit tests for scoring, synonym matching, linting, and parser heuristics.

### Phase 3 — Tailoring & Smart Suggestions
- Job Description Matcher (50% Must-have, 20% Nice-to-have, 15% Completeness, 15% Formatting) with Accept/Reject cards.
- Per-section Suggestions panel (skills chips, summary starters, certifications, bullet templates, missing-section prompts).
- Bullet Rewriter with missing-metric inline prompts.
- Provider-agnostic optional writing-model adapter (`src/lib/llm/`) supporting Google Gemini Free Tier, local Ollama, OpenAI-compatible endpoints, and browser-only BYOK with strict Zod validation and silent fallback to Tier 1 deterministic logic.
- All 16 Domain Presets and all 6 Region Formats.

### Phase 4 — Templates Scale, Guided Modes & Multilingual
- Expand composable template engine to 32+ templates across 10 categories with gallery filters.
- Fresher / Student guided Q&A builder mode.
- Career-Change guided mode (transferable skills, hybrid template recommendation, bridging summary).
- Hindi (`hi.json`) translation, `Noto Sans Devanagari` PDF print verification, and RTL CSS logical property validation.

### Phase 5 — Career Suite, Polish & Deploy Readiness
- Master Profile -> Tailored Resume spawning workflow.
- Application Tracker (Kanban + List view) with `.ics` calendar reminder export.
- Cover Letter Generator (Direct / Formal / Warm tones, PDF/DOCX export).
- LinkedIn profile text helper (Headline & About suggestions).
- Version History with auto-snapshots, side-by-side diff, restore, and Score History SVG/Recharts chart.
- Shareable Resume Link + QR code backed by `src/lib/adapters/share-store.ts` (local dev file/store -> Upstash Redis) and `src/lib/adapters/ratelimit.ts`.
- Interview Prep add-on, PWA offline setup, ATS Guide / Privacy / Help pages, Playwright E2E smoke tests, and deployment README.

---

## 5. Non-Functional Requirements
- **Type Safety:** Strict TypeScript (`npx tsc --noEmit` must pass with 0 errors at every phase gate).
- **Security:** Strict sanitization of inline formatting (bold/italic/bullets only), file MIME/size validation on uploads, CSP headers, and rate limiting on public API routes.
- **Accessibility:** WCAG 2.2 AA contrast, full keyboard navigation, `>= 44px` touch targets on mobile, clear focus rings, and semantic HTML landmarks.
- **Performance:** Code-split heavy client libraries (`pdfjs-dist`, `tesseract.js`, `docx`) so initial routes load fast.
