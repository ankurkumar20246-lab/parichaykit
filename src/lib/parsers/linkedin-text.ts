import type { ResumeDocument } from '@/types/resume';
import { createBlankResume } from '@/lib/presets/samples';
import { sanitizePlainText } from '@/lib/validation/sanitize';
import { createId } from '@/lib/utils';

const SECTION_HEADER_PATTERNS: Array<{
  key: 'about' | 'experience' | 'education' | 'skills' | 'certifications' | 'projects' | 'languages';
  regex: RegExp;
}> = [
  { key: 'about', regex: /^(about|summary)$/i },
  { key: 'experience', regex: /^(experience|work experience)$/i },
  { key: 'education', regex: /^education$/i },
  { key: 'skills', regex: /^(skills|top skills)$/i },
  { key: 'certifications', regex: /^(licenses\s*&\s*certifications|certifications)$/i },
  { key: 'projects', regex: /^projects$/i },
  { key: 'languages', regex: /^languages$/i },
];

/**
 * Deterministic, offline parser for copied LinkedIn profile text.
 * Extracts name, target title, location, About summary, Experience, Education, and Skills.
 */
export function parseLinkedInTextToResume(rawInput: string): ResumeDocument {
  const clean = sanitizePlainText(rawInput);
  const lines = clean
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  const doc = createBlankResume({
    title: 'LinkedIn Import',
    templateId: 'classic-ats',
  });

  if (lines.length === 0) {
    return doc;
  }

  // Bucket lines into sections based on LinkedIn headings
  const buckets: Record<string, string[]> = { header: [] };
  let activeKey = 'header';

  for (const line of lines) {
    const matchedSection = SECTION_HEADER_PATTERNS.find((p) => p.regex.test(line));
    if (matchedSection) {
      activeKey = matchedSection.key;
      if (!buckets[activeKey]) buckets[activeKey] = [];
      continue;
    }
    if (!buckets[activeKey]) buckets[activeKey] = [];
    buckets[activeKey]!.push(line);
  }

  // 1. Header lines: typically Name, Headline, Location
  const headerLines = buckets.header ?? [];
  if (headerLines[0]) {
    doc.content.contact.fullName = headerLines[0];
    doc.title = `${headerLines[0]} — LinkedIn Import`;
  }
  if (headerLines[1] && !headerLines[1].includes('@')) {
    doc.content.contact.targetTitle = headerLines[1];
  }

  for (const line of headerLines) {
    const emailMatch = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i.exec(line);
    if (emailMatch && !doc.content.contact.email) {
      doc.content.contact.email = emailMatch[0];
    }
    const linkedinMatch = /(?:https?:\/\/)?(?:www\.)?linkedin\.com\/in\/[^\s,]+/i.exec(line);
    if (linkedinMatch && !doc.content.contact.linkedin) {
      doc.content.contact.linkedin = linkedinMatch[0];
    }
    if (!doc.content.contact.city && /,\s*[A-Za-z]{2,}/.test(line) && !line.includes('@')) {
      const parts = line.split(',').map((p) => p.trim());
      doc.content.contact.city = parts[0] ?? '';
      doc.content.contact.state = parts[1] ?? '';
      doc.content.contact.country = parts[2] ?? '';
    }
  }

  // 2. About -> Summary
  const aboutLines = buckets.about ?? [];
  if (aboutLines.length > 0) {
    doc.content.summary.text = aboutLines.join(' ');
  }

  // 3. Experience
  const expLines = buckets.experience ?? [];
  if (expLines.length > 0) {
    let currentExp: {
      role: string;
      company: string;
      dates: string;
      bullets: string[];
    } | null = null;

    const flushExp = () => {
      if (!currentExp) return;
      const [startDate, endDate] = currentExp.dates.split(/\s*[-–]\s*/);
      const isCurrent = /present/i.test(endDate ?? '');
      doc.content.experience.push({
        id: createId('exp'),
        role: currentExp.role || 'Role',
        company: currentExp.company || 'Company',
        location: '',
        startDate: startDate?.trim() ?? '',
        endDate: isCurrent ? '' : (endDate?.trim() ?? ''),
        isCurrent,
        bullets: currentExp.bullets.map((b) => ({
          id: createId('bul'),
          text: b.replace(/^[•\-*]\s*/, ''),
        })),
      });
      currentExp = null;
    };

    for (const line of expLines) {
      if (/^[•\-*]/.test(line)) {
        if (!currentExp) {
          currentExp = { role: 'Experience', company: '', dates: '', bullets: [] };
        }
        currentExp.bullets.push(line);
      } else if (
        /(?:19|20)\d{2}\s*[-–]\s*(?:Present|(?:19|20)\d{2}|[A-Za-z]+\s+(?:19|20)\d{2})/i.test(
          line
        )
      ) {
        if (!currentExp) {
          currentExp = { role: 'Experience', company: '', dates: line, bullets: [] };
        } else {
          currentExp.dates = line;
        }
      } else if (line.includes('·') && currentExp && !currentExp.company) {
        currentExp.company = line.split('·')[0]?.trim() ?? line;
      } else if (!currentExp) {
        currentExp = { role: line, company: '', dates: '', bullets: [] };
      } else if (!currentExp.company) {
        currentExp.company = line;
      } else if (currentExp.bullets.length > 0 || currentExp.dates) {
        flushExp();
        currentExp = { role: line, company: '', dates: '', bullets: [] };
      } else {
        currentExp.bullets.push(line);
      }
    }
    flushExp();
  }

  // 4. Education
  const eduLines = buckets.education ?? [];
  if (eduLines.length > 0) {
    let idx = 0;
    while (idx < eduLines.length) {
      const institution = eduLines[idx] ?? '';
      const degreeLine = eduLines[idx + 1] ?? '';
      const maybeDate = eduLines[idx + 2] ?? '';
      const hasDate = /(?:19|20)\d{2}/.test(maybeDate);

      doc.content.education.push({
        id: createId('edu'),
        institution,
        degree: degreeLine,
        fieldOfStudy: '',
        location: '',
        startDate: hasDate ? maybeDate.split(/[-–]/)[0]?.trim() ?? '' : '',
        endDate: hasDate ? maybeDate.split(/[-–]/)[1]?.trim() ?? '' : '',
        isCurrent: false,
        bullets: [],
      });

      idx += hasDate ? 3 : 2;
    }
  }

  // 5. Skills
  const skillLines = buckets.skills ?? [];
  if (skillLines.length > 0) {
    const items = skillLines
      .flatMap((line) => line.split(/[·,|•]/))
      .map((s) => s.trim())
      .filter((s) => s.length > 0 && !/endorsement/i.test(s));

    if (items.length > 0) {
      doc.content.skills.push({
        id: createId('sk'),
        category: 'Core Skills',
        items: Array.from(new Set(items)),
      });
    }
  }

  return doc;
}
