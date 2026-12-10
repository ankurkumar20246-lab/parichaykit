'use client';

import * as React from 'react';
import type {
  ResumeDocument,
  ResumeSectionMeta,
  TemplateConfig,
} from '@/types/resume';
import { getTemplateById, getAtsFontOption } from '@/lib/templates/registry';
import { formatDateRange, formatResumeDate, getMarginMillimeters } from '@/lib/utils';
import {
  parseInlineFormatting,
  parseSummaryBlocks,
  toHrefUrl,
} from '@/lib/validation/sanitize';

function InlineFormattedText({ text }: { text: string }) {
  const segments = parseInlineFormatting(text);
  return (
    <>
      {segments.map((seg, idx) => {
        if (seg.bold && seg.italic) {
          return (
            <strong key={idx}>
              <em>{seg.text}</em>
            </strong>
          );
        }
        if (seg.bold) {
          return <strong key={idx}>{seg.text}</strong>;
        }
        if (seg.italic) {
          return <em key={idx}>{seg.text}</em>;
        }
        return <React.Fragment key={idx}>{seg.text}</React.Fragment>;
      })}
    </>
  );
}

function SectionHeading({
  title,
  template,
  accentColor,
}: {
  title: string;
  template: TemplateConfig;
  accentColor: string;
}) {
  const headingCase = template.uppercaseHeadings ? 'uppercase tracking-wider' : '';

  if (template.sectionDivider === 'double') {
    return (
      <h2
        className={`rf-section-heading font-semibold pb-1 mb-2 border-b-2 border-double ${headingCase}`}
        style={{
          color: accentColor,
          borderColor: accentColor,
          fontSize: '1.05em',
        }}
      >
        {title}
      </h2>
    );
  }

  if (template.sectionDivider === 'left-accent') {
    return (
      <h2
        className={`rf-section-heading font-semibold ps-2.5 mb-2 border-s-[3px] ${headingCase}`}
        style={{
          color: accentColor,
          borderColor: accentColor,
          fontSize: '1.08em',
        }}
      >
        {title}
      </h2>
    );
  }

  if (template.sectionDivider === 'band') {
    return (
      <h2
        className={`rf-section-heading font-semibold px-2 py-0.5 mb-2 ${headingCase}`}
        style={{
          color: accentColor,
          backgroundColor: '#F4F2ED',
          borderBottom: `1px solid ${accentColor}`,
          fontSize: '1em',
        }}
      >
        {title}
      </h2>
    );
  }

  if (template.sectionDivider === 'minimal') {
    return (
      <h2
        className={`rf-section-heading font-semibold mb-1.5 ${headingCase}`}
        style={{ color: accentColor, fontSize: '1.05em' }}
      >
        {title}
      </h2>
    );
  }

  // Default 'line'
  return (
    <h2
      className={`rf-section-heading font-semibold pb-0.5 mb-2 border-b ${headingCase}`}
      style={{
        color: accentColor,
        borderColor: accentColor,
        fontSize: '1.05em',
      }}
    >
      {title}
    </h2>
  );
}

interface ResumeSheetProps {
  resume: ResumeDocument;
  isPrintTarget?: boolean;
  showPageBreakGuide?: boolean;
}

export function ResumeSheet({
  resume,
  isPrintTarget = false,
  showPageBreakGuide = true,
}: ResumeSheetProps) {
  const template = getTemplateById(resume.formatting.templateId);
  const fontOption = getAtsFontOption(resume.formatting.fontFamily);
  const accent = resume.formatting.accentColor || template.defaultAccent;
  const margins = getMarginMillimeters(resume.formatting.marginPreset);
  const dateFmt = resume.formatting.dateFormat;

  const pageWidthCss = resume.formatting.paperSize === 'LETTER' ? '8.5in' : '210mm';
  const pageHeightCss = resume.formatting.paperSize === 'LETTER' ? '11in' : '297mm';

  const sortedSections = [...resume.sections]
    .sort((a, b) => a.order - b.order)
    .filter((s) => s.visible);

  const bulletListClass =
    resume.formatting.bulletStyle === 'square'
      ? 'list-[square]'
      : resume.formatting.bulletStyle === 'hyphen'
        ? 'list-none'
        : 'list-disc';

  const renderBullets = (bullets: Array<{ id: string; text: string }>) => {
    const visibleBullets = bullets.filter((b) => b.text.trim().length > 0);
    if (visibleBullets.length === 0) return null;

    return (
      <ul
        className={`mt-1 space-y-0.5 ${
          resume.formatting.bulletStyle === 'hyphen' ? 'ps-3' : 'ps-5'
        } ${bulletListClass}`}
      >
        {visibleBullets.map((b) => (
          <li key={b.id} className="leading-snug">
            {resume.formatting.bulletStyle === 'hyphen' ? (
              <span className="me-1.5 text-[#57534E]">-</span>
            ) : null}
            <InlineFormattedText text={b.text} />
          </li>
        ))}
      </ul>
    );
  };

  const renderContactHeader = () => {
    const c = resume.content.contact;
    const locationStr = [c.city, c.state, c.country].filter(Boolean).join(', ');
    const contactItems: Array<{ label: string; href?: string }> = [];

    if (c.email) contactItems.push({ label: c.email, href: `mailto:${c.email}` });
    if (c.phone) contactItems.push({ label: c.phone });
    if (locationStr) contactItems.push({ label: locationStr });
    if (c.linkedin) contactItems.push({ label: c.linkedin, href: toHrefUrl(c.linkedin) });
    if (c.github) contactItems.push({ label: c.github, href: toHrefUrl(c.github) });
    if (c.website) contactItems.push({ label: c.website, href: toHrefUrl(c.website) });
    for (const link of c.customLinks ?? []) {
      if (link.url) {
        contactItems.push({
          label: link.label || link.url,
          href: toHrefUrl(link.url),
        });
      }
    }

    const personalBits: string[] = [];
    if (resume.metadata.showPersonalDetails) {
      if (c.dateOfBirth) personalBits.push(`DOB: ${c.dateOfBirth}`);
      if (c.nationality) personalBits.push(`Nationality: ${c.nationality}`);
      if (c.maritalStatus) personalBits.push(`Status: ${c.maritalStatus}`);
    }

    const isCenter = template.headerAlign === 'center';
    const isSplit = template.headerAlign === 'split';

    return (
      <header
        className={`mb-4 ${
          isCenter
            ? 'text-center'
            : isSplit
              ? 'flex flex-wrap items-start justify-between gap-3 border-b pb-3'
              : 'text-start'
        }`}
        style={isSplit ? { borderColor: accent } : undefined}
      >
        <div className={isSplit ? 'min-w-[220px] flex-1' : ''}>
          <div className="flex items-center gap-3">
            {resume.metadata.showPhoto && c.photoDataUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={c.photoDataUrl}
                alt={c.fullName || 'Profile photo'}
                className="h-14 w-14 rounded-sm object-cover border border-[#E5E2DC] shrink-0"
              />
            ) : null}
            <div className="flex-1">
              <h1
                className="font-bold tracking-tight text-[#1C1917]"
                style={{
                  fontSize: '1.9em',
                  lineHeight: 1.15,
                  color: template.engine === 'executive-centered' ? accent : '#1C1917',
                }}
              >
                {c.fullName || 'Your Name'}
              </h1>
              {c.targetTitle ? (
                <p
                  className="mt-0.5 font-medium"
                  style={{ fontSize: '1.08em', color: accent }}
                >
                  {c.targetTitle}
                </p>
              ) : null}
            </div>
          </div>
        </div>

        <div
          className={`text-[0.9em] text-[#44403C] ${
            isSplit
              ? 'text-end flex flex-col items-end gap-0.5'
              : `mt-1.5 flex flex-wrap gap-x-2.5 gap-y-0.5 ${isCenter ? 'justify-center' : ''}`
          }`}
        >
          {contactItems.map((item, idx) => (
            <React.Fragment key={`${item.label}-${idx}`}>
              {!isSplit && idx > 0 ? <span className="text-[#A8A29E]">·</span> : null}
              {item.href ? (
                <a
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline decoration-[#D6D3CD] underline-offset-2 hover:text-[#1C1917]"
                >
                  {item.label}
                </a>
              ) : (
                <span>{item.label}</span>
              )}
            </React.Fragment>
          ))}
          {personalBits.length > 0 ? (
            <div className="w-full text-[0.92em] text-[#57534E] mt-0.5">
              {personalBits.join(' · ')}
            </div>
          ) : null}
        </div>
      </header>
    );
  };

  const renderSectionBody = (section: ResumeSectionMeta) => {
    const content = resume.content;
    const itemSpacing = template.compactDensity ? 'space-y-2' : 'space-y-3';

    switch (section.type) {
      case 'contact':
        return null;

      case 'summary': {
        const blocks = parseSummaryBlocks(content.summary.text);
        if (blocks.length === 0) return null;
        return (
          <div className="space-y-1.5">
            {blocks.map((block, idx) =>
              block.type === 'bullets' ? (
                <ul key={idx} className={`ps-5 space-y-0.5 ${bulletListClass}`}>
                  {block.lines.map((line, li) => (
                    <li key={li}>
                      <InlineFormattedText text={line} />
                    </li>
                  ))}
                </ul>
              ) : (
                <p key={idx}>
                  <InlineFormattedText text={block.lines.join(' ')} />
                </p>
              )
            )}
          </div>
        );
      }

      case 'experience': {
        if (content.experience.length === 0) return null;
        return (
          <div className={itemSpacing}>
            {content.experience.map((item) => (
              <div key={item.id} className="rf-avoid-break">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                  <div className="font-semibold text-[#1C1917]">
                    {item.role || 'Role'}
                    {item.company ? (
                      <span className="font-normal text-[#44403C]">
                        {' '}
                        — {item.company}
                      </span>
                    ) : null}
                    {item.employmentType ? (
                      <span className="font-normal text-[#78716C] text-[0.9em]">
                        {' '}
                        ({item.employmentType})
                      </span>
                    ) : null}
                  </div>
                  <div className="text-[0.9em] text-[#57534E] shrink-0">
                    {[
                      formatDateRange(
                        item.startDate,
                        item.endDate,
                        item.isCurrent,
                        dateFmt
                      ),
                      item.location,
                    ]
                      .filter(Boolean)
                      .join(' | ')}
                  </div>
                </div>
                {item.summary ? (
                  <p className="mt-0.5 text-[#44403C]">
                    <InlineFormattedText text={item.summary} />
                  </p>
                ) : null}
                {renderBullets(item.bullets)}
              </div>
            ))}
          </div>
        );
      }

      case 'education': {
        if (content.education.length === 0) return null;
        return (
          <div className={itemSpacing}>
            {content.education.map((edu) => (
              <div key={edu.id} className="rf-avoid-break">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                  <div className="font-semibold text-[#1C1917]">
                    {[edu.degree, edu.fieldOfStudy].filter(Boolean).join(' in ') ||
                      'Degree'}
                    {edu.institution ? (
                      <span className="font-normal text-[#44403C]">
                        {' '}
                        — {edu.institution}
                      </span>
                    ) : null}
                  </div>
                  <div className="text-[0.9em] text-[#57534E] shrink-0">
                    {[
                      formatDateRange(
                        edu.startDate,
                        edu.endDate,
                        edu.isCurrent,
                        dateFmt
                      ),
                      edu.location,
                    ]
                      .filter(Boolean)
                      .join(' | ')}
                  </div>
                </div>
                {edu.grade || edu.honors ? (
                  <div className="text-[0.92em] text-[#44403C] mt-0.5">
                    {[edu.grade ? `Grade: ${edu.grade}` : '', edu.honors]
                      .filter(Boolean)
                      .join(' · ')}
                  </div>
                ) : null}
                {edu.coursework ? (
                  <div className="text-[0.92em] text-[#57534E] mt-0.5">
                    <span className="font-medium text-[#44403C]">Coursework: </span>
                    {edu.coursework}
                  </div>
                ) : null}
                {renderBullets(edu.bullets)}
              </div>
            ))}
          </div>
        );
      }

      case 'skills': {
        const groups = content.skills.filter((g) => g.items.length > 0);
        if (groups.length === 0) return null;
        return (
          <div className="space-y-1">
            {groups.map((grp) => (
              <div key={grp.id} className="leading-snug">
                {grp.category ? (
                  <span className="font-semibold text-[#1C1917]">
                    {grp.category}:{' '}
                  </span>
                ) : null}
                <span className="text-[#292524]">{grp.items.join(', ')}</span>
              </div>
            ))}
          </div>
        );
      }

      case 'certifications': {
        if (content.certifications.length === 0) return null;
        return (
          <ul className="space-y-1">
            {content.certifications.map((cert) => (
              <li
                key={cert.id}
                className="flex flex-wrap items-baseline justify-between gap-x-3"
              >
                <div>
                  <span className="font-semibold text-[#1C1917]">{cert.name}</span>
                  {cert.issuer ? (
                    <span className="text-[#44403C]"> — {cert.issuer}</span>
                  ) : null}
                  {cert.credentialId ? (
                    <span className="text-[0.88em] text-[#57534E]">
                      {' '}
                      (ID: {cert.credentialId})
                    </span>
                  ) : null}
                </div>
                {cert.issueDate ? (
                  <span className="text-[0.9em] text-[#57534E]">
                    {formatResumeDate(cert.issueDate, dateFmt)}
                    {cert.expiryDate
                      ? ` – ${formatResumeDate(cert.expiryDate, dateFmt)}`
                      : ''}
                  </span>
                ) : null}
              </li>
            ))}
          </ul>
        );
      }

      case 'projects': {
        if (content.projects.length === 0) return null;
        return (
          <div className={itemSpacing}>
            {content.projects.map((proj) => (
              <div key={proj.id} className="rf-avoid-break">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                  <div>
                    <span className="font-semibold text-[#1C1917]">
                      {proj.name || 'Project'}
                    </span>
                    {proj.role ? (
                      <span className="text-[#44403C]"> · {proj.role}</span>
                    ) : null}
                    {proj.technologies.length > 0 ? (
                      <span className="text-[0.9em] text-[#57534E]">
                        {' '}
                        ({proj.technologies.join(', ')})
                      </span>
                    ) : null}
                  </div>
                  <div className="text-[0.9em] text-[#57534E]">
                    {proj.url ? (
                      <a
                        href={toHrefUrl(proj.url)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline decoration-[#D6D3CD]"
                      >
                        {proj.url}
                      </a>
                    ) : (
                      formatDateRange(
                        proj.startDate,
                        proj.endDate,
                        proj.isCurrent,
                        dateFmt
                      )
                    )}
                  </div>
                </div>
                {renderBullets(proj.bullets)}
              </div>
            ))}
          </div>
        );
      }

      case 'internships': {
        if (content.internships.length === 0) return null;
        return (
          <div className={itemSpacing}>
            {content.internships.map((item) => (
              <div key={item.id} className="rf-avoid-break">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                  <div className="font-semibold text-[#1C1917]">
                    {item.role || 'Intern'}
                    {item.organization ? (
                      <span className="font-normal text-[#44403C]">
                        {' '}
                        — {item.organization}
                      </span>
                    ) : null}
                  </div>
                  <div className="text-[0.9em] text-[#57534E]">
                    {[
                      formatDateRange(
                        item.startDate,
                        item.endDate,
                        item.isCurrent,
                        dateFmt
                      ),
                      item.location,
                    ]
                      .filter(Boolean)
                      .join(' | ')}
                  </div>
                </div>
                {renderBullets(item.bullets)}
              </div>
            ))}
          </div>
        );
      }

      case 'achievements': {
        if (content.achievements.length === 0) return null;
        return (
          <ul className="space-y-1.5">
            {content.achievements.map((ach) => (
              <li key={ach.id} className="rf-avoid-break">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                  <div>
                    <span className="font-semibold text-[#1C1917]">{ach.title}</span>
                    {ach.issuer ? (
                      <span className="text-[#44403C]"> — {ach.issuer}</span>
                    ) : null}
                  </div>
                  {ach.date ? (
                    <span className="text-[0.9em] text-[#57534E]">
                      {formatResumeDate(ach.date, dateFmt)}
                    </span>
                  ) : null}
                </div>
                {ach.description ? (
                  <p className="text-[#292524] mt-0.5">
                    <InlineFormattedText text={ach.description} />
                  </p>
                ) : null}
              </li>
            ))}
          </ul>
        );
      }

      case 'languages': {
        if (content.languages.length === 0) return null;
        return (
          <div className="flex flex-wrap gap-x-4 gap-y-1">
            {content.languages.map((lang) => (
              <span key={lang.id}>
                <span className="font-semibold text-[#1C1917]">{lang.language}</span>
                <span className="text-[#57534E] capitalize">
                  {' '}
                  ({lang.proficiency})
                </span>
              </span>
            ))}
          </div>
        );
      }

      case 'volunteering': {
        if (content.volunteering.length === 0) return null;
        return (
          <div className={itemSpacing}>
            {content.volunteering.map((vol) => (
              <div key={vol.id} className="rf-avoid-break">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                  <div className="font-semibold text-[#1C1917]">
                    {vol.role}
                    {vol.organization ? (
                      <span className="font-normal text-[#44403C]">
                        {' '}
                        — {vol.organization}
                      </span>
                    ) : null}
                  </div>
                  <div className="text-[0.9em] text-[#57534E]">
                    {[
                      formatDateRange(
                        vol.startDate,
                        vol.endDate,
                        vol.isCurrent,
                        dateFmt
                      ),
                      vol.location,
                    ]
                      .filter(Boolean)
                      .join(' | ')}
                  </div>
                </div>
                {renderBullets(vol.bullets)}
              </div>
            ))}
          </div>
        );
      }

      case 'publications': {
        if (content.publications.length === 0) return null;
        return (
          <div className={itemSpacing}>
            {content.publications.map((pub) => (
              <div key={pub.id} className="rf-avoid-break">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                  <div className="font-semibold text-[#1C1917]">{pub.title}</div>
                  {pub.date ? (
                    <span className="text-[0.9em] text-[#57534E]">
                      {formatResumeDate(pub.date, dateFmt)}
                    </span>
                  ) : null}
                </div>
                <div className="text-[0.92em] text-[#44403C]">
                  {[pub.authors, pub.venue, pub.doi ? `DOI: ${pub.doi}` : '']
                    .filter(Boolean)
                    .join(' · ')}
                </div>
                {pub.summary ? (
                  <p className="mt-0.5 text-[#292524]">
                    <InlineFormattedText text={pub.summary} />
                  </p>
                ) : null}
              </div>
            ))}
          </div>
        );
      }

      case 'extracurriculars': {
        if (content.extracurriculars.length === 0) return null;
        return (
          <div className={itemSpacing}>
            {content.extracurriculars.map((ext) => (
              <div key={ext.id} className="rf-avoid-break">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                  <div className="font-semibold text-[#1C1917]">
                    {ext.activity}
                    {ext.role ? (
                      <span className="font-normal text-[#44403C]">
                        {' '}
                        · {ext.role}
                      </span>
                    ) : null}
                    {ext.organization ? (
                      <span className="font-normal text-[#57534E]">
                        {' '}
                        — {ext.organization}
                      </span>
                    ) : null}
                  </div>
                  <div className="text-[0.9em] text-[#57534E]">
                    {formatDateRange(ext.startDate, ext.endDate, false, dateFmt)}
                  </div>
                </div>
                {renderBullets(ext.bullets)}
              </div>
            ))}
          </div>
        );
      }

      case 'declaration': {
        const d = content.declaration;
        if (!d.text.trim()) return null;
        return (
          <div className="rf-avoid-break space-y-2 text-[0.95em]">
            <p>{d.text}</p>
            <div className="flex items-end justify-between pt-2 text-[#44403C]">
              <div>
                {d.place ? <div>Place: {d.place}</div> : null}
                {d.date ? <div>Date: {d.date}</div> : null}
              </div>
              {d.signatureName ? (
                <div className="text-end font-semibold text-[#1C1917]">
                  ({d.signatureName})
                </div>
              ) : null}
            </div>
          </div>
        );
      }

      case 'custom': {
        const custom = content.customSections[section.id];
        if (!custom || custom.items.length === 0) return null;
        return (
          <div className={itemSpacing}>
            {custom.items.map((item) => (
              <div key={item.id} className="rf-avoid-break">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                  <div className="font-semibold text-[#1C1917]">
                    {item.title}
                    {item.subtitle ? (
                      <span className="font-normal text-[#44403C]">
                        {' '}
                        — {item.subtitle}
                      </span>
                    ) : null}
                  </div>
                  <div className="text-[0.9em] text-[#57534E]">
                    {[item.date, item.location].filter(Boolean).join(' | ')}
                  </div>
                </div>
                {item.description ? (
                  <p className="mt-0.5 text-[#292524]">
                    <InlineFormattedText text={item.description} />
                  </p>
                ) : null}
                {renderBullets(item.bullets)}
              </div>
            ))}
          </div>
        );
      }

      default:
        return null;
    }
  };

  return (
    <article
      id={isPrintTarget ? 'resume-print-sheet' : undefined}
      className="relative bg-white text-[#1C1917] border border-[#E5E2DC] box-border"
      style={{
        width: pageWidthCss,
        minHeight: pageHeightCss,
        paddingTop: `${margins.top}mm`,
        paddingRight: `${margins.right}mm`,
        paddingBottom: `${margins.bottom}mm`,
        paddingLeft: `${margins.left}mm`,
        fontFamily: fontOption.cssFamily,
        fontSize: `${resume.formatting.fontSizePt}pt`,
        lineHeight: resume.formatting.lineHeight,
      }}
    >
      {/* Visual Page 1 End Guide inside interactive preview (hidden on print) */}
      {showPageBreakGuide && resume.formatting.showPageBreakGuide ? (
        <div
          aria-hidden="true"
          className="rf-page-break-guide no-print pointer-events-none absolute inset-x-0 z-10 flex items-center"
          style={{ top: pageHeightCss }}
        >
          <div className="w-full border-t border-dashed border-[#B91C1C]/70" />
          <span className="absolute end-3 -translate-y-1/2 rounded-sm border border-[#B91C1C]/40 bg-[#FDF0F0] px-2 py-0.5 font-mono text-[10px] font-medium text-[#B91C1C]">
            Page 1 ends here ({resume.formatting.paperSize === 'LETTER' ? '11 in' : '297 mm'})
          </span>
        </div>
      ) : null}

      {renderContactHeader()}

      <div className={template.compactDensity ? 'space-y-3' : 'space-y-4'}>
        {sortedSections.map((sec) => {
          if (sec.type === 'contact') return null;
          const body = renderSectionBody(sec);
          if (!body) return null;
          return (
            <section key={sec.id} className="space-y-1.5">
              <SectionHeading
                title={sec.title}
                template={template}
                accentColor={accent}
              />
              {body}
            </section>
          );
        })}
      </div>
    </article>
  );
}
