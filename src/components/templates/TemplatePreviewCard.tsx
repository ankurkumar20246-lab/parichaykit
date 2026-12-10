'use client';

import * as React from 'react';
import { Check, ShieldCheck } from 'lucide-react';
import type { ResumeDocument, TemplateConfig } from '@/types/resume';
import { ResumeSheet } from '@/components/templates/ResumeRenderer';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface TemplatePreviewCardProps {
  template: TemplateConfig;
  sampleResume: ResumeDocument;
  isSelected?: boolean;
  onSelect: (template: TemplateConfig) => void;
  selectLabel: string;
  selectedLabel: string;
  atsSafeLabel: string;
  categoryLabel: string;
}

export function TemplatePreviewCard({
  template,
  sampleResume,
  isSelected = false,
  onSelect,
  selectLabel,
  selectedLabel,
  atsSafeLabel,
  categoryLabel,
}: TemplatePreviewCardProps) {
  const previewDoc = React.useMemo<ResumeDocument>(
    () => ({
      ...sampleResume,
      formatting: {
        ...sampleResume.formatting,
        templateId: template.id,
        accentColor: template.defaultAccent,
        fontFamily: template.defaultFont,
      },
    }),
    [sampleResume, template]
  );

  return (
    <div
      className={cn(
        'flex flex-col rounded-lg border bg-[var(--rf-surface)] overflow-hidden transition-colors',
        isSelected
          ? 'border-[var(--rf-accent)] ring-1 ring-[var(--rf-accent)]'
          : 'border-[var(--rf-border)] hover:border-[var(--rf-border-strong)]'
      )}
    >
      {/* Scaled Paper Thumbnail */}
      <div className="relative h-64 w-full overflow-hidden border-b border-[var(--rf-border)] bg-[var(--rf-surface-subtle)] flex justify-center pt-4">
        <div
          className="origin-top pointer-events-none select-none"
          style={{
            transform: 'scale(0.31)',
            width: '794px',
          }}
        >
          <ResumeSheet resume={previewDoc} showPageBreakGuide={false} />
        </div>
        <div className="absolute top-2.5 end-2.5 flex items-center gap-1.5">
          <Badge variant="pass" className="bg-[var(--rf-surface)]">
            <ShieldCheck className="h-3 w-3" strokeWidth={1.5} />
            <span>
              {atsSafeLabel} {template.atsScore}/100
            </span>
          </Badge>
        </div>
      </div>

      {/* Metadata & Action */}
      <div className="flex flex-1 flex-col justify-between gap-3 p-4">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-serif text-base font-semibold text-[var(--rf-ink)]">
              {template.name}
            </h3>
            <Badge variant="neutral">{categoryLabel}</Badge>
          </div>
          <p className="text-xs leading-relaxed text-[var(--rf-ink-muted)]">
            {template.description}
          </p>
          {template.atsNotice ? (
            <p className="text-[11px] text-[var(--rf-warn)]">{template.atsNotice}</p>
          ) : null}
        </div>

        <Button
          variant={isSelected ? 'secondary' : 'primary'}
          size="sm"
          className="w-full"
          onClick={() => onSelect(template)}
        >
          {isSelected ? (
            <>
              <Check className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>{selectedLabel}</span>
            </>
          ) : (
            <span>{selectLabel}</span>
          )}
        </Button>
      </div>
    </div>
  );
}
