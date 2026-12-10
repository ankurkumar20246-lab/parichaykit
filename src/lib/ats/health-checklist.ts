/**
 * Deterministic Resume Health Checklist with one-click "Fix it" field focus targets.
 */

import type { HealthCheckItem, ResumeDocument } from '@/types/resume';
import { REGION_CONFIGS } from '@/lib/presets/regions';
import { slugifyFilename } from '@/lib/utils';
import {
  countStartingVerbs,
  countWords,
  lintBulletText,
} from '@/lib/ats/weak-phrase-linter';
import { buildRobotView } from '@/lib/ats/robot-view';

export interface ResumeHealthReport {
  checks: HealthCheckItem[];
  passCount: number;
  warnCount: number;
  failCount: number;
  healthScore: number;
  wordCount: number;
  estimatedPages: number;
  suggestedFilename: string;
}

const MONTH_MAP: Record<string, number> = {
  jan: 1,
  january: 1,
  feb: 2,
  february: 2,
  mar: 3,
  march: 3,
  apr: 4,
  april: 4,
  may: 5,
  jun: 6,
  june: 6,
  jul: 7,
  july: 7,
  aug: 8,
  august: 8,
  sep: 9,
  sept: 9,
  september: 9,
  oct: 10,
  october: 10,
  nov: 11,
  november: 11,
  dec: 12,
  december: 12,
};

/**
 * Parses common resume date formats (YYYY-MM, MM/YYYY, MMM YYYY, YYYY) into total months.
 */
export function parseDateToMonthIndex(raw: string | undefined): number | null {
  if (!raw) return null;
  const s = raw.trim();
  if (!s) return null;

  const iso = /^(\d{4})(?:-(\d{1,2}))?(?:-\d{1,2})?$/.exec(s);
  if (iso?.[1]) {
    const year = Number.parseInt(iso[1], 10);
    const month = iso[2] ? Number.parseInt(iso[2], 10) : 6;
    if (month >= 1 && month <= 12) return year * 12 + (month - 1);
  }

  const slash = /^(\d{1,2})\/(\d{4})$/.exec(s);
  if (slash?.[1] && slash[2]) {
    const month = Number.parseInt(slash[1], 10);
    const year = Number.parseInt(slash[2], 10);
    if (month >= 1 && month <= 12) return year * 12 + (month - 1);
  }

  const monthName = /^([A-Za-z]+)\s+(\d{4})$/.exec(s);
  if (monthName?.[1] && monthName[2]) {
    const month = MONTH_MAP[monthName[1].toLowerCase()];
    const year = Number.parseInt(monthName[2], 10);
    if (month) return year * 12 + (month - 1);
  }

  return null;
}

function isReasonableEmail(email: string): { valid: boolean; unprofessional: boolean } {
  const trimmed = email.trim();
  const basic = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed);
  if (!basic) return { valid: false, unprofessional: false };

  const local = (trimmed.split('@')[0] ?? '').toLowerCase();
  const domain = (trimmed.split('@')[1] ?? '').toLowerCase();
  const unprofessional =
    /\b(coolguy|hotchick|sexy|69|420|xxx|darklord|gamer)\b/.test(local) ||
    domain === 'example.com' ||
    local.length <= 1;

  return { valid: true, unprofessional };
}

function isReasonableUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return true;
  if (/\s/.test(trimmed)) return false;
  if (/^(javascript|data|vbscript):/i.test(trimmed)) return false;
  return /^[a-z0-9.-]+\.[a-z]{2,}/i.test(trimmed.replace(/^https?:\/\//i, ''));
}

/**
 * Runs deterministic health checks across contact, sections, dates, length, and bullet quality.
 */
export function evaluateResumeHealth(doc: ResumeDocument): ResumeHealthReport {
  const checks: HealthCheckItem[] = [];
  const c = doc.content;
  const regionCfg = REGION_CONFIGS[doc.metadata.region];
  const robot = buildRobotView(doc);

  // 1. Name
  if (c.contact.fullName.trim().length >= 2) {
    checks.push({
      id: 'contact-name',
      label: 'Candidate name present',
      severity: 'pass',
      detail: `Header displays "${c.contact.fullName.trim()}".`,
      focusSectionId: 'contact',
      focusFieldId: 'rf-fullName',
    });
  } else {
    checks.push({
      id: 'contact-name',
      label: 'Full name is missing',
      severity: 'fail',
      detail: 'Add your full name at the top of the contact block.',
      focusSectionId: 'contact',
      focusFieldId: 'rf-fullName',
    });
  }

  // 2. Email validity & professionalism
  const emailCheck = isReasonableEmail(c.contact.email);
  if (!c.contact.email.trim()) {
    checks.push({
      id: 'contact-email',
      label: 'Email address missing',
      severity: 'fail',
      detail: 'Recruiters and ATS systems index your email as your primary identifier.',
      focusSectionId: 'contact',
      focusFieldId: 'rf-email',
    });
  } else if (!emailCheck.valid) {
    checks.push({
      id: 'contact-email',
      label: 'Email format looks invalid',
      severity: 'fail',
      detail: `"${c.contact.email}" does not look like a standard email address.`,
      focusSectionId: 'contact',
      focusFieldId: 'rf-email',
    });
  } else if (emailCheck.unprofessional) {
    checks.push({
      id: 'contact-email',
      label: 'Review email professionalism',
      severity: 'warn',
      detail: 'Prefer a straightforward firstname.lastname address rather than placeholder or casual handles.',
      focusSectionId: 'contact',
      focusFieldId: 'rf-email',
    });
  } else {
    checks.push({
      id: 'contact-email',
      label: 'Email looks valid and professional',
      severity: 'pass',
      detail: c.contact.email.trim(),
      focusSectionId: 'contact',
      focusFieldId: 'rf-email',
    });
  }

  // 3. Phone & Location
  if (!c.contact.phone.trim() || !c.contact.city.trim()) {
    checks.push({
      id: 'contact-phone-city',
      label: 'Phone or city location incomplete',
      severity: 'warn',
      detail: 'Including city/country and a reachable phone number prevents screening delays.',
      focusSectionId: 'contact',
      focusFieldId: !c.contact.phone.trim() ? 'rf-phone' : 'rf-city',
    });
  } else {
    checks.push({
      id: 'contact-phone-city',
      label: 'Phone and location included',
      severity: 'pass',
      detail: `${c.contact.phone.trim()} · ${c.contact.city.trim()}`,
      focusSectionId: 'contact',
      focusFieldId: 'rf-phone',
    });
  }

  // 4. URL Validity
  const badUrlField = !isReasonableUrl(c.contact.linkedin)
    ? { id: 'rf-linkedin', label: 'LinkedIn URL' }
    : !isReasonableUrl(c.contact.github)
      ? { id: 'rf-github', label: 'GitHub URL' }
      : !isReasonableUrl(c.contact.website)
        ? { id: 'rf-website', label: 'Website URL' }
        : null;

  if (badUrlField) {
    checks.push({
      id: 'contact-urls',
      label: `${badUrlField.label} looks malformed`,
      severity: 'warn',
      detail: 'Remove spaces and include a valid domain such as linkedin.com/in/your-name.',
      focusSectionId: 'contact',
      focusFieldId: badUrlField.id,
    });
  } else if (c.contact.linkedin.trim() || c.contact.github.trim() || c.contact.website.trim()) {
    checks.push({
      id: 'contact-urls',
      label: 'Profile URLs formatted cleanly',
      severity: 'pass',
      detail: 'Links parse cleanly without whitespace or unsafe schemes.',
      focusSectionId: 'contact',
      focusFieldId: 'rf-linkedin',
    });
  }

  // 5. Summary presence & length
  const summaryWords = countWords(c.summary.text);
  const summaryVisible = doc.sections.find((s) => s.type === 'summary')?.visible ?? false;
  if (!summaryVisible || summaryWords === 0) {
    checks.push({
      id: 'core-summary',
      label: 'Summary section is empty or hidden',
      severity: 'warn',
      detail: 'A 2–4 line Summary clarifies your target role and top strengths immediately.',
      focusSectionId: 'summary',
      focusFieldId: 'rf-summary-input',
    });
  } else if (summaryWords < 18 || summaryWords > 95) {
    checks.push({
      id: 'core-summary',
      label: `Summary length (${summaryWords} words)`,
      severity: 'warn',
      detail: 'Aim for 25–75 concise words so recruiters grasp your profile in seconds.',
      focusSectionId: 'summary',
      focusFieldId: 'rf-summary-input',
    });
  } else {
    checks.push({
      id: 'core-summary',
      label: `Concise summary (${summaryWords} words)`,
      severity: 'pass',
      detail: 'Well within the ideal 2–4 line scanning window.',
      focusSectionId: 'summary',
      focusFieldId: 'rf-summary-input',
    });
  }

  // 6. Work History / Projects / Internships
  const isEarlyCareer =
    doc.metadata.experienceLevel === 'student' ||
    doc.metadata.experienceLevel === 'entry';
  const hasWorkContent = c.experience.length > 0;
  const hasEarlyCareerEvidence =
    c.internships.length > 0 || c.projects.length > 0 || c.volunteering.length > 0;

  if (!hasWorkContent && !(isEarlyCareer && hasEarlyCareerEvidence)) {
    checks.push({
      id: 'core-experience',
      label: isEarlyCareer ? 'Add experience, internships, or projects' : 'Experience section is empty',
      severity: 'fail',
      detail: isEarlyCareer
        ? 'Students and freshers should showcase at least 2 academic projects, internships, or volunteer roles.'
        : 'Add your work history with measurable outcomes.',
      focusSectionId: isEarlyCareer ? 'projects' : 'experience',
    });
  } else {
    checks.push({
      id: 'core-experience',
      label: 'Practical experience documented',
      severity: 'pass',
      detail: `${c.experience.length} role(s), ${c.internships.length} internship(s), ${c.projects.length} project(s).`,
      focusSectionId: hasWorkContent ? 'experience' : 'projects',
    });
  }

  // 7. Education & Skills
  if (c.education.length === 0) {
    checks.push({
      id: 'core-education',
      label: 'Education section is empty',
      severity: 'warn',
      detail: 'Many ATS filters require at least one degree, diploma, or certification entry.',
      focusSectionId: 'education',
    });
  } else {
    checks.push({
      id: 'core-education',
      label: 'Education section completed',
      severity: 'pass',
      detail: `${c.education.length} education entry/entries listed.`,
      focusSectionId: 'education',
    });
  }

  const totalSkills = c.skills.reduce((acc, g) => acc + g.items.length, 0);
  if (totalSkills < 4) {
    checks.push({
      id: 'core-skills',
      label: `Skills section sparse (${totalSkills} skills)`,
      severity: totalSkills === 0 ? 'fail' : 'warn',
      detail: 'List 6–18 relevant hard skills and tools grouped cleanly for ATS keyword matching.',
      focusSectionId: 'skills',
    });
  } else {
    checks.push({
      id: 'core-skills',
      label: `${totalSkills} skills indexed cleanly`,
      severity: 'pass',
      detail: 'Grouped skill lines parse predictably across ATS tools.',
      focusSectionId: 'skills',
    });
  }

  // 8. Date consistency & employment gap detection
  const dateIssues: string[] = [];
  const ranges: Array<{ start: number; end: number; label: string }> = [];
  const nowMonths = new Date().getFullYear() * 12 + new Date().getMonth();

  for (const exp of c.experience) {
    const start = parseDateToMonthIndex(exp.startDate);
    const end = exp.isCurrent ? nowMonths : parseDateToMonthIndex(exp.endDate);
    if (!start) {
      dateIssues.push(`Missing/unrecognized start date on "${exp.role || exp.company || 'Role'}"`);
    }
    if (!exp.isCurrent && !end) {
      dateIssues.push(`Missing end date on "${exp.role || exp.company || 'Role'}"`);
    }
    if (start !== null && end !== null) {
      if (start > end) {
        dateIssues.push(`Start date is after end date on "${exp.role || 'Role'}"`);
      } else {
        ranges.push({ start, end, label: exp.role || exp.company || 'Role' });
      }
    }
  }

  let maxGapMonths = 0;
  if (ranges.length >= 2) {
    const sorted = [...ranges].sort((a, b) => a.start - b.start);
    for (let i = 1; i < sorted.length; i++) {
      const prev = sorted[i - 1]!;
      const curr = sorted[i]!;
      const gap = curr.start - prev.end;
      if (gap > maxGapMonths) maxGapMonths = gap;
    }
  }

  if (dateIssues.length > 0) {
    checks.push({
      id: 'dates-consistency',
      label: 'Date formatting or missing role dates',
      severity: 'warn',
      detail: dateIssues[0] ?? 'Use consistent YYYY-MM dates across roles.',
      focusSectionId: 'experience',
    });
  } else if (maxGapMonths > 4) {
    checks.push({
      id: 'dates-consistency',
      label: `${maxGapMonths}-month gap between roles noticed`,
      severity: 'warn',
      detail: 'Consider adding study, consulting, or project context if you want to bridge gaps above 4 months.',
      focusSectionId: 'experience',
    });
  } else if (c.experience.length > 0) {
    checks.push({
      id: 'dates-consistency',
      label: 'Role dates are consistent',
      severity: 'pass',
      detail: 'No chronological inversions or unexplained gaps detected.',
      focusSectionId: 'experience',
    });
  }

  // 9. Bullet writing & metrics
  const allBullets = [
    ...c.experience.flatMap((e) => e.bullets.map((b) => b.text)),
    ...c.internships.flatMap((e) => e.bullets.map((b) => b.text)),
    ...c.projects.flatMap((p) => p.bullets.map((b) => b.text)),
  ].filter((t) => t.trim().length > 0);

  if (allBullets.length > 0) {
    const verbCounts = countStartingVerbs(allBullets);
    let weakCount = 0;
    let metricCount = 0;
    for (const b of allBullets) {
      const findings = lintBulletText(b, { checkMetric: true, checkLength: true });
      if (findings.some((f) => f.severity === 'warn')) weakCount++;
      if (!findings.some((f) => f.category === 'no-metric')) metricCount++;
    }
    const repeatedVerbs = Array.from(verbCounts.values()).filter((n) => n >= 3).length;

    if (weakCount > 0 || repeatedVerbs > 0) {
      checks.push({
        id: 'bullets-quality',
        label: 'Bullet wording can be sharpened',
        severity: 'warn',
        detail: `${weakCount} bullet(s) have weak phrases, first-person pronouns, or >28 words${repeatedVerbs > 0 ? '; some action verbs repeat 3+ times' : ''}.`,
        focusSectionId: c.experience.length > 0 ? 'experience' : 'projects',
      });
    } else if (metricCount === 0 && allBullets.length >= 2) {
      checks.push({
        id: 'bullets-quality',
        label: 'Bullets lack measurable outcomes',
        severity: 'warn',
        detail: 'Add real numbers (%, time saved, users, revenue) where accurate so impact stands out.',
        focusSectionId: c.experience.length > 0 ? 'experience' : 'projects',
      });
    } else {
      checks.push({
        id: 'bullets-quality',
        label: `Strong impact bullets (${metricCount}/${allBullets.length} quantified)`,
        severity: 'pass',
        detail: 'Active verbs, concise length, and concrete metrics.',
        focusSectionId: c.experience.length > 0 ? 'experience' : 'projects',
      });
    }
  }

  // 10. Page length check calibrated by experience & region
  const maxPages =
    doc.metadata.experienceLevel === 'student' || doc.metadata.experienceLevel === 'entry'
      ? 1
      : regionCfg.recommendedMaxPages;

  if (robot.wordCount < 120) {
    checks.push({
      id: 'page-length',
      label: `Resume is brief (${robot.wordCount} words)`,
      severity: 'warn',
      detail: 'Add detail to your experience, projects, or skills so the document feels substantive.',
      focusSectionId: 'experience',
    });
  } else if (robot.estimatedPages > maxPages) {
    checks.push({
      id: 'page-length',
      label: `Estimated ${robot.estimatedPages} pages (target ≤ ${maxPages} for ${regionCfg.label})`,
      severity: 'warn',
      detail: 'Use the Page 1 break guide or tighten older bullets to fit the regional page norm.',
      focusSectionId: 'experience',
    });
  } else {
    checks.push({
      id: 'page-length',
      label: `Ideal length (~${robot.wordCount} words, ${robot.estimatedPages} page${robot.estimatedPages > 1 ? 's' : ''})`,
      severity: 'pass',
      detail: `Fits the ${maxPages}-page norm for ${regionCfg.label}.`,
      focusSectionId: 'experience',
    });
  }

  // 11. Region photo / personal info bias guard
  if (
    (doc.metadata.showPhoto && !regionCfg.photoAllowedByDefault) ||
    (doc.metadata.showPersonalDetails && !regionCfg.personalDetailsCustomary)
  ) {
    checks.push({
      id: 'region-bias-guard',
      label: `Photo or personal details enabled for ${regionCfg.label}`,
      severity: 'warn',
      detail: `${regionCfg.label} employers normally expect no photo, DOB, or marital status to prevent screening bias.`,
      focusSectionId: 'region-setup',
    });
  }

  const passCount = checks.filter((x) => x.severity === 'pass').length;
  const warnCount = checks.filter((x) => x.severity === 'warn').length;
  const failCount = checks.filter((x) => x.severity === 'fail').length;

  const totalWeight = Math.max(1, checks.length);
  const weighted = passCount * 1 + warnCount * 0.55;
  const healthScore = Math.max(0, Math.min(100, Math.round((weighted / totalWeight) * 100)));

  const nameSlug = slugifyFilename(c.contact.fullName || doc.title, 'First_Last');
  const roleSlug = slugifyFilename(c.contact.targetTitle, 'Resume');
  const suggestedFilename = `${nameSlug}_${roleSlug}.pdf`;

  return {
    checks,
    passCount,
    warnCount,
    failCount,
    healthScore,
    wordCount: robot.wordCount,
    estimatedPages: robot.estimatedPages,
    suggestedFilename,
  };
}
