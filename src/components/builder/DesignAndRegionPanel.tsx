'use client';

import * as React from 'react';
import {
  DOMAIN_PRESET_IDS,
  type AtsFontId,
  type DateFormatOption,
  type DomainPresetId,
  type ExperienceLevel,
  type MarginPreset,
  type PaperSize,
  type RegionCode,
  type ResumeDocument,
} from '@/types/resume';
import {
  ACCENT_COLOR_OPTIONS,
  ATS_FONT_OPTIONS,
  getTemplateById,
} from '@/lib/templates/registry';
import { REGION_LIST, REGION_CONFIGS } from '@/lib/presets/regions';
import { DOMAIN_PRESETS, getDomainPreset } from '@/lib/presets/domains';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { LayoutTemplate } from 'lucide-react';

const DOMAIN_LABELS: Record<DomainPresetId, string> = {
  'tech-it': 'Technology & IT',
  healthcare: 'Healthcare & Nursing',
  education: 'Teaching & Education',
  finance: 'Finance & Accounting',
  'sales-marketing': 'Sales & Marketing',
  'design-creative': 'Design & Creative',
  'government-psu': 'Government & PSU',
  trades: 'Trades & Skilled Labor',
  legal: 'Legal & Compliance',
  hospitality: 'Hospitality & Service',
  'engineering-non-it': 'Engineering (Civil / Mech / Core)',
  'customer-support': 'Customer Support',
  'admin-ops': 'Admin & Operations',
  'freelance-consulting': 'Freelance & Consulting',
  'research-academia': 'Research & Academia',
  'student-fresher': 'Student & Fresher',
};

interface DesignPanelProps {
  resume: ResumeDocument;
  onUpdateFormatting: (patch: Partial<ResumeDocument['formatting']>) => void;
  onOpenTemplateModal: () => void;
}

export function DesignPanel({
  resume,
  onUpdateFormatting,
  onOpenTemplateModal,
}: DesignPanelProps) {
  const currentTemplate = getTemplateById(resume.formatting.templateId);

  return (
    <div className="space-y-5">
      <div className="rounded-md border border-[var(--rf-border)] bg-[var(--rf-surface)] p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-xs font-medium text-[var(--rf-ink-muted)]">
              Active Template
            </p>
            <p className="font-serif text-base font-semibold text-[var(--rf-ink)]">
              {currentTemplate.name}
            </p>
            <p className="text-xs text-[var(--rf-pass)]">
              ATS Score: {currentTemplate.atsScore}/100
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={onOpenTemplateModal}>
            <LayoutTemplate className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>Switch</span>
          </Button>
        </div>
      </div>

      <div className="rounded-md border border-[var(--rf-border)] bg-[var(--rf-surface)] p-4 space-y-4">
        <div>
          <Label>Accent Color</Label>
          <div className="flex flex-wrap gap-2">
            {ACCENT_COLOR_OPTIONS.map((swatch) => {
              const selected =
                resume.formatting.accentColor.toLowerCase() ===
                swatch.hex.toLowerCase();
              return (
                <button
                  key={swatch.hex}
                  type="button"
                  onClick={() => onUpdateFormatting({ accentColor: swatch.hex })}
                  title={swatch.label}
                  aria-label={swatch.label}
                  className={`h-9 w-9 rounded-md border transition-transform cursor-pointer ${
                    selected
                      ? 'border-[var(--rf-ink)] ring-2 ring-[var(--rf-ink)]/30 scale-105'
                      : 'border-[var(--rf-border)]'
                  }`}
                  style={{ backgroundColor: swatch.hex }}
                />
              );
            })}
          </div>
        </div>

        <div>
          <Label htmlFor="rf-font-family">ATS-Safe Typeface</Label>
          <Select
            id="rf-font-family"
            value={resume.formatting.fontFamily}
            onChange={(e) =>
              onUpdateFormatting({ fontFamily: e.target.value as AtsFontId })
            }
          >
            {ATS_FONT_OPTIONS.map((f) => (
              <option key={f.id} value={f.id}>
                {f.label}
              </option>
            ))}
          </Select>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label htmlFor="rf-font-size">Font Size</Label>
            <Select
              id="rf-font-size"
              value={String(resume.formatting.fontSizePt)}
              onChange={(e) =>
                onUpdateFormatting({ fontSizePt: Number(e.target.value) })
              }
            >
              {[9.5, 10, 10.5, 11, 11.5, 12].map((pt) => (
                <option key={pt} value={pt}>
                  {pt} pt
                </option>
              ))}
            </Select>
          </div>

          <div>
            <Label htmlFor="rf-line-height">Line Spacing</Label>
            <Select
              id="rf-line-height"
              value={String(resume.formatting.lineHeight)}
              onChange={(e) =>
                onUpdateFormatting({ lineHeight: Number(e.target.value) })
              }
            >
              {[1.25, 1.35, 1.4, 1.5, 1.6].map((lh) => (
                <option key={lh} value={lh}>
                  {lh}x
                </option>
              ))}
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label htmlFor="rf-margins">Page Margins</Label>
            <Select
              id="rf-margins"
              value={resume.formatting.marginPreset}
              onChange={(e) =>
                onUpdateFormatting({
                  marginPreset: e.target.value as MarginPreset,
                })
              }
            >
              <option value="compact">Compact (12–13 mm)</option>
              <option value="standard">Standard (15–16 mm)</option>
              <option value="spacious">Spacious (20 mm)</option>
            </Select>
          </div>

          <div>
            <Label htmlFor="rf-paper-size">Paper Size</Label>
            <Select
              id="rf-paper-size"
              value={resume.formatting.paperSize}
              onChange={(e) =>
                onUpdateFormatting({ paperSize: e.target.value as PaperSize })
              }
            >
              <option value="A4">A4 (210 × 297 mm)</option>
              <option value="LETTER">US Letter (8.5 × 11 in)</option>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label htmlFor="rf-date-format">Date Format</Label>
            <Select
              id="rf-date-format"
              value={resume.formatting.dateFormat}
              onChange={(e) =>
                onUpdateFormatting({
                  dateFormat: e.target.value as DateFormatOption,
                })
              }
            >
              <option value="MMM YYYY">Nov 2026</option>
              <option value="MM/YYYY">11/2026</option>
              <option value="YYYY-MM">2026-11</option>
              <option value="YYYY">2026</option>
              <option value="DD MMM YYYY">27 Nov 2026</option>
            </Select>
          </div>

          <div>
            <Label htmlFor="rf-bullet-style">Bullet Marker</Label>
            <Select
              id="rf-bullet-style"
              value={resume.formatting.bulletStyle}
              onChange={(e) =>
                onUpdateFormatting({
                  bulletStyle: e.target.value as 'disc' | 'hyphen' | 'square',
                })
              }
            >
              <option value="disc">Round dot (•)</option>
              <option value="hyphen">Hyphen (-)</option>
              <option value="square">Square (▪)</option>
            </Select>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-[var(--rf-border)] pt-3">
          <div>
            <p className="text-sm font-medium text-[var(--rf-ink)]">
              Page 1 break guide
            </p>
            <p className="text-xs text-[var(--rf-ink-muted)]">
              Show dashed line at exact page boundary in preview.
            </p>
          </div>
          <Switch
            checked={resume.formatting.showPageBreakGuide}
            onCheckedChange={(checked) =>
              onUpdateFormatting({ showPageBreakGuide: checked })
            }
            aria-label="Toggle Page 1 break guide"
          />
        </div>
      </div>
    </div>
  );
}

interface RegionSetupPanelProps {
  resume: ResumeDocument;
  onApplyRegion: (region: RegionCode) => void;
  onApplyDomain?: (domain: DomainPresetId, reorder: boolean) => void;
  onUpdateMetadata: (patch: Partial<ResumeDocument['metadata']>) => void;
}

export function RegionSetupPanel({
  resume,
  onApplyRegion,
  onApplyDomain,
  onUpdateMetadata,
}: RegionSetupPanelProps) {
  const regionCfg = REGION_CONFIGS[resume.metadata.region];
  const domainCfg = getDomainPreset(resume.metadata.domain);

  return (
    <div className="space-y-4">
      <div className="rounded-md border border-[var(--rf-border)] bg-[var(--rf-surface)] p-4 space-y-4">
        <div>
          <Label htmlFor="rf-region">Target Region Standard</Label>
          <Select
            id="rf-region"
            value={resume.metadata.region}
            onChange={(e) => onApplyRegion(e.target.value as RegionCode)}
          >
            {REGION_LIST.map((r) => (
              <option key={r.code} value={r.code}>
                {r.label}
              </option>
            ))}
          </Select>
          <p className="mt-1.5 text-xs leading-relaxed text-[var(--rf-ink-muted)]">
            {regionCfg.notes}
          </p>
        </div>

        <div>
          <Label htmlFor="rf-domain">Profession / Field</Label>
          <Select
            id="rf-domain"
            value={resume.metadata.domain}
            onChange={(e) => {
              const nextDomain = e.target.value as DomainPresetId;
              if (onApplyDomain) {
                onApplyDomain(nextDomain, false);
              } else {
                onUpdateMetadata({ domain: nextDomain });
              }
            }}
          >
            {DOMAIN_PRESET_IDS.map((id) => (
              <option key={id} value={id}>
                {DOMAIN_PRESETS[id]?.label ?? DOMAIN_LABELS[id]}
              </option>
            ))}
          </Select>
          <p className="mt-1.5 text-xs leading-relaxed text-[var(--rf-ink-muted)]">
            {domainCfg.tagline}
          </p>
          {onApplyDomain ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="mt-2"
              onClick={() => onApplyDomain(resume.metadata.domain, true)}
            >
              Apply recommended section order for {domainCfg.label}
            </Button>
          ) : null}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label htmlFor="rf-level">Experience Level</Label>
            <Select
              id="rf-level"
              value={resume.metadata.experienceLevel}
              onChange={(e) =>
                onUpdateMetadata({
                  experienceLevel: e.target.value as ExperienceLevel,
                })
              }
            >
              <option value="student">Student / Fresher</option>
              <option value="entry">Entry Level (0–2 yrs)</option>
              <option value="mid">Mid Career (3–7 yrs)</option>
              <option value="senior">Senior (8+ yrs)</option>
              <option value="executive">Executive / Director</option>
              <option value="career-change">Career Change</option>
            </Select>
          </div>

          <div>
            <Label htmlFor="rf-doc-label">Document Label</Label>
            <Select
              id="rf-doc-label"
              value={resume.metadata.documentLabel}
              onChange={(e) =>
                onUpdateMetadata({
                  documentLabel: e.target.value as 'Resume' | 'CV',
                })
              }
            >
              <option value="Resume">Resume</option>
              <option value="CV">CV</option>
            </Select>
          </div>
        </div>
      </div>

      <div className="rounded-md border border-[var(--rf-border)] bg-[var(--rf-surface)] p-4 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-medium text-[var(--rf-ink)]">
              Optional profile photo
            </p>
            <p className="text-xs text-[var(--rf-ink-muted)]">
              Off by default for US, UK, India, and Australia ATS standards.
            </p>
          </div>
          <Switch
            checked={resume.metadata.showPhoto}
            onCheckedChange={(checked) =>
              onUpdateMetadata({ showPhoto: checked })
            }
            aria-label="Toggle optional profile photo"
          />
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-[var(--rf-border)] pt-3">
          <div>
            <p className="text-sm font-medium text-[var(--rf-ink)]">
              Optional personal details (DOB / Nationality)
            </p>
            <p className="text-xs text-[var(--rf-ink-muted)]">
              Kept off by default outside customary regions to avoid bias.
            </p>
          </div>
          <Switch
            checked={resume.metadata.showPersonalDetails}
            onCheckedChange={(checked) =>
              onUpdateMetadata({ showPersonalDetails: checked })
            }
            aria-label="Toggle optional personal details"
          />
        </div>
      </div>
    </div>
  );
}
