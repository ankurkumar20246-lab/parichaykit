import type { AtsFontId, TemplateConfig } from '@/types/resume';

export interface AtsFontOption {
  id: AtsFontId;
  label: string;
  cssFamily: string;
  docxFontName: string;
  category: 'sans' | 'serif' | 'devanagari';
}

export const ATS_FONT_OPTIONS: AtsFontOption[] = [
  {
    id: 'plus-jakarta-sans',
    label: 'Plus Jakarta Sans (Clean Sans)',
    cssFamily: '"Plus Jakarta Sans Variable", "Plus Jakarta Sans", Arial, sans-serif',
    docxFontName: 'Calibri',
    category: 'sans',
  },
  {
    id: 'source-serif-4',
    label: 'Source Serif 4 (Editorial Serif)',
    cssFamily: '"Source Serif 4 Variable", "Source Serif 4", Georgia, serif',
    docxFontName: 'Georgia',
    category: 'serif',
  },
  {
    id: 'inter',
    label: 'Inter / Helvetica Sans',
    cssFamily: '"Inter", "Plus Jakarta Sans Variable", Arial, Helvetica, sans-serif',
    docxFontName: 'Arial',
    category: 'sans',
  },
  {
    id: 'georgia',
    label: 'Georgia (Classic Serif)',
    cssFamily: 'Georgia, "Source Serif 4 Variable", serif',
    docxFontName: 'Georgia',
    category: 'serif',
  },
  {
    id: 'calibri',
    label: 'Calibri (Universal Office)',
    cssFamily: 'Calibri, "Plus Jakarta Sans Variable", Arial, sans-serif',
    docxFontName: 'Calibri',
    category: 'sans',
  },
  {
    id: 'times-new-roman',
    label: 'Times New Roman (Traditional)',
    cssFamily: '"Times New Roman", "Source Serif 4 Variable", Times, serif',
    docxFontName: 'Times New Roman',
    category: 'serif',
  },
  {
    id: 'arial',
    label: 'Arial (Standard Sans)',
    cssFamily: 'Arial, Helvetica, sans-serif',
    docxFontName: 'Arial',
    category: 'sans',
  },
  {
    id: 'noto-sans-devanagari',
    label: 'Noto Sans Devanagari (Hindi / Multilingual)',
    cssFamily: '"Noto Sans Devanagari", "Plus Jakarta Sans Variable", Arial, sans-serif',
    docxFontName: 'Nirmala UI',
    category: 'devanagari',
  },
];

export function getAtsFontOption(id: AtsFontId): AtsFontOption {
  return (
    ATS_FONT_OPTIONS.find((f) => f.id === id) ?? ATS_FONT_OPTIONS[0]!
  );
}

export interface AccentColorOption {
  label: string;
  hex: string;
}

/**
 * Restrained editorial accent swatches — zero neon, zero purple/blue SaaS hues.
 */
export const ACCENT_COLOR_OPTIONS: AccentColorOption[] = [
  { label: 'Forest Ink', hex: '#1E4D40' },
  { label: 'Charcoal', hex: '#1C1917' },
  { label: 'Slate Stone', hex: '#3F4A54' },
  { label: 'Deep Navy Ink', hex: '#1E3A5F' },
  { label: 'Warm Espresso', hex: '#4A3728' },
  { label: 'Oxblood', hex: '#6B2737' },
];

/**
 * Phase 1 Core 5 ATS-Safe Templates.
 * Phase 4 expands this declarative registry to 32+ templates using the same layout engines.
 */
export const PHASE1_TEMPLATES: TemplateConfig[] = [
  {
    id: 'classic-ats',
    name: 'Classic ATS Standard',
    category: 'classic-ats',
    engine: 'classic-single',
    description:
      'Clean single-column chronological layout with horizontal section rules and unambiguous reading order for every major ATS parser.',
    atsScore: 99,
    atsSafe: true,
    recommendedLevels: ['entry', 'mid', 'senior', 'executive'],
    recommendedDomains: ['tech-it', 'finance', 'admin-ops', 'engineering-non-it'],
    defaultAccent: '#1C1917',
    defaultFont: 'calibri',
    headerAlign: 'left',
    sectionDivider: 'line',
    uppercaseHeadings: true,
    compactDensity: false,
  },
  {
    id: 'modern-minimal',
    name: 'Editorial Minimal',
    category: 'modern-minimal',
    engine: 'editorial-rule',
    description:
      'Refined Swiss stationery layout pairing generous whitespace with subtle forest-green accents and crisp typographic hierarchy.',
    atsScore: 98,
    atsSafe: true,
    recommendedLevels: ['mid', 'senior', 'career-change'],
    recommendedDomains: ['design-creative', 'sales-marketing', 'freelance-consulting', 'tech-it'],
    defaultAccent: '#1E4D40',
    defaultFont: 'plus-jakarta-sans',
    headerAlign: 'left',
    sectionDivider: 'left-accent',
    uppercaseHeadings: false,
    compactDensity: false,
  },
  {
    id: 'fresher-academic',
    name: 'Fresher & Campus',
    category: 'fresher-student',
    engine: 'academic-structured',
    description:
      'Structured layout prioritizing education, academic projects, internships, and technical coursework for students and early-career graduates.',
    atsScore: 98,
    atsSafe: true,
    recommendedLevels: ['student', 'entry'],
    recommendedDomains: ['student-fresher', 'tech-it', 'research-academia', 'engineering-non-it'],
    defaultAccent: '#1E3A5F',
    defaultFont: 'plus-jakarta-sans',
    headerAlign: 'left',
    sectionDivider: 'line',
    uppercaseHeadings: true,
    compactDensity: false,
  },
  {
    id: 'executive-serif',
    name: 'Executive Formal',
    category: 'executive',
    engine: 'executive-centered',
    description:
      'Centered header and double-rule section dividers set in editorial serif typography for senior leadership, legal, and advisory roles.',
    atsScore: 97,
    atsSafe: true,
    recommendedLevels: ['senior', 'executive'],
    recommendedDomains: ['finance', 'legal', 'government-psu', 'education'],
    defaultAccent: '#1C1917',
    defaultFont: 'source-serif-4',
    headerAlign: 'center',
    sectionDivider: 'double',
    uppercaseHeadings: true,
    compactDensity: false,
  },
  {
    id: 'technical-compact',
    name: 'Engineering Compact',
    category: 'technical-engineering',
    engine: 'technical-compact',
    description:
      'High-information-density single-column format designed to keep dense engineering projects, skills, and impact metrics on one crisp page.',
    atsScore: 97,
    atsSafe: true,
    recommendedLevels: ['entry', 'mid', 'senior'],
    recommendedDomains: ['tech-it', 'engineering-non-it', 'research-academia'],
    defaultAccent: '#3F4A54',
    defaultFont: 'inter',
    headerAlign: 'split',
    sectionDivider: 'band',
    uppercaseHeadings: true,
    compactDensity: true,
  },
];

export const TEMPLATE_REGISTRY: TemplateConfig[] = PHASE1_TEMPLATES;

export function getTemplateById(id: string): TemplateConfig {
  return (
    TEMPLATE_REGISTRY.find((t) => t.id === id) ?? TEMPLATE_REGISTRY[0]!
  );
}
