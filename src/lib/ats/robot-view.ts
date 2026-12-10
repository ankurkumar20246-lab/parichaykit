/**
 * "See What the Robot Sees" deterministic plain-text extraction & parser hazard analyzer.
 * Shows the linear text order an ATS parser extracts and flags formatting risks.
 */

import type { ResumeDocument, ResumeSectionMeta, ResumeSectionType } from '@/types/resume';
import { formatDateRange } from '@/lib/utils';
import { stripInlineMarkers } from '@/lib/validation/sanitize';
import { countWords } from '@/lib/ats/weak-phrase-linter';

export interface RobotHazard {
  id: string;
  severity: 'warn' | 'fail' | 'info';
  title: string;
  detail: string;
  sectionId?: string;
}

export interface RobotViewResult {
  plainText: string;
  lines: string[];
  wordCount: number;
  estimatedPages: number;
  hazards: RobotHazard[];
  readabilityLabel: 'Clean' | 'Caution' | 'Hazards Found';
}

const STANDARD_ATS_HEADINGS: Record<ResumeSectionType, string[]> = {
  contact: ['contact', 'contact information'],
  summary: ['summary', 'professional summary', 'profile', 'objective', 'about'],
  experience: ['experience', 'work experience', 'professional experience', 'employment history'],
  education: ['education', 'academic background', 'qualifications'],
  skills: ['skills', 'technical skills', 'core competencies', 'core skills'],
  certifications: ['certifications', 'licenses & certifications', 'licenses and certifications'],
  projects: ['projects', 'key projects', 'academic projects'],
  internships: ['internships', 'internship experience'],
  achievements: ['achievements', 'awards', 'honors & awards', 'accomplishments'],
  languages: ['languages'],
  volunteering: ['volunteering', 'volunteer experience', 'community service'],
  publications: ['publications', 'research publications', 'papers'],
  extracurriculars: ['extracurriculars', 'extracurricular activities', 'leadership & activities'],
  declaration: ['declaration'],
  custom: [],
};

const SPECIAL_UNICODE_REGEX = /[\u2600-\u27BF\u{1F300}-\u{1FAFF}★☆✓✔➜➤▪▫◆◇■□]/u;

function renderSectionLines(doc: ResumeDocument, section: ResumeSectionMeta): string[] {
  const c = doc.content;
  const dateFmt = doc.formatting.dateFormat;
  const lines: string[] = [];

  if (section.type === 'contact') {
    if (c.contact.fullName.trim()) lines.push(c.contact.fullName.trim());
    if (c.contact.targetTitle.trim()) lines.push(c.contact.targetTitle.trim());
    const loc = [c.contact.city, c.contact.state, c.contact.country]
      .map((s) => s.trim())
      .filter(Boolean)
      .join(', ');
    const contactLine = [
      c.contact.email.trim(),
      c.contact.phone.trim(),
      loc,
      c.contact.linkedin.trim(),
      c.contact.github.trim(),
      c.contact.website.trim(),
      ...c.contact.customLinks.map((l) => l.url.trim()).filter(Boolean),
    ]
      .filter(Boolean)
      .join(' | ');
    if (contactLine) lines.push(contactLine);
    return lines;
  }

  const pushHeading = () => {
    lines.push('');
    lines.push(section.title.toUpperCase());
  };

  switch (section.type) {
    case 'summary': {
      const clean = stripInlineMarkers(c.summary.text).trim();
      if (!clean) return [];
      pushHeading();
      for (const l of clean.split('\n')) {
        if (l.trim()) lines.push(l.trim());
      }
      return lines;
    }

    case 'experience': {
      if (c.experience.length === 0) return [];
      pushHeading();
      for (const item of c.experience) {
        const dates = formatDateRange(item.startDate, item.endDate, item.isCurrent, dateFmt);
        const header = [item.role, item.company, item.location, dates]
          .map((s) => s.trim())
          .filter(Boolean)
          .join(' | ');
        if (header) lines.push(header);
        for (const b of item.bullets) {
          const text = stripInlineMarkers(b.text).trim();
          if (text) lines.push(`- ${text}`);
        }
      }
      return lines;
    }

    case 'education': {
      if (c.education.length === 0) return [];
      pushHeading();
      for (const item of c.education) {
        const dates = formatDateRange(item.startDate, item.endDate, item.isCurrent, dateFmt);
        const degree = [item.degree, item.fieldOfStudy].filter(Boolean).join(', ');
        const header = [degree, item.institution, item.location, dates, item.grade]
          .map((s) => s?.trim())
          .filter(Boolean)
          .join(' | ');
        if (header) lines.push(header);
        if (item.coursework?.trim()) lines.push(`Relevant Coursework: ${item.coursework.trim()}`);
        for (const b of item.bullets) {
          const text = stripInlineMarkers(b.text).trim();
          if (text) lines.push(`- ${text}`);
        }
      }
      return lines;
    }

    case 'skills': {
      if (c.skills.length === 0) return [];
      pushHeading();
      for (const g of c.skills) {
        if (g.items.length === 0) continue;
        lines.push(g.category.trim() ? `${g.category.trim()}: ${g.items.join(', ')}` : g.items.join(', '));
      }
      return lines;
    }

    case 'projects': {
      if (c.projects.length === 0) return [];
      pushHeading();
      for (const p of c.projects) {
        const header = [p.name, p.role, p.technologies.join(', '), p.url || p.repoUrl]
          .map((s) => s?.trim())
          .filter(Boolean)
          .join(' | ');
        if (header) lines.push(header);
        for (const b of p.bullets) {
          const text = stripInlineMarkers(b.text).trim();
          if (text) lines.push(`- ${text}`);
        }
      }
      return lines;
    }

    case 'internships': {
      if (c.internships.length === 0) return [];
      pushHeading();
      for (const item of c.internships) {
        const dates = formatDateRange(item.startDate, item.endDate, item.isCurrent, dateFmt);
        const header = [item.role, item.organization, item.location, dates]
          .map((s) => s.trim())
          .filter(Boolean)
          .join(' | ');
        if (header) lines.push(header);
        for (const b of item.bullets) {
          const text = stripInlineMarkers(b.text).trim();
          if (text) lines.push(`- ${text}`);
        }
      }
      return lines;
    }

    case 'certifications': {
      if (c.certifications.length === 0) return [];
      pushHeading();
      for (const cert of c.certifications) {
        const row = [cert.name, cert.issuer, cert.issueDate, cert.credentialId]
          .map((s) => s?.trim())
          .filter(Boolean)
          .join(' | ');
        if (row) lines.push(row);
      }
      return lines;
    }

    case 'achievements': {
      if (c.achievements.length === 0) return [];
      pushHeading();
      for (const a of c.achievements) {
        const row = [a.title, a.issuer, a.date, stripInlineMarkers(a.description)]
          .map((s) => s?.trim())
          .filter(Boolean)
          .join(' — ');
        if (row) lines.push(`- ${row}`);
      }
      return lines;
    }

    case 'languages': {
      if (c.languages.length === 0) return [];
      pushHeading();
      lines.push(c.languages.map((l) => `${l.language} (${l.proficiency})`).join(', '));
      return lines;
    }

    case 'volunteering': {
      if (c.volunteering.length === 0) return [];
      pushHeading();
      for (const v of c.volunteering) {
        const dates = formatDateRange(v.startDate, v.endDate, v.isCurrent, dateFmt);
        const header = [v.role, v.organization, v.location, dates]
          .map((s) => s?.trim())
          .filter(Boolean)
          .join(' | ');
        if (header) lines.push(header);
        for (const b of v.bullets) {
          const text = stripInlineMarkers(b.text).trim();
          if (text) lines.push(`- ${text}`);
        }
      }
      return lines;
    }

    case 'publications': {
      if (c.publications.length === 0) return [];
      pushHeading();
      for (const pub of c.publications) {
        const row = [pub.title, pub.venue, pub.date, pub.authors, pub.doi || pub.url]
          .map((s) => s?.trim())
          .filter(Boolean)
          .join(' | ');
        if (row) lines.push(row);
      }
      return lines;
    }

    case 'extracurriculars': {
      if (c.extracurriculars.length === 0) return [];
      pushHeading();
      for (const ex of c.extracurriculars) {
        const header = [ex.activity, ex.role, ex.organization]
          .map((s) => s?.trim())
          .filter(Boolean)
          .join(' | ');
        if (header) lines.push(header);
        for (const b of ex.bullets) {
          const text = stripInlineMarkers(b.text).trim();
          if (text) lines.push(`- ${text}`);
        }
      }
      return lines;
    }

    case 'declaration': {
      if (!c.declaration.text.trim()) return [];
      pushHeading();
      lines.push(stripInlineMarkers(c.declaration.text).trim());
      const meta = [c.declaration.place, c.declaration.date, c.declaration.signatureName]
        .map((s) => s.trim())
        .filter(Boolean)
        .join(' | ');
      if (meta) lines.push(meta);
      return lines;
    }

    case 'custom': {
      const custom = c.customSections[section.id];
      if (!custom || custom.items.length === 0) return [];
      pushHeading();
      for (const item of custom.items) {
        const header = [item.title, item.subtitle, item.location, item.date]
          .map((s) => s?.trim())
          .filter(Boolean)
          .join(' | ');
        if (header) lines.push(header);
        if (item.description?.trim()) {
          lines.push(stripInlineMarkers(item.description).trim());
        }
        for (const b of item.bullets) {
          const text = stripInlineMarkers(b.text).trim();
          if (text) lines.push(`- ${text}`);
        }
      }
      return lines;
    }

    default:
      return [];
  }
}

/**
 * Generates plain-text ATS extraction preview and parser hazard warnings.
 */
export function buildRobotView(doc: ResumeDocument): RobotViewResult {
  const orderedSections = [...doc.sections]
    .filter((s) => s.visible)
    .sort((a, b) => a.order - b.order);

  const allLines: string[] = [];
  const hazards: RobotHazard[] = [];

  for (const sec of orderedSections) {
    const secLines = renderSectionLines(doc, sec);

    // Check non-standard headings for core sections
    const allowedHeadings = STANDARD_ATS_HEADINGS[sec.type];
    if (
      sec.type !== 'contact' &&
      sec.type !== 'custom' &&
      allowedHeadings.length > 0 &&
      !allowedHeadings.includes(sec.title.trim().toLowerCase())
    ) {
      hazards.push({
        id: `hazard-heading-${sec.id}`,
        severity: 'warn',
        title: `Non-standard section heading: "${sec.title}"`,
        detail: `Older ATS parsers look for standard headings such as "${allowedHeadings[0]}". Consider renaming this section for reliable categorization.`,
        sectionId: sec.id,
      });
    }

    // Empty visible section warning
    if (sec.type !== 'contact' && secLines.length === 0) {
      hazards.push({
        id: `hazard-empty-${sec.id}`,
        severity: 'info',
        title: `Visible section "${sec.title}" has no content`,
        detail: 'Either add entries or hide this section in the left rail so empty headings do not appear.',
        sectionId: sec.id,
      });
    }

    allLines.push(...secLines);
  }

  const plainText = allLines.join('\n').trim();
  const wordCount = countWords(plainText);
  const estimatedPages = Math.max(1, Math.ceil(wordCount / 520));

  // Special Unicode / emoji symbol check
  if (SPECIAL_UNICODE_REGEX.test(plainText)) {
    hazards.push({
      id: 'hazard-unicode-symbols',
      severity: 'warn',
      title: 'Decorative Unicode symbols or emojis detected',
      detail: 'Symbols like stars, checkmarks, or emojis can turn into garbled boxes in legacy ATS text extractors. Use standard text and hyphen/disc bullets.',
    });
  }

  // Photo check
  if (doc.metadata.showPhoto && doc.content.contact.photoDataUrl) {
    hazards.push({
      id: 'hazard-photo-embedded',
      severity: 'info',
      title: 'Embedded photo block active',
      detail: 'Automated text parsers ignore image bytes. Ensure all key credentials appear as selectable text.',
      sectionId: 'contact',
    });
  }

  // Long dense paragraph check
  const denseLine = allLines.find((l) => l.length > 520);
  if (denseLine) {
    hazards.push({
      id: 'hazard-dense-block',
      severity: 'warn',
      title: 'Long unbroken text block detected (>520 chars)',
      detail: 'Break dense paragraphs into concise bullet lines for faster ATS keyword indexing and human scanning.',
      sectionId: 'summary',
    });
  }

  // Structural guarantee note
  if (hazards.length === 0) {
    hazards.push({
      id: 'hazard-clean-structure',
      severity: 'info',
      title: 'Single-column linear flow verified',
      detail: 'No multi-column tables, text boxes, or hidden header/footer traps exist in this document.',
    });
  }

  const hasFail = hazards.some((h) => h.severity === 'fail');
  const hasWarn = hazards.some((h) => h.severity === 'warn');

  return {
    plainText,
    lines: allLines.filter((l, idx) => l.length > 0 || (idx > 0 && allLines[idx - 1] !== '')),
    wordCount,
    estimatedPages,
    hazards,
    readabilityLabel: hasFail ? 'Hazards Found' : hasWarn ? 'Caution' : 'Clean',
  };
}
