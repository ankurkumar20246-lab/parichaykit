import {
  AlignmentType,
  BorderStyle,
  Document,
  HeadingLevel,
  Packer,
  Paragraph,
  TabStopType,
  TextRun,
  convertMillimetersToTwip,
} from 'docx';
import type { ResumeBullet, ResumeDocument, ResumeSectionMeta } from '@/types/resume';
import { getAtsFontOption, getTemplateById } from '@/lib/templates/registry';
import {
  formatDateRange,
  formatResumeDate,
  getMarginMillimeters,
  slugifyFilename,
} from '@/lib/utils';
import {
  parseInlineFormatting,
  parseSummaryBlocks,
} from '@/lib/validation/sanitize';

function hexNoHash(hex: string): string {
  return hex.replace(/^#/, '') || '1C1917';
}

function toTextRuns(
  raw: string,
  font: string,
  sizeHalfPt: number,
  color = '1C1917',
  forceBold = false
): TextRun[] {
  const segments = parseInlineFormatting(raw);
  if (segments.length === 0) {
    return [new TextRun({ text: '', font, size: sizeHalfPt, color })];
  }
  return segments.map(
    (seg) =>
      new TextRun({
        text: seg.text,
        bold: forceBold || seg.bold,
        italics: seg.italic,
        font,
        size: sizeHalfPt,
        color,
      })
  );
}

/**
 * Generates an ATS-safe single-column .docx resume directly in the browser ($0 server cost)
 * and triggers a file download.
 */
export async function exportResumeToDocx(resume: ResumeDocument): Promise<void> {
  const template = getTemplateById(resume.formatting.templateId);
  const fontOption = getAtsFontOption(resume.formatting.fontFamily);
  const fontName = fontOption.docxFontName;
  const baseSizeHalfPt = Math.round(resume.formatting.fontSizePt * 2);
  const accentHex = hexNoHash(resume.formatting.accentColor || template.defaultAccent);
  const margins = getMarginMillimeters(resume.formatting.marginPreset);
  const dateFmt = resume.formatting.dateFormat;

  const pageWidthMm = resume.formatting.paperSize === 'LETTER' ? 215.9 : 210;
  const pageHeightMm = resume.formatting.paperSize === 'LETTER' ? 279.4 : 297;
  const usableWidthTwip = convertMillimetersToTwip(
    pageWidthMm - margins.left - margins.right
  );

  const children: Paragraph[] = [];

  // 1. Contact Header
  const c = resume.content.contact;
  const align =
    template.headerAlign === 'center'
      ? AlignmentType.CENTER
      : AlignmentType.LEFT;

  children.push(
    new Paragraph({
      alignment: align,
      spacing: { after: 60 },
      children: [
        new TextRun({
          text: c.fullName || 'Your Name',
          bold: true,
          font: fontName,
          size: baseSizeHalfPt + 14,
          color: '1C1917',
        }),
      ],
    })
  );

  if (c.targetTitle) {
    children.push(
      new Paragraph({
        alignment: align,
        spacing: { after: 80 },
        children: [
          new TextRun({
            text: c.targetTitle,
            bold: true,
            font: fontName,
            size: baseSizeHalfPt + 2,
            color: accentHex,
          }),
        ],
      })
    );
  }

  const locationStr = [c.city, c.state, c.country].filter(Boolean).join(', ');
  const contactParts = [
    c.email,
    c.phone,
    locationStr,
    c.linkedin,
    c.github,
    c.website,
    ...(c.customLinks ?? []).map((l) => l.url),
  ].filter(Boolean);

  if (contactParts.length > 0) {
    children.push(
      new Paragraph({
        alignment: align,
        spacing: { after: 140 },
        children: [
          new TextRun({
            text: contactParts.join('  |  '),
            font: fontName,
            size: Math.max(16, baseSizeHalfPt - 2),
            color: '57534E',
          }),
        ],
      })
    );
  }

  if (resume.metadata.showPersonalDetails) {
    const personalBits = [
      c.dateOfBirth ? `DOB: ${c.dateOfBirth}` : '',
      c.nationality ? `Nationality: ${c.nationality}` : '',
      c.maritalStatus ? `Status: ${c.maritalStatus}` : '',
    ].filter(Boolean);
    if (personalBits.length > 0) {
      children.push(
        new Paragraph({
          alignment: align,
          spacing: { after: 120 },
          children: [
            new TextRun({
              text: personalBits.join('  |  '),
              font: fontName,
              size: Math.max(16, baseSizeHalfPt - 2),
              color: '57534E',
            }),
          ],
        })
      );
    }
  }

  const addSectionHeading = (title: string) => {
    const headingText = template.uppercaseHeadings ? title.toUpperCase() : title;
    children.push(
      new Paragraph({
        heading: HeadingLevel.HEADING_2,
        keepNext: true,
        spacing: { before: 200, after: 80 },
        border: {
          bottom: {
            style:
              template.sectionDivider === 'double'
                ? BorderStyle.DOUBLE
                : BorderStyle.SINGLE,
            size: template.sectionDivider === 'double' ? 6 : 4,
            color: accentHex,
          },
        },
        children: [
          new TextRun({
            text: headingText,
            bold: true,
            font: fontName,
            size: baseSizeHalfPt + 2,
            color: accentHex,
          }),
        ],
      })
    );
  };

  const addBullets = (bullets: ResumeBullet[]) => {
    for (const b of bullets) {
      if (!b.text.trim()) continue;
      children.push(
        new Paragraph({
          bullet: { level: 0 },
          spacing: { after: 40 },
          children: toTextRuns(b.text, fontName, baseSizeHalfPt),
        })
      );
    }
  };

  const addSplitRow = (leftText: string, leftSub: string, rightText: string) => {
    const runs: TextRun[] = [
      new TextRun({
        text: leftText,
        bold: true,
        font: fontName,
        size: baseSizeHalfPt,
        color: '1C1917',
      }),
    ];
    if (leftSub) {
      runs.push(
        new TextRun({
          text: ` — ${leftSub}`,
          font: fontName,
          size: baseSizeHalfPt,
          color: '44403C',
        })
      );
    }
    if (rightText) {
      runs.push(
        new TextRun({
          text: `\t${rightText}`,
          font: fontName,
          size: Math.max(16, baseSizeHalfPt - 2),
          color: '57534E',
        })
      );
    }

    children.push(
      new Paragraph({
        keepNext: true,
        spacing: { before: 100, after: 40 },
        tabStops: [
          {
            type: TabStopType.RIGHT,
            position: usableWidthTwip,
          },
        ],
        children: runs,
      })
    );
  };

  const renderSection = (section: ResumeSectionMeta) => {
    const content = resume.content;

    switch (section.type) {
      case 'contact':
        return;

      case 'summary': {
        const blocks = parseSummaryBlocks(content.summary.text);
        if (blocks.length === 0) return;
        addSectionHeading(section.title);
        for (const block of blocks) {
          if (block.type === 'bullets') {
            for (const line of block.lines) {
              children.push(
                new Paragraph({
                  bullet: { level: 0 },
                  spacing: { after: 40 },
                  children: toTextRuns(line, fontName, baseSizeHalfPt),
                })
              );
            }
          } else {
            children.push(
              new Paragraph({
                spacing: { after: 80 },
                children: toTextRuns(
                  block.lines.join(' '),
                  fontName,
                  baseSizeHalfPt
                ),
              })
            );
          }
        }
        return;
      }

      case 'experience': {
        if (content.experience.length === 0) return;
        addSectionHeading(section.title);
        for (const item of content.experience) {
          const right = [
            formatDateRange(item.startDate, item.endDate, item.isCurrent, dateFmt),
            item.location,
          ]
            .filter(Boolean)
            .join(' | ');
          addSplitRow(item.role || 'Role', item.company, right);
          if (item.summary) {
            children.push(
              new Paragraph({
                spacing: { after: 40 },
                children: toTextRuns(item.summary, fontName, baseSizeHalfPt),
              })
            );
          }
          addBullets(item.bullets);
        }
        return;
      }

      case 'education': {
        if (content.education.length === 0) return;
        addSectionHeading(section.title);
        for (const edu of content.education) {
          const leftTitle =
            [edu.degree, edu.fieldOfStudy].filter(Boolean).join(' in ') ||
            'Degree';
          const right = [
            formatDateRange(edu.startDate, edu.endDate, edu.isCurrent, dateFmt),
            edu.location,
          ]
            .filter(Boolean)
            .join(' | ');
          addSplitRow(leftTitle, edu.institution, right);
          const metaLine = [
            edu.grade ? `Grade: ${edu.grade}` : '',
            edu.honors ?? '',
            edu.coursework ? `Coursework: ${edu.coursework}` : '',
          ]
            .filter(Boolean)
            .join(' · ');
          if (metaLine) {
            children.push(
              new Paragraph({
                spacing: { after: 40 },
                children: [
                  new TextRun({
                    text: metaLine,
                    font: fontName,
                    size: Math.max(16, baseSizeHalfPt - 2),
                    color: '57534E',
                  }),
                ],
              })
            );
          }
          addBullets(edu.bullets);
        }
        return;
      }

      case 'skills': {
        const groups = content.skills.filter((g) => g.items.length > 0);
        if (groups.length === 0) return;
        addSectionHeading(section.title);
        for (const grp of groups) {
          const runs: TextRun[] = [];
          if (grp.category) {
            runs.push(
              new TextRun({
                text: `${grp.category}: `,
                bold: true,
                font: fontName,
                size: baseSizeHalfPt,
                color: '1C1917',
              })
            );
          }
          runs.push(
            new TextRun({
              text: grp.items.join(', '),
              font: fontName,
              size: baseSizeHalfPt,
              color: '292524',
            })
          );
          children.push(
            new Paragraph({
              spacing: { after: 50 },
              children: runs,
            })
          );
        }
        return;
      }

      case 'certifications': {
        if (content.certifications.length === 0) return;
        addSectionHeading(section.title);
        for (const cert of content.certifications) {
          const right = cert.issueDate
            ? formatResumeDate(cert.issueDate, dateFmt)
            : '';
          addSplitRow(cert.name, cert.issuer, right);
        }
        return;
      }

      case 'projects': {
        if (content.projects.length === 0) return;
        addSectionHeading(section.title);
        for (const proj of content.projects) {
          const sub =
            proj.technologies.length > 0
              ? proj.technologies.join(', ')
              : proj.role ?? '';
          const right =
            proj.url ||
            formatDateRange(proj.startDate, proj.endDate, proj.isCurrent, dateFmt);
          addSplitRow(proj.name || 'Project', sub, right);
          addBullets(proj.bullets);
        }
        return;
      }

      case 'internships': {
        if (content.internships.length === 0) return;
        addSectionHeading(section.title);
        for (const item of content.internships) {
          const right = [
            formatDateRange(item.startDate, item.endDate, item.isCurrent, dateFmt),
            item.location,
          ]
            .filter(Boolean)
            .join(' | ');
          addSplitRow(item.role || 'Intern', item.organization, right);
          addBullets(item.bullets);
        }
        return;
      }

      case 'achievements': {
        if (content.achievements.length === 0) return;
        addSectionHeading(section.title);
        for (const ach of content.achievements) {
          const right = ach.date ? formatResumeDate(ach.date, dateFmt) : '';
          addSplitRow(ach.title, ach.issuer ?? '', right);
          if (ach.description) {
            children.push(
              new Paragraph({
                spacing: { after: 50 },
                children: toTextRuns(ach.description, fontName, baseSizeHalfPt),
              })
            );
          }
        }
        return;
      }

      case 'languages': {
        if (content.languages.length === 0) return;
        addSectionHeading(section.title);
        children.push(
          new Paragraph({
            spacing: { after: 60 },
            children: [
              new TextRun({
                text: content.languages
                  .map((l) => `${l.language} (${l.proficiency})`)
                  .join('   ·   '),
                font: fontName,
                size: baseSizeHalfPt,
                color: '1C1917',
              }),
            ],
          })
        );
        return;
      }

      case 'volunteering': {
        if (content.volunteering.length === 0) return;
        addSectionHeading(section.title);
        for (const vol of content.volunteering) {
          const right = [
            formatDateRange(vol.startDate, vol.endDate, vol.isCurrent, dateFmt),
            vol.location ?? '',
          ]
            .filter(Boolean)
            .join(' | ');
          addSplitRow(vol.role, vol.organization, right);
          addBullets(vol.bullets);
        }
        return;
      }

      case 'publications': {
        if (content.publications.length === 0) return;
        addSectionHeading(section.title);
        for (const pub of content.publications) {
          const right = pub.date ? formatResumeDate(pub.date, dateFmt) : '';
          addSplitRow(pub.title, pub.venue, right);
          if (pub.authors || pub.doi) {
            children.push(
              new Paragraph({
                spacing: { after: 40 },
                children: [
                  new TextRun({
                    text: [pub.authors, pub.doi ? `DOI: ${pub.doi}` : '']
                      .filter(Boolean)
                      .join(' · '),
                    font: fontName,
                    size: Math.max(16, baseSizeHalfPt - 2),
                    color: '57534E',
                  }),
                ],
              })
            );
          }
          if (pub.summary) {
            children.push(
              new Paragraph({
                spacing: { after: 50 },
                children: toTextRuns(pub.summary, fontName, baseSizeHalfPt),
              })
            );
          }
        }
        return;
      }

      case 'extracurriculars': {
        if (content.extracurriculars.length === 0) return;
        addSectionHeading(section.title);
        for (const ext of content.extracurriculars) {
          const right = formatDateRange(ext.startDate, ext.endDate, false, dateFmt);
          addSplitRow(ext.activity, ext.organization ?? ext.role ?? '', right);
          addBullets(ext.bullets);
        }
        return;
      }

      case 'declaration': {
        const d = content.declaration;
        if (!d.text.trim()) return;
        addSectionHeading(section.title);
        children.push(
          new Paragraph({
            spacing: { after: 80 },
            children: [
              new TextRun({
                text: d.text,
                font: fontName,
                size: baseSizeHalfPt,
                color: '1C1917',
              }),
            ],
          })
        );
        const footerLeft = [
          d.place ? `Place: ${d.place}` : '',
          d.date ? `Date: ${d.date}` : '',
        ]
          .filter(Boolean)
          .join('   ');
        if (footerLeft || d.signatureName) {
          addSplitRow(footerLeft, '', d.signatureName ? `(${d.signatureName})` : '');
        }
        return;
      }

      case 'custom': {
        const custom = content.customSections[section.id];
        if (!custom || custom.items.length === 0) return;
        addSectionHeading(section.title);
        for (const item of custom.items) {
          const right = [item.date ?? '', item.location ?? '']
            .filter(Boolean)
            .join(' | ');
          addSplitRow(item.title, item.subtitle ?? '', right);
          if (item.description) {
            children.push(
              new Paragraph({
                spacing: { after: 40 },
                children: toTextRuns(item.description, fontName, baseSizeHalfPt),
              })
            );
          }
          addBullets(item.bullets);
        }
      }
    }
  };

  const sortedSections = [...resume.sections]
    .sort((a, b) => a.order - b.order)
    .filter((s) => s.visible);

  for (const section of sortedSections) {
    renderSection(section);
  }

  const doc = new Document({
    creator: 'ResumeForge',
    title: resume.title,
    sections: [
      {
        properties: {
          page: {
            size: {
              width: convertMillimetersToTwip(pageWidthMm),
              height: convertMillimetersToTwip(pageHeightMm),
            },
            margin: {
              top: convertMillimetersToTwip(margins.top),
              right: convertMillimetersToTwip(margins.right),
              bottom: convertMillimetersToTwip(margins.bottom),
              left: convertMillimetersToTwip(margins.left),
            },
          },
        },
        children,
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  const url = URL.createObjectURL(blob);
  const filename = `${slugifyFilename(
    resume.content.contact.fullName || resume.title,
    'resume'
  )}.docx`;

  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
