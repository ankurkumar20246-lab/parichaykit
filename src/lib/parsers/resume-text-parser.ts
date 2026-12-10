/**
 * Deterministic offline parser converting extracted resume plain text
 * (PDF, DOCX, OCR, or pasted text) into a structured ResumeDocument.
 */

import type { ResumeDocument, ResumeSectionType } from '@/types/resume';
import { createBlankResume } from '@/lib/presets/samples';
import { sanitizePlainText } from '@/lib/validation/sanitize';
import { createId } from '@/lib/utils';

type BucketKey =
  | 'header'
  | 'summary'
  | 'experience'
  | 'internships'
  | 'education'
  | 'skills'
  | 'projects'
  | 'certifications'
  | 'achievements'
  | 'languages'
  | 'volunteering'
  | 'publications'
  | 'extracurriculars'
  | 'declaration';

const HEADING_MATCHERS: ReadonlyArray<{
  key: Exclude<BucketKey, 'header'>;
  regex: RegExp;
}> = [
  {
    key: 'summary',
    regex: /^(?:professional\s+)?(?:summary|profile|about(?:\s+me)?|career\s+objective|objective|executive\s+summary)\s*:?$/i,
  },
  {
    key: 'experience',
    regex: /^(?:work\s+experience|professional\s+experience|employment(?:\s+history)?|experience|career\s+history)\s*:?$/i,
  },
  {
    key: 'internships',
    regex: /^(?:internships?|internship\s+experience)\s*:?$/i,
  },
  {
    key: 'education',
    regex: /^(?:education|academic\s+(?:background|qualifications)|qualifications)\s*:?$/i,
  },
  {
    key: 'skills',
    regex: /^(?:technical\s+skills|core\s+skills|core\s+competencies|skills(?:\s*&\s*tools)?|key\s+skills|top\s+skills)\s*:?$/i,
  },
  {
    key: 'projects',
    regex: /^(?:projects|key\s+projects|academic\s+projects|personal\s+projects)\s*:?$/i,
  },
  {
    key: 'certifications',
    regex: /^(?:licenses?\s*(?:&|and)\s*certifications?|certifications?|licenses?)\s*:?$/i,
  },
  {
    key: 'achievements',
    regex: /^(?:achievements?|awards?(?:\s*(?:&|and)\s*honors?)?|honors?(?:\s*(?:&|and)\s*awards?)?|accomplishments?)\s*:?$/i,
  },
  {
    key: 'languages',
    regex: /^(?:languages?|language\s+proficiency)\s*:?$/i,
  },
  {
    key: 'volunteering',
    regex: /^(?:volunteering|volunteer\s+experience|community\s+(?:service|involvement))\s*:?$/i,
  },
  {
    key: 'publications',
    regex: /^(?:publications?|research\s+publications?|selected\s+papers)\s*:?$/i,
  },
  {
    key: 'extracurriculars',
    regex: /^(?:extracurriculars?|extracurricular\s+activities|leadership(?:\s*(?:&|and)\s*activities?)?)\s*:?$/i,
  },
  {
    key: 'declaration',
    regex: /^(?:declaration)\s*:?$/i,
  },
];

const BULLET_PREFIX_REGEX = /^(?:[•\-–—*●○▪▫]|(?:\d+[.)]))\s+/;
const DATE_RANGE_REGEX =
  /((?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*\.?\s+\d{4}|\d{1,2}\/\d{4}|\d{4})\s*[-–—to]+\s*((?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*\.?\s+\d{4}|\d{1,2}\/\d{4}|\d{4}|Present|Current|Now)/i;

export interface ParsedResumeResult {
  document: ResumeDocument;
  detectedSections: ResumeSectionType[];
}

function normalizeHeadingCandidate(line: string): string {
  return line
    .replace(/^[^A-Za-z0-9]+/, '')
    .replace(/[^A-Za-z0-9&: ]+$/, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function splitRoleAndCompany(line: string): { role: string; company: string } {
  if (line.includes('|')) {
    const parts = line.split('|').map((s) => s.trim()).filter(Boolean);
    return { role: parts[0] ?? line, company: parts[1] ?? '' };
  }
  if (/\s+at\s+/i.test(line)) {
    const parts = line.split(/\s+at\s+/i).map((s) => s.trim());
    return { role: parts[0] ?? line, company: parts[1] ?? '' };
  }
  if (/\s+[—–-]\s+/.test(line)) {
    const parts = line.split(/\s+[—–-]\s+/).map((s) => s.trim());
    return { role: parts[0] ?? line, company: parts[1] ?? '' };
  }
  if (line.includes(',')) {
    const parts = line.split(',').map((s) => s.trim());
    return { role: parts[0] ?? line, company: parts[1] ?? '' };
  }
  return { role: line.trim(), company: '' };
}

function parseDateRangePair(rawRange: string): {
  startDate: string;
  endDate: string;
  isCurrent: boolean;
} {
  const m = DATE_RANGE_REGEX.exec(rawRange);
  if (!m) return { startDate: '', endDate: '', isCurrent: false };
  const startDate = m[1]?.trim() ?? '';
  const rawEnd = m[2]?.trim() ?? '';
  const isCurrent = /^(present|current|now)$/i.test(rawEnd);
  return {
    startDate,
    endDate: isCurrent ? '' : rawEnd,
    isCurrent,
  };
}

/**
 * Parses raw resume plain text into a complete ResumeDocument deterministically.
 */
export function parseResumeTextToDocument(
  rawInput: string,
  options?: { title?: string; sourceName?: string }
): ParsedResumeResult {
  const clean = sanitizePlainText(rawInput);
  const lines = clean
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  const doc = createBlankResume({
    title: options?.title || 'Imported Resume',
    templateId: 'classic-ats',
  });

  if (lines.length === 0) {
    return { document: doc, detectedSections: [] };
  }

  // Bucket lines into detected sections
  const buckets: Record<BucketKey, string[]> = {
    header: [],
    summary: [],
    experience: [],
    internships: [],
    education: [],
    skills: [],
    projects: [],
    certifications: [],
    achievements: [],
    languages: [],
    volunteering: [],
    publications: [],
    extracurriculars: [],
    declaration: [],
  };

  let activeBucket: BucketKey = 'header';
  const detectedSections = new Set<ResumeSectionType>();

  for (const line of lines) {
    const candidate = normalizeHeadingCandidate(line);
    const matched =
      candidate.length <= 48
        ? HEADING_MATCHERS.find((h) => h.regex.test(candidate))
        : undefined;

    if (matched) {
      activeBucket = matched.key;
      detectedSections.add(matched.key);
      continue;
    }

    buckets[activeBucket].push(line);
  }

  // 1. Contact Header parsing
  const headerLines = buckets.header;
  const firstCandidate = headerLines.find(
    (l) =>
      !l.includes('@') &&
      !/https?:\/\//i.test(l) &&
      !/\d{5,}/.test(l) &&
      l.split(/\s+/).length <= 5
  );
  if (firstCandidate) {
    doc.content.contact.fullName = firstCandidate;
    doc.title = `${firstCandidate} — Imported`;
  }

  // Second header line (if not email/phone/url) is often target role/headline
  const secondIdx = firstCandidate ? headerLines.indexOf(firstCandidate) + 1 : 0;
  const secondCandidate = headerLines[secondIdx];
  if (
    secondCandidate &&
    !secondCandidate.includes('@') &&
    !/(?:linkedin\.com|github\.com|https?:\/\/)/i.test(secondCandidate) &&
    !/\+?\d[\d\s()-]{6,}/.test(secondCandidate) &&
    secondCandidate.split(/\s+/).length <= 10
  ) {
    doc.content.contact.targetTitle = secondCandidate;
  }

  const headerBlob = headerLines.join(' \n ');
  const emailMatch = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i.exec(headerBlob);
  if (emailMatch) {
    doc.content.contact.email = emailMatch[0];
  }

  const phoneMatch = /(?:\+?\d{1,3}[\s.-]?)?(?:\(\d{2,4}\)|\d{2,4})[\s.-]?\d{3,4}[\s.-]?\d{3,4}/.exec(
    headerBlob
  );
  if (phoneMatch) {
    doc.content.contact.phone = phoneMatch[0].trim();
  }

  const linkedinMatch = /(?:https?:\/\/)?(?:www\.)?linkedin\.com\/in\/[^\s|,;]+/i.exec(
    headerBlob
  );
  if (linkedinMatch) {
    doc.content.contact.linkedin = linkedinMatch[0];
  }

  const githubMatch = /(?:https?:\/\/)?(?:www\.)?github\.com\/[^\s|,;]+/i.exec(
    headerBlob
  );
  if (githubMatch) {
    doc.content.contact.github = githubMatch[0];
  }

  for (const line of headerLines) {
    if (line === doc.content.contact.fullName || line === doc.content.contact.targetTitle) {
      continue;
    }
    const cleanLine = line
      .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, '')
      .replace(/(?:https?:\/\/)?(?:www\.)?(?:linkedin|github)\.com\/[^\s|,;]+/gi, '')
      .replace(/(?:\+?\d{1,3}[\s.-]?)?(?:\(\d{2,4}\)|\d{2,4})[\s.-]?\d{3,4}[\s.-]?\d{3,4}/g, '');

    const segments = cleanLine.split(/[|•·]/).map((s) => s.trim()).filter(Boolean);
    for (const seg of segments) {
      if (!doc.content.contact.city && /^[A-Za-z .'-]+,\s*[A-Za-z .'-]{2,}$/.test(seg)) {
        const parts = seg.split(',').map((p) => p.trim());
        doc.content.contact.city = parts[0] ?? '';
        doc.content.contact.state = parts[1] ?? '';
        doc.content.contact.country = parts[2] ?? '';
      } else if (
        !doc.content.contact.website &&
        /^[a-z0-9.-]+\.[a-z]{2,}(?:\/\S*)?$/i.test(seg) &&
        !seg.includes('linkedin.com') &&
        !seg.includes('github.com')
      ) {
        doc.content.contact.website = seg;
      }
    }
  }

  // 2. Summary
  if (buckets.summary.length > 0) {
    doc.content.summary.text = buckets.summary.join(' ');
  }

  // 3. Experience & Internships (shared entry builder)
  const parseRoleBlocks = (rawLines: string[]) => {
    const entries: Array<{
      role: string;
      company: string;
      location: string;
      startDate: string;
      endDate: string;
      isCurrent: boolean;
      bullets: string[];
    }> = [];

    let current: (typeof entries)[number] | null = null;

    const pushCurrent = () => {
      if (!current) return;
      if (current.role || current.company || current.bullets.length > 0) {
        entries.push(current);
      }
      current = null;
    };

    for (const line of rawLines) {
      if (BULLET_PREFIX_REGEX.test(line)) {
        if (!current) {
          current = {
            role: 'Role',
            company: '',
            location: '',
            startDate: '',
            endDate: '',
            isCurrent: false,
            bullets: [],
          };
        }
        current.bullets.push(line.replace(BULLET_PREFIX_REGEX, '').trim());
        continue;
      }

      const dateMatch = DATE_RANGE_REGEX.exec(line);
      if (dateMatch) {
        const parsedDates = parseDateRangePair(dateMatch[0]);
        const remainder = line
          .replace(dateMatch[0], '')
          .replace(/^[|\s—–-]+|[|\s—–-]+$/g, '')
          .trim();

        if (!current || current.bullets.length > 0 || current.startDate) {
          pushCurrent();
          const rc = remainder
            ? splitRoleAndCompany(remainder)
            : { role: '', company: '' };
          current = {
            role: rc.role,
            company: rc.company,
            location: '',
            ...parsedDates,
            bullets: [],
          };
        } else {
          current.startDate = parsedDates.startDate;
          current.endDate = parsedDates.endDate;
          current.isCurrent = parsedDates.isCurrent;
          if (remainder && !current.company) {
            const rc = splitRoleAndCompany(remainder);
            if (!current.role) current.role = rc.role;
            else current.company = rc.company || rc.role;
          }
        }
        continue;
      }

      if (!current) {
        const rc = splitRoleAndCompany(line);
        current = {
          role: rc.role,
          company: rc.company,
          location: '',
          startDate: '',
          endDate: '',
          isCurrent: false,
          bullets: [],
        };
      } else if (!current.company && current.bullets.length === 0) {
        current.company = line;
      } else if (current.bullets.length > 0) {
        // Starts a new role block after bullets
        pushCurrent();
        const rc = splitRoleAndCompany(line);
        current = {
          role: rc.role,
          company: rc.company,
          location: '',
          startDate: '',
          endDate: '',
          isCurrent: false,
          bullets: [],
        };
      } else {
        current.bullets.push(line);
      }
    }
    pushCurrent();
    return entries;
  };

  for (const e of parseRoleBlocks(buckets.experience)) {
    doc.content.experience.push({
      id: createId('exp'),
      role: e.role || 'Role',
      company: e.company || 'Company',
      location: e.location,
      startDate: e.startDate,
      endDate: e.endDate,
      isCurrent: e.isCurrent,
      bullets: e.bullets.map((b) => ({ id: createId('bul'), text: b })),
    });
  }

  for (const e of parseRoleBlocks(buckets.internships)) {
    doc.content.internships.push({
      id: createId('int'),
      role: e.role || 'Intern',
      organization: e.company || 'Organization',
      location: e.location,
      startDate: e.startDate,
      endDate: e.endDate,
      isCurrent: e.isCurrent,
      bullets: e.bullets.map((b) => ({ id: createId('bul'), text: b })),
    });
  }

  // 4. Education
  const eduLines = buckets.education;
  for (let i = 0; i < eduLines.length; ) {
    const line1 = eduLines[i] ?? '';
    const line2 = eduLines[i + 1] ?? '';
    const dateIn1 = DATE_RANGE_REGEX.exec(line1);
    const dateIn2 = DATE_RANGE_REGEX.exec(line2);
    const yearMatch = /\b((?:19|20)\d{2})\b/.exec(line2 || line1);

    const parsedDates = dateIn1
      ? parseDateRangePair(dateIn1[0])
      : dateIn2
        ? parseDateRangePair(dateIn2[0])
        : { startDate: '', endDate: yearMatch?.[1] ?? '', isCurrent: false };

    const cleanLine1 = line1.replace(DATE_RANGE_REGEX, '').replace(/[|\s—–-]+$/, '').trim();
    const cleanLine2 = line2.replace(DATE_RANGE_REGEX, '').replace(/[|\s—–-]+$/, '').trim();

    const looksLikeDegreeFirst =
      /\b(b\.?s\.?|b\.?a\.?|b\.?tech|b\.?e\.?|m\.?s\.?|m\.?sc|m\.?tech|mba|ph\.?d|bachelor|master|associate|diploma|high school)\b/i.test(
        cleanLine1
      );

    const degree = looksLikeDegreeFirst ? cleanLine1 : cleanLine2;
    const institution = looksLikeDegreeFirst ? cleanLine2 : cleanLine1;

    doc.content.education.push({
      id: createId('edu'),
      institution: institution || cleanLine1,
      degree: degree || '',
      fieldOfStudy: '',
      location: '',
      startDate: parsedDates.startDate,
      endDate: parsedDates.endDate,
      isCurrent: parsedDates.isCurrent,
      bullets: [],
    });

    i += cleanLine2 && !DATE_RANGE_REGEX.test(cleanLine2) ? 2 : cleanLine2 ? 2 : 1;
  }

  // 5. Skills
  for (const line of buckets.skills) {
    const colonIdx = line.indexOf(':');
    if (colonIdx > 1 && colonIdx < 36) {
      const category = line.slice(0, colonIdx).replace(BULLET_PREFIX_REGEX, '').trim();
      const rawItems = line
        .slice(colonIdx + 1)
        .split(/[,|•·]/)
        .map((s) => s.trim())
        .filter(Boolean);
      if (rawItems.length > 0) {
        doc.content.skills.push({
          id: createId('sk'),
          category,
          items: Array.from(new Set(rawItems)),
        });
      }
    } else {
      const rawItems = line
        .replace(BULLET_PREFIX_REGEX, '')
        .split(/[,|•·]/)
        .map((s) => s.trim())
        .filter(Boolean);
      if (rawItems.length > 0) {
        const existing = doc.content.skills[0];
        if (existing && existing.category === 'Core Skills') {
          existing.items = Array.from(new Set([...existing.items, ...rawItems]));
        } else {
          doc.content.skills.push({
            id: createId('sk'),
            category: 'Core Skills',
            items: Array.from(new Set(rawItems)),
          });
        }
      }
    }
  }

  // 6. Projects
  if (buckets.projects.length > 0) {
    let curProj: { name: string; bullets: string[] } | null = null;
    for (const line of buckets.projects) {
      if (BULLET_PREFIX_REGEX.test(line)) {
        if (!curProj) curProj = { name: 'Project', bullets: [] };
        curProj.bullets.push(line.replace(BULLET_PREFIX_REGEX, '').trim());
      } else {
        if (curProj) {
          doc.content.projects.push({
            id: createId('prj'),
            name: curProj.name,
            technologies: [],
            bullets: curProj.bullets.map((b) => ({ id: createId('bul'), text: b })),
          });
        }
        curProj = { name: line, bullets: [] };
      }
    }
    if (curProj) {
      doc.content.projects.push({
        id: createId('prj'),
        name: curProj.name,
        technologies: [],
        bullets: curProj.bullets.map((b) => ({ id: createId('bul'), text: b })),
      });
    }
  }

  // 7. Certifications
  for (const line of buckets.certifications) {
    const cleanCert = line.replace(BULLET_PREFIX_REGEX, '').trim();
    if (!cleanCert) continue;
    const parts = cleanCert.split(/[|—–-]/).map((s) => s.trim());
    doc.content.certifications.push({
      id: createId('cert'),
      name: parts[0] ?? cleanCert,
      issuer: parts[1] ?? '',
      issueDate: parts[2] ?? '',
    });
  }

  // 8. Achievements
  for (const line of buckets.achievements) {
    const cleanAch = line.replace(BULLET_PREFIX_REGEX, '').trim();
    if (!cleanAch) continue;
    doc.content.achievements.push({
      id: createId('ach'),
      title: cleanAch.slice(0, 72),
      description: cleanAch,
    });
  }

  // 9. Languages
  if (buckets.languages.length > 0) {
    const tokens = buckets.languages
      .flatMap((l) => l.replace(BULLET_PREFIX_REGEX, '').split(/[,|•·]/))
      .map((s) => s.trim())
      .filter(Boolean);
    for (const token of tokens) {
      const name = token.replace(/\(.*\)/, '').trim();
      if (!name) continue;
      doc.content.languages.push({
        id: createId('lng'),
        language: name,
        proficiency: /native/i.test(token)
          ? 'native'
          : /fluent/i.test(token)
            ? 'fluent'
            : /basic|elementary/i.test(token)
              ? 'basic'
              : 'professional',
      });
    }
  }

  // 10. Declaration
  if (buckets.declaration.length > 0) {
    doc.content.declaration.text = buckets.declaration.join(' ');
  }

  // Ensure any populated optional section is visible in doc.sections
  const nonEmptyTypes = new Set<ResumeSectionType>();
  if (doc.content.internships.length > 0) nonEmptyTypes.add('internships');
  if (doc.content.projects.length > 0) nonEmptyTypes.add('projects');
  if (doc.content.certifications.length > 0) nonEmptyTypes.add('certifications');
  if (doc.content.achievements.length > 0) nonEmptyTypes.add('achievements');
  if (doc.content.languages.length > 0) nonEmptyTypes.add('languages');
  if (doc.content.declaration.text.trim()) nonEmptyTypes.add('declaration');

  doc.sections = doc.sections.map((s) =>
    nonEmptyTypes.has(s.type) ? { ...s, visible: true } : s
  );

  return {
    document: doc,
    detectedSections: Array.from(detectedSections),
  };
}
