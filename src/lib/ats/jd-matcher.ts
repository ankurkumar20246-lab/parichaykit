/**
 * Deterministic Tier-1 Job Description Matcher (100% offline, zero AI dependency).
 * Transparent weighted ATS Match Score (0-100):
 *   50% Must-have keywords (synonym-aware)
 *   20% Nice-to-have keywords (synonym-aware)
 *   15% Section completeness
 *   15% Formatting & ATS readability
 */

import type { ResumeDocument } from '@/types/resume';
import { DOMAIN_PRESET_LIST } from '@/lib/presets/domains';
import {
  SKILL_SYNONYM_GROUPS,
  canonicalizeTerm,
  expandAliases,
  normalizeTerm,
  textContainsTermOrAlias,
} from '@/lib/ats/synonyms';
import { evaluateAtsReadiness } from '@/lib/ats/score-engine';
import { buildRobotView } from '@/lib/ats/robot-view';
import { rewriteBulletDeterministic } from '@/lib/ats/bullet-rewriter';

export interface JdKeywordMatch {
  term: string;
  canonical: string;
  matched: boolean;
  matchedViaAlias?: string;
  priority: 'must-have' | 'nice-to-have';
}

export type TailorActionType =
  | 'add-skill'
  | 'update-summary'
  | 'rewrite-bullet';

export interface TailorSuggestionCard {
  id: string;
  actionType: TailorActionType;
  targetSection: 'skills' | 'summary' | 'experience';
  title: string;
  keyword: string;
  reason: string;
  honestyNote: string;
  proposedText: string;
  targetExperienceId?: string;
  targetBulletId?: string;
  originalBulletText?: string;
}

export interface JdMatchReport {
  overallMatchScore: number;
  weightedBreakdown: {
    mustHaveScore: number; // max 50
    niceToHaveScore: number; // max 20
    completenessScore: number; // max 15
    formattingScore: number; // max 15
  };
  mustHave: JdKeywordMatch[];
  niceToHave: JdKeywordMatch[];
  matchedCount: number;
  missingCount: number;
  suggestions: TailorSuggestionCard[];
}

const KNOWN_CATALOG_TERMS: string[] = (() => {
  const set = new Set<string>();
  for (const group of SKILL_SYNONYM_GROUPS) {
    for (const term of group) {
      if (term.length >= 2) set.add(term);
    }
  }
  for (const preset of DOMAIN_PRESET_LIST) {
    for (const s of [...preset.hardSkills, ...preset.tools]) {
      const cleaned = s.replace(/\s*\(.*?\)\s*/g, '').trim();
      if (cleaned.length >= 2) set.add(cleaned);
    }
  }
  return Array.from(set);
})();

const NICE_TO_HAVE_SECTION_REGEX =
  /(nice to have|preferred|bonus|plus|good to have|desired|ideally|optional)/i;

const MUST_HAVE_SENTENCE_REGEX =
  /(required|must have|minimum|essential|proficient|strong experience|hands-on|expertise in|fluent in)/i;

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function containsCatalogTerm(textLower: string, term: string): boolean {
  const escaped = escapeRegex(term.toLowerCase());
  const rx = new RegExp(`(^|[^a-z0-9+#.])${escaped}(?=$|[^a-z0-9+#])`, 'i');
  return rx.test(textLower);
}

/**
 * Extracts normalized keyword phrases from a pasted Job Description split into must-have vs nice-to-have.
 */
export function extractJdKeywords(
  jobDescription: string,
  jobTitle = ''
): { mustHave: string[]; niceToHave: string[] } {
  const combined = `${jobTitle}\n${jobDescription}`.trim();
  if (!combined) return { mustHave: [], niceToHave: [] };

  const lines = combined
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const mustMap = new Map<string, string>(); // canonical -> display term
  const niceMap = new Map<string, string>();

  let inNiceToHaveBlock = false;

  for (const line of lines) {
    if (NICE_TO_HAVE_SECTION_REGEX.test(line) && line.length < 75) {
      inNiceToHaveBlock = true;
    } else if (
      /^(requirements|qualifications|what you['’]ll bring|responsibilities|must have|skills)/i.test(
        line
      ) &&
      line.length < 75
    ) {
      inNiceToHaveBlock = false;
    }

    const lineLower = line.toLowerCase();
    const isNiceLine =
      inNiceToHaveBlock ||
      (/\b(preferred|bonus|plus|nice to have|desirable)\b/i.test(lineLower) &&
        !MUST_HAVE_SENTENCE_REGEX.test(lineLower));

    // 1. Match against curated cross-domain skill & alias catalog
    for (const term of KNOWN_CATALOG_TERMS) {
      if (containsCatalogTerm(lineLower, term)) {
        const canonical = canonicalizeTerm(term);
        if (isNiceLine) {
          if (!mustMap.has(canonical) && !niceMap.has(canonical)) {
            niceMap.set(canonical, term);
          }
        } else {
          niceMap.delete(canonical);
          if (!mustMap.has(canonical)) {
            mustMap.set(canonical, term);
          }
        }
      }
    }

    // 2. Also pick explicit capitalized/acronym technical tokens (e.g. GraphQL, PyTorch, SAP, OSHA, Epic)
    const specialTokens = line.match(/\b[A-Z][A-Za-z0-9+#./-]{1,22}\b/g) ?? [];
    for (const tok of specialTokens) {
      const norm = normalizeTerm(tok);
      if (
        norm.length < 2 ||
        /^(the|and|for|with|you|your|our|are|will|who|this|that|from|have|experience|skills|team|work|role|years|ability|strong|knowledge)$/.test(
          norm
        )
      ) {
        continue;
      }
      // Keep acronyms (e.g. AWS, SQL, CRM, BLS) or known compound tokens containing digits/uppercase inside
      const isAcronymOrCompound =
        /^[A-Z0-9+#.-]{2,10}$/.test(tok) || /[a-z][A-Z]|[+#/]/.test(tok);
      if (!isAcronymOrCompound) continue;

      const canonical = canonicalizeTerm(tok);
      if (!mustMap.has(canonical) && !niceMap.has(canonical)) {
        if (isNiceLine) niceMap.set(canonical, tok);
        else mustMap.set(canonical, tok);
      }
    }
  }

  // Cap lists cleanly for scannability
  return {
    mustHave: Array.from(mustMap.values()).slice(0, 18),
    niceToHave: Array.from(niceMap.values()).slice(0, 12),
  };
}

function findMatchedAliasInText(
  resumeLower: string,
  term: string
): { matched: boolean; matchedViaAlias?: string } {
  const norm = normalizeTerm(term);
  if (containsCatalogTerm(resumeLower, norm)) {
    return { matched: true };
  }

  for (const alias of expandAliases(term)) {
    if (alias !== norm && textContainsTermOrAlias(resumeLower, alias)) {
      return { matched: true, matchedViaAlias: alias };
    }
  }

  return { matched: false };
}

/**
 * Compares a ResumeDocument against a pasted Job Description deterministically.
 */
export function matchResumeToJobDescription(
  doc: ResumeDocument,
  input: {
    jobTitle?: string;
    company?: string;
    jobDescription: string;
  }
): JdMatchReport {
  const readiness = evaluateAtsReadiness(doc);
  const robot = buildRobotView(doc);
  const resumeLower = robot.plainText.toLowerCase();

  const extracted = extractJdKeywords(input.jobDescription, input.jobTitle);
  const mustHave: JdKeywordMatch[] = extracted.mustHave.map((term) => {
    const res = findMatchedAliasInText(resumeLower, term);
    return {
      term,
      canonical: canonicalizeTerm(term),
      matched: res.matched,
      matchedViaAlias: res.matchedViaAlias,
      priority: 'must-have',
    };
  });

  const niceToHave: JdKeywordMatch[] = extracted.niceToHave.map((term) => {
    const res = findMatchedAliasInText(resumeLower, term);
    return {
      term,
      canonical: canonicalizeTerm(term),
      matched: res.matched,
      matchedViaAlias: res.matchedViaAlias,
      priority: 'nice-to-have',
    };
  });

  const mustMatched = mustHave.filter((k) => k.matched).length;
  const niceMatched = niceToHave.filter((k) => k.matched).length;

  const mustHaveScore =
    mustHave.length > 0
      ? Math.round((mustMatched / mustHave.length) * 50)
      : 0;

  const niceToHaveScore =
    niceToHave.length > 0
      ? Math.round((niceMatched / niceToHave.length) * 20)
      : mustHave.length > 0
        ? Math.round((mustMatched / mustHave.length) * 20)
        : 0;

  const structureItem = readiness.breakdown.find((b) => b.id === 'structure');
  const readabilityItem = readiness.breakdown.find((b) => b.id === 'readability');

  const completenessScore = Math.round(
    ((structureItem?.score ?? 0) / Math.max(1, structureItem?.maxScore ?? 25)) * 15
  );
  const formattingScore = Math.round(
    ((readabilityItem?.score ?? 0) / Math.max(1, readabilityItem?.maxScore ?? 25)) * 15
  );

  const overallMatchScore = Math.max(
    0,
    Math.min(
      100,
      mustHaveScore + niceToHaveScore + completenessScore + formattingScore
    )
  );

  // Build section-wise actionable cards (never fabricate experience)
  const suggestions: TailorSuggestionCard[] = [];
  const missingMust = mustHave.filter((m) => !m.matched);
  const missingNice = niceToHave.filter((m) => !m.matched);
  const topMissing = [...missingMust, ...missingNice];

  // 1. Add missing skills cards
  for (const item of topMissing.slice(0, 6)) {
    suggestions.push({
      id: `sug-skill-${item.canonical}`,
      actionType: 'add-skill',
      targetSection: 'skills',
      title: `Add "${item.term}" to Skills`,
      keyword: item.term,
      reason:
        item.priority === 'must-have'
          ? 'Listed as a core requirement in this job description.'
          : 'Listed as a preferred skill in this job description.',
      honestyNote: 'Add only if true for you.',
      proposedText: item.term,
    });
  }

  // 2. Summary tailoring card if missing top 1-2 keywords and summary exists
  if (missingMust.length > 0) {
    const focusTerms = missingMust.slice(0, 2).map((m) => m.term);
    const currentSummary = doc.content.summary.text.trim();
    const roleLabel = input.jobTitle?.trim() || doc.content.contact.targetTitle || 'this role';
    const proposedSummary = currentSummary
      ? `${currentSummary} Experienced with ${focusTerms.join(' and ')} relevant to ${roleLabel}.`
      : `Results-oriented candidate targeting ${roleLabel}, bringing practical background in ${focusTerms.join(', ')}.`;

    suggestions.push({
      id: 'sug-summary-align',
      actionType: 'update-summary',
      targetSection: 'summary',
      title: `Tailor Summary for ${roleLabel}`,
      keyword: focusTerms.join(', '),
      reason: `Highlights "${focusTerms.join('" and "')}" at the top of your resume.`,
      honestyNote: 'Add only if true for you.',
      proposedText: proposedSummary,
    });
  }

  // 3. Rewrite existing experience bullet card to incorporate a missing must-have keyword
  if (missingMust.length > 0 && doc.content.experience.length > 0) {
    const firstExp = doc.content.experience[0];
    const firstBullet = firstExp?.bullets[0];
    const targetKw = missingMust[0]!.term;

    if (firstExp && firstBullet && firstBullet.text.trim()) {
      const rw = rewriteBulletDeterministic({
        bulletText: firstBullet.text,
        targetKeyword: targetKw,
      });
      const candidateRewrite = rw.variants[0]?.text;
      if (candidateRewrite) {
        suggestions.push({
          id: `sug-bullet-${firstBullet.id}`,
          actionType: 'rewrite-bullet',
          targetSection: 'experience',
          title: `Rewrite bullet in "${firstExp.role || firstExp.company}" to include ${targetKw}`,
          keyword: targetKw,
          reason: 'Connects an existing work bullet to a missing job requirement.',
          honestyNote: 'Accept only if you used this skill in that role, and replace [placeholders] with real numbers.',
          proposedText: candidateRewrite,
          targetExperienceId: firstExp.id,
          targetBulletId: firstBullet.id,
          originalBulletText: firstBullet.text,
        });
      }
    }
  }

  return {
    overallMatchScore,
    weightedBreakdown: {
      mustHaveScore,
      niceToHaveScore,
      completenessScore,
      formattingScore,
    },
    mustHave,
    niceToHave,
    matchedCount: mustMatched + niceMatched,
    missingCount: missingMust.length + missingNice.length,
    suggestions,
  };
}
