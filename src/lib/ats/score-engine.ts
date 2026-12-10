/**
 * Deterministic ATS Readiness Score Engine (Tier 1, 100% offline).
 * Computes weighted scores across structure, bullet quality, readability, and consistency.
 */

import type { ResumeDocument } from '@/types/resume';
import {
  evaluateResumeHealth,
  type ResumeHealthReport,
} from '@/lib/ats/health-checklist';
import { buildRobotView, type RobotViewResult } from '@/lib/ats/robot-view';
import {
  countStartingVerbs,
  lintBulletText,
  lintSummaryText,
} from '@/lib/ats/weak-phrase-linter';

export interface ScoreBreakdownItem {
  id: string;
  label: string;
  score: number;
  maxScore: number;
  note: string;
}

export interface LintSummaryCounts {
  weakPhrases: number;
  passiveVoice: number;
  cliches: number;
  firstPerson: number;
  tooLong: number;
  noMetrics: number;
  repeatedVerbs: number;
  totalBullets: number;
}

export interface AtsReadinessReport {
  overallScore: number;
  gradeLabel: 'Strong' | 'Good' | 'Needs Polish' | 'Early Draft';
  breakdown: ScoreBreakdownItem[];
  lintSummary: LintSummaryCounts;
  health: ResumeHealthReport;
  robot: RobotViewResult;
}

/**
 * Evaluates a ResumeDocument deterministically without network or external APIs.
 */
export function evaluateAtsReadiness(doc: ResumeDocument): AtsReadinessReport {
  const health = evaluateResumeHealth(doc);
  const robot = buildRobotView(doc);
  const c = doc.content;

  // 1. Structure & Completeness (0–25)
  let structureScore = 0;
  if (c.contact.fullName.trim() && c.contact.email.trim()) structureScore += 7;
  if (c.contact.phone.trim() || c.contact.city.trim()) structureScore += 3;
  if (c.summary.text.trim().length > 30) structureScore += 4;
  if (c.experience.length > 0 || c.internships.length > 0 || c.projects.length > 0) structureScore += 6;
  if (c.education.length > 0) structureScore += 2;
  const totalSkills = c.skills.reduce((sum, g) => sum + g.items.length, 0);
  if (totalSkills >= 6) structureScore += 3;
  else if (totalSkills >= 1) structureScore += 1;

  // 2. Writing & Bullet Impact (0–30)
  const allBullets = [
    ...c.experience.flatMap((e) => e.bullets.map((b) => b.text)),
    ...c.internships.flatMap((e) => e.bullets.map((b) => b.text)),
    ...c.projects.flatMap((p) => p.bullets.map((b) => b.text)),
    ...c.volunteering.flatMap((v) => v.bullets.map((b) => b.text)),
  ].filter((t) => t.trim().length > 0);

  const verbCounts = countStartingVerbs(allBullets);
  const lintSummary: LintSummaryCounts = {
    weakPhrases: 0,
    passiveVoice: 0,
    cliches: 0,
    firstPerson: 0,
    tooLong: 0,
    noMetrics: 0,
    repeatedVerbs: 0,
    totalBullets: allBullets.length,
  };

  for (const f of lintSummaryText(c.summary.text)) {
    if (f.category === 'weak-phrase') lintSummary.weakPhrases++;
    if (f.category === 'cliche') lintSummary.cliches++;
    if (f.category === 'first-person') lintSummary.firstPerson++;
    if (f.category === 'too-long') lintSummary.tooLong++;
  }

  let quantifiedBullets = 0;
  for (const text of allBullets) {
    const verb = text.trim().split(/\s+/)[0]?.toLowerCase() ?? '';
    const findings = lintBulletText(text, {
      checkMetric: true,
      checkLength: true,
      repeatedVerbCount: verbCounts.get(verb) ?? 0,
    });

    for (const f of findings) {
      if (f.category === 'weak-phrase') lintSummary.weakPhrases++;
      if (f.category === 'passive-voice') lintSummary.passiveVoice++;
      if (f.category === 'cliche') lintSummary.cliches++;
      if (f.category === 'first-person') lintSummary.firstPerson++;
      if (f.category === 'too-long') lintSummary.tooLong++;
      if (f.category === 'no-metric') lintSummary.noMetrics++;
      if (f.category === 'repeated-verb') lintSummary.repeatedVerbs++;
    }
    if (!findings.some((f) => f.category === 'no-metric')) {
      quantifiedBullets++;
    }
  }

  let writingScore = 0;
  if (allBullets.length > 0) {
    const metricRatio = quantifiedBullets / allBullets.length;
    const issuePenalty = Math.min(
      14,
      (lintSummary.weakPhrases +
        lintSummary.passiveVoice +
        lintSummary.cliches +
        lintSummary.firstPerson) *
        2.5 +
        lintSummary.tooLong * 1.5 +
        Math.floor(lintSummary.repeatedVerbs / 2)
    );
    writingScore = Math.max(
      4,
      Math.round(18 + metricRatio * 12 - issuePenalty)
    );
  } else if (c.summary.text.trim().length > 40) {
    writingScore = 10;
  }

  // 3. ATS Readability & Formatting (0–25)
  const warnHazards = robot.hazards.filter((h) => h.severity === 'warn').length;
  const failHazards = robot.hazards.filter((h) => h.severity === 'fail').length;
  const readabilityScore = Math.max(
    5,
    Math.min(25, 25 - failHazards * 8 - warnHazards * 4)
  );

  // 4. Consistency & Health (0–20)
  const consistencyScore = Math.round((health.healthScore / 100) * 20);

  const overallScore = Math.max(
    0,
    Math.min(
      100,
      structureScore + writingScore + readabilityScore + consistencyScore
    )
  );

  const gradeLabel: AtsReadinessReport['gradeLabel'] =
    overallScore >= 85
      ? 'Strong'
      : overallScore >= 70
        ? 'Good'
        : overallScore >= 50
          ? 'Needs Polish'
          : 'Early Draft';

  const breakdown: ScoreBreakdownItem[] = [
    {
      id: 'structure',
      label: 'Section Completeness',
      score: structureScore,
      maxScore: 25,
      note: 'Core contact, summary, experience/projects, education & skills.',
    },
    {
      id: 'writing',
      label: 'Writing & Bullet Impact',
      score: writingScore,
      maxScore: 30,
      note: 'Active phrasing, concise bullets, and measurable outcomes.',
    },
    {
      id: 'readability',
      label: 'ATS Parser Readability',
      score: readabilityScore,
      maxScore: 25,
      note: 'Standard headings, linear text flow, and zero symbol hazards.',
    },
    {
      id: 'consistency',
      label: 'Dates, Length & Hygiene',
      score: consistencyScore,
      maxScore: 20,
      note: 'Chronology, regional page norms, and clean contact formatting.',
    },
  ];

  return {
    overallScore,
    gradeLabel,
    breakdown,
    lintSummary,
    health,
    robot,
  };
}
