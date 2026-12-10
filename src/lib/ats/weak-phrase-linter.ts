/**
 * Deterministic inline weak-phrase linter for resume bullets & summary prose.
 * Zero network calls, zero AI dependency.
 */

import { stripInlineMarkers } from '@/lib/validation/sanitize';

export type LintCategory =
  | 'passive-voice'
  | 'weak-phrase'
  | 'cliche'
  | 'first-person'
  | 'too-long'
  | 'no-metric'
  | 'repeated-verb';

export type LintSeverity = 'warn' | 'info';

export interface LintFinding {
  id: string;
  category: LintCategory;
  severity: LintSeverity;
  matchedText?: string;
  message: string;
  suggestion: string;
}

interface PatternRule {
  category: LintCategory;
  severity: LintSeverity;
  regex: RegExp;
  message: string;
  suggestion: string;
}

const MAX_BULLET_WORDS = 28;

const BULLET_PATTERN_RULES: ReadonlyArray<PatternRule> = [
  {
    category: 'weak-phrase',
    severity: 'warn',
    regex: /\b(responsible for|duties included|tasked with|worked on|helped with|assisted with|involved in|handled)\b/i,
    message: 'Weak opening or duty-based phrasing',
    suggestion: 'Start with a concrete action verb (e.g. Built, Led, Reduced, Designed).',
  },
  {
    category: 'passive-voice',
    severity: 'warn',
    regex: /\b(was|were|been)\s+(responsible|assigned|tasked|managed|developed|created|handled|led|built|used)\b/i,
    message: 'Passive voice weakens ownership',
    suggestion: 'Rewrite in active voice to clarify your direct contribution.',
  },
  {
    category: 'cliche',
    severity: 'warn',
    regex: /\b(hard[- ]?working|team player|go[- ]?getter|detail[- ]?oriented|self[- ]?starter|think outside the box|synergy|results[- ]?driven|fast[- ]?paced|dynamic|proactive|passion(?:ate)? about)\b/i,
    message: 'Generic buzzword or cliché',
    suggestion: 'Replace traits with observable outcomes, tools, or numbers.',
  },
  {
    category: 'first-person',
    severity: 'warn',
    regex: /\b(I|my|me|mine|we|our|ours)\b/,
    message: 'First-person pronoun detected',
    suggestion: 'Omit first-person pronouns ("I", "my", "we") in formal resume copy.',
  },
];

const METRIC_REGEX = /(\d+(?:\.\d+)?%|\$\s?\d+|₹\s?\d+|€\s?\d+|£\s?\d+|\b\d+(?:\.\d+)?x\b|\b\d{1,3}(?:,\d{3})+\b|\b\d+\+?\s*(?:users|customers|clients|engineers|teams?|projects?|requests?|reqs|ms|sec|seconds|mins?|hours?|days|weeks|months|years|tickets|patients|students|accounts|pages|stores|sites)\b|\b\d+\b)/i;

const ACTION_VERB_STOPWORDS = new Set([
  'the',
  'a',
  'an',
  'and',
  'with',
  'for',
  'in',
  'on',
  'to',
  'of',
  'by',
]);

/**
 * Counts clean words after stripping markdown markers.
 */
export function countWords(raw: string): number {
  const clean = stripInlineMarkers(raw).trim();
  if (!clean) return 0;
  return clean.split(/\s+/).filter(Boolean).length;
}

/**
 * Extracts the leading verb token (lowercase) of a bullet, if meaningful.
 */
export function extractStartingVerb(raw: string): string | null {
  const clean = stripInlineMarkers(raw)
    .replace(/^[•\-*]\s*/, '')
    .trim();
  const match = /^([A-Za-z]{3,})\b/.exec(clean);
  if (!match?.[1]) return null;
  const word = match[1].toLowerCase();
  if (ACTION_VERB_STOPWORDS.has(word)) return null;
  return word;
}

/**
 * Lints a single bullet point or sentence deterministically.
 */
export function lintBulletText(
  rawText: string,
  options?: {
    checkMetric?: boolean;
    checkLength?: boolean;
    repeatedVerbCount?: number;
  }
): LintFinding[] {
  const clean = stripInlineMarkers(rawText).trim();
  if (!clean) return [];

  const findings: LintFinding[] = [];
  const checkMetric = options?.checkMetric ?? true;
  const checkLength = options?.checkLength ?? true;

  for (const rule of BULLET_PATTERN_RULES) {
    const match = rule.regex.exec(clean);
    if (match) {
      findings.push({
        id: `lint-${rule.category}`,
        category: rule.category,
        severity: rule.severity,
        matchedText: match[0],
        message: rule.message,
        suggestion: rule.suggestion,
      });
    }
  }

  const wordCount = countWords(clean);
  if (checkLength && wordCount > MAX_BULLET_WORDS) {
    findings.push({
      id: 'lint-too-long',
      category: 'too-long',
      severity: 'warn',
      message: `Bullet is ${wordCount} words (recommended ≤ ${MAX_BULLET_WORDS})`,
      suggestion: 'Trim filler or split into two focused bullets.',
    });
  }

  if (checkMetric && wordCount >= 5 && !METRIC_REGEX.test(clean)) {
    findings.push({
      id: 'lint-no-metric',
      category: 'no-metric',
      severity: 'info',
      message: 'No measurable metric detected',
      suggestion: 'Add scale or outcome if true (e.g. users served, % faster, hours saved).',
    });
  }

  if ((options?.repeatedVerbCount ?? 0) >= 2) {
    const verb = extractStartingVerb(clean);
    if (verb) {
      findings.push({
        id: 'lint-repeated-verb',
        category: 'repeated-verb',
        severity: 'info',
        matchedText: verb,
        message: `Starting verb "${verb}" repeats across bullets`,
        suggestion: 'Vary opening action verbs across entries for stronger readability.',
      });
    }
  }

  return findings;
}

/**
 * Counts how many times each starting verb appears across a list of bullet strings.
 */
export function countStartingVerbs(bullets: string[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const text of bullets) {
    const verb = extractStartingVerb(text);
    if (!verb) continue;
    counts.set(verb, (counts.get(verb) ?? 0) + 1);
  }
  return counts;
}

/**
 * Lints summary text for weak phrasing, clichés, and first-person pronouns.
 */
export function lintSummaryText(rawText: string): LintFinding[] {
  const clean = stripInlineMarkers(rawText).trim();
  if (!clean) return [];

  const findings: LintFinding[] = [];
  for (const rule of BULLET_PATTERN_RULES) {
    if (rule.category === 'passive-voice') continue;
    const match = rule.regex.exec(clean);
    if (match) {
      findings.push({
        id: `lint-summary-${rule.category}`,
        category: rule.category,
        severity: rule.severity,
        matchedText: match[0],
        message: rule.message,
        suggestion: rule.suggestion,
      });
    }
  }

  const words = countWords(clean);
  if (words > 95) {
    findings.push({
      id: 'lint-summary-too-long',
      category: 'too-long',
      severity: 'warn',
      message: `Summary is ${words} words (ideal 30–75 words)`,
      suggestion: 'Tighten to 2–4 concise lines so recruiters scan key impact immediately.',
    });
  }

  return findings;
}
