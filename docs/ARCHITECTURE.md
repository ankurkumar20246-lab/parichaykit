# ResumeForge Architecture & Design System

## 1. Architectural Overview
ResumeForge is built on **Next.js (App Router)** with a **local-first, adapter-driven** architecture:
- **Client State & Persistence:** Active edits live in a **Zustand** store wrapped with **`zundo`** (`temporal` middleware) for instant `Ctrl+Z` / `Ctrl+Y` undo/redo, continuously persisted via debounced writes to **IndexedDB** through **Dexie** (`dexie` + `dexie-react-hooks`).
- **Deterministic Core (Tier 1):** All ATS scoring, weak-phrase linting, synonym resolution, region rules, domain presets, and template rendering execute synchronously or in-browser with zero network calls and zero API keys.
- **Optional Adapters (Tier 2 & Cloud):** External services—such as optional writing-model endpoints (`src/lib/llm/`), rate limiting (`src/lib/adapters/ratelimit.ts`), ephemeral share storage (`src/lib/adapters/share-store.ts`), and optional server PDF rendering—sit behind typed interfaces that default to local zero-cost implementations and switch automatically when environment variables are supplied.
- **Composable Templates:** Templates are defined declaratively as `TemplateConfig` JSON objects rendered by a compact set of React layout engines and matched `.docx` builders, preventing code duplication across 32+ designs.

---

## 2. Complete Folder Structure

```text
resumeforge/
├── docs/
│   ├── PRD.md                        # Product requirements & phased roadmap
│   └── ARCHITECTURE.md               # Architecture, folder layout & CSS design tokens
├── messages/
│   ├── en.json                       # English UI copy (Phase 1)
│   └── hi.json                       # Hindi UI copy (Phase 4)
├── public/
│   ├── icons/                        # PWA icons & manifest assets (Phase 5)
│   └── manifest.webmanifest          # PWA manifest (Phase 5)
├── src/
│   ├── app/
│   │   ├── globals.css               # Tailwind v4 + exact editorial CSS tokens + @media print rules
│   │   ├── layout.tsx                # Root shell metadata & font variables
│   │   └── [locale]/
│   │       ├── layout.tsx            # next-intl provider, theme provider, navbar, mobile sticky bar
│   │       ├── page.tsx              # Landing page (4 entry paths + workflow overview)
│   │       ├── resumes/page.tsx      # My Resumes library, JSON backup/import, sample loader, data wipe
│   │       ├── templates/page.tsx    # Template Gallery with category filters & live thumbnails
│   │       ├── builder/[id]/page.tsx # Split-screen Resume Builder + live A4/Letter preview + exports
│   │       ├── upload/page.tsx       # Client-side PDF/DOCX/OCR upload & parser review (Phase 2)
│   │       ├── job-match/page.tsx    # JD matcher & keyword tailoring (Phase 3)
│   │       ├── cover-letter/page.tsx # Cover letter editor & export (Phase 5)
│   │       ├── tracker/page.tsx      # Application Tracker Kanban/List + .ics export (Phase 5)
│   │       ├── guide/page.tsx        # ATS Guide (Phase 5 / Phase 1 starter)
│   │       ├── privacy/page.tsx      # Plain-language local-first privacy policy
│   │       ├── help/page.tsx         # FAQ & keyboard shortcuts
│   │       └── s/[token]/page.tsx    # Public shared resume view (Phase 5)
│   ├── components/
│   │   ├── ui/                       # Restyled shadcn-style primitives (Button, Input, Card, Dialog, Badge, Tabs, Select, Switch, Toast)
│   │   ├── layout/                   # SiteHeader, MobileBottomNav, ThemeToggle, LocaleSwitcher, PrivacyNotice
│   │   ├── builder/                  # EditorShell, SectionList (dnd-kit), SectionForms (15 sections), FormattingPanel, RichInlineInput, PreviewPane, PageBreakOverlay
│   │   ├── templates/                # Composable React layout engines + template thumbnail cards + registry
│   │   ├── diagnostics/              # AtsScoreCard, HealthChecklist, RobotView, WeakPhraseHighlight (Phase 2)
│   │   └── resumes/                  # ResumeCard, BackupControls, CreateResumeDialog, SamplePicker
│   ├── lib/
│   │   ├── db/
│   │   │   └── dexie.ts              # IndexedDB tables: resumes, versions, applications, coverLetters
│   │   ├── store/
│   │   │   └── useResumeStore.ts     # Zustand + zundo temporal undo/redo + Dexie sync
│   │   ├── templates/
│   │   │   ├── registry.ts           # Declarative TemplateConfig definitions (5 in Phase 1 -> 32+ in Phase 4)
│   │   │   └── engines.tsx           # Composable ATS-safe layout renderers
│   │   ├── export/
│   │   │   ├── print-pdf.ts          # Dynamic @page size sync & browser print trigger
│   │   │   └── docx-exporter.ts      # Client-side .docx generation via `docx`
│   │   ├── presets/
│   │   │   ├── regions.ts            # India, US/Canada, UK, EU, Middle East, Australia formatting defaults
│   │   │   └── samples.ts            # Realistic starter & profession sample resumes
│   │   ├── validation/
│   │   │   ├── resume-schema.ts      # Zod validation for ResumeDocument & JSON backup import
│   │   │   └── sanitize.ts           # Strict inline formatting sanitizer (bold, italic, plain text)
│   │   ├── ats/                      # Deterministic scoring, synonyms, weak-phrase linter (Phase 2)
│   │   ├── parsers/                  # Client-side pdfjs-dist, mammoth, tesseract.js (Phase 2)
│   │   ├── llm/                      # Optional provider-agnostic adapter: Gemini / Ollama / OpenAI / BYOK (Phase 3)
│   │   └── adapters/
│   │       ├── ratelimit.ts          # In-memory Map locally -> @upstash/ratelimit when configured
│   │       └── share-store.ts        # Local JSON dev store -> Upstash Redis when configured
│   ├── i18n/
│   │   ├── routing.ts                # Supported locales (`en`, `hi`), defaultLocale, navigation helpers
│   │   └── request.ts                # next-intl server message loader
│   ├── middleware.ts                 # next-intl locale routing middleware
│   └── types/
│       └── resume.ts                 # Strict TypeScript domain contracts
├── tests/
│   ├── unit/                         # Vitest unit tests (Phase 2+)
│   └── e2e/                          # Playwright smoke tests (Phase 5)
├── .env.example                      # Optional adapter env vars (none required locally)
├── next.config.ts                    # Next.js + next-intl plugin + CSP security headers
├── package.json                      # Cross-platform scripts & dependencies
└── tsconfig.json                     # Strict TypeScript configuration
```

---

## 3. Visual Design System & CSS Tokens

ResumeForge follows a Swiss editorial stationery aesthetic. All layout spacing and alignment use CSS logical properties (`ms-*`, `me-*`, `ps-*`, `pe-*`, `start`, `end`) for RTL readiness.

### Color Palette Tokens
```css
:root {
  /* Light Mode (Default) */
  --rf-canvas: #FAF9F6;
  --rf-surface: #FFFFFF;
  --rf-surface-subtle: #F4F2ED;
  --rf-border: #E5E2DC;
  --rf-border-strong: #D0CBC1;

  --rf-ink: #1C1917;
  --rf-ink-muted: #57534E;
  --rf-ink-faint: #78716C;

  --rf-accent: #1E4D40;
  --rf-accent-hover: #163A30;
  --rf-accent-ink: #FAF9F6;
  --rf-accent-tint: #ECF2EF;

  --rf-pass: #2E6B4E;
  --rf-pass-bg: #EEF5F1;
  --rf-warn: #A16207;
  --rf-warn-bg: #FEF7E8;
  --rf-fail: #B91C1C;
  --rf-fail-bg: #FDF0F0;
}

.dark {
  /* Dark Mode (Optional Toggle) */
  --rf-canvas: #161513;
  --rf-surface: #1F1E1B;
  --rf-surface-subtle: #282622;
  --rf-border: #2E2C28;
  --rf-border-strong: #403D37;

  --rf-ink: #F5F3EF;
  --rf-ink-muted: #B8B2A8;
  --rf-ink-faint: #8C867D;

  --rf-accent: #276654;
  --rf-accent-hover: #1E4D40;
  --rf-accent-ink: #FAF9F6;
  --rf-accent-tint: #1A2D27;

  --rf-pass: #53A57D;
  --rf-pass-bg: #172B22;
  --rf-warn: #D99B26;
  --rf-warn-bg: #2C2314;
  --rf-fail: #E06C6C;
  --rf-fail-bg: #2F1919;
}
```

### Typography & Strict Rules
- **Headings:** `Source Serif 4` (local `@fontsource-variable/source-serif-4` so offline builds & PWA never rely on external CDNs)
- **UI Body:** `Plus Jakarta Sans` (`@fontsource-variable/plus-jakarta-sans`)
- **Diagnostics / Code / Robot View:** `JetBrains Mono` (`@fontsource/jetbrains-mono`)
- **Hindi / Devanagari Resume Support:** `Noto Sans Devanagari` (`@fontsource/noto-sans-devanagari`)
- **Forbidden Elements:** Zero gradients, zero glassmorphism (`backdrop-blur`), zero glowing shadows, zero sparkle/wand icons, zero purple/blue SaaS palettes, and zero occurrences of the word "AI" in user-facing text.

---

## 4. Print & Export Architecture
1. **Live Visual Page-Break Guide:**
   - The preview sheet scales proportionally to true physical page dimensions (`A4: 210mm x 297mm`, `Letter: 8.5in x 11in` at 96 DPI: `794px x 1123px` for A4, `816px x 1056px` for Letter).
   - A non-printable visual dashed rule sits at `100%` of Page 1 height labeled `"Page 1 ends here"`, helping candidates keep 1-page resumes clean without guesswork.
2. **Primary PDF Export (`@media print`):**
   - When printing, the app injects/updates a dynamic `@page { size: A4; margin: 0; }` (or `letter`) style rule matching the resume's chosen paper size, hides all editor chrome, and renders the exact resume DOM at `1:1` physical millimeter scale with selectable text and embedded local fonts.
3. **Client-Side DOCX Export (`docx` package):**
   - Converts `ResumeDocument` sections in order into semantic Word paragraphs (`HeadingLevel.HEADING_1`, `HeadingLevel.HEADING_2`, bullet paragraphs, and inline bold/italic `TextRun` segments) with single-column ATS-safe tables/tabs and downloads directly via browser Blob API.

---

## 5. Local-to-Cloud Adapter Strategy
| Concern | Local Default ($0, Zero Env Vars) | Hosted Production (Optional Env Vars) |
| --- | --- | --- |
| Resume & Profile Storage | Browser IndexedDB via Dexie | Same (privacy-first client storage) + JSON backup |
| Writing Suggestions | Tier 1 deterministic rules & dictionaries | Optional Gemini / Ollama / OpenAI / BYOK adapter |
| Rate Limiting (`src/lib/adapters/ratelimit.ts`) | In-memory sliding window `Map` | Upstash Redis (`UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`) |
| Shared Links (`src/lib/adapters/share-store.ts`) | Local JSON dev store (`.data/shares.json`) | Upstash Redis with TTL & hashed delete token |
| PDF Generation | Browser `@media print` engine | Optional `puppeteer-core` + `@sparticuz/chromium` route |
