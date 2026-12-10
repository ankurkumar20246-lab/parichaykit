'use client';

import * as React from 'react';
import { AlertTriangle, Check, Copy, Info, ShieldAlert } from 'lucide-react';
import type { RobotViewResult } from '@/lib/ats/robot-view';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

interface RobotViewPanelProps {
  report: RobotViewResult;
}

export function RobotViewPanel({ report }: RobotViewPanelProps) {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(report.plainText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked in non-HTTPS contexts
    }
  };

  const badgeVariant =
    report.readabilityLabel === 'Clean'
      ? 'pass'
      : report.readabilityLabel === 'Caution'
        ? 'warn'
        : 'fail';

  const lines = report.plainText ? report.plainText.split('\n') : [];

  return (
    <div className="space-y-4 p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-[var(--rf-border)] bg-[var(--rf-surface)] p-4">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="font-serif text-base font-semibold text-[var(--rf-ink)]">
              See What the Robot Sees
            </h3>
            <Badge variant={badgeVariant}>{report.readabilityLabel}</Badge>
          </div>
          <p className="text-xs text-[var(--rf-ink-muted)] mt-1">
            Linear plain-text extraction order as parsed by applicant tracking systems ({report.wordCount} words · ~{report.estimatedPages} page{report.estimatedPages > 1 ? 's' : ''}).
          </p>
        </div>

        <Button type="button" variant="outline" size="sm" onClick={handleCopy}>
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-[var(--rf-pass)]" strokeWidth={1.75} />
              <span>Copied text</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>Copy plain text</span>
            </>
          )}
        </Button>
      </div>

      {/* Parser Hazard Warnings */}
      <div className="space-y-2">
        {report.hazards.map((hazard) => {
          const Icon =
            hazard.severity === 'fail'
              ? ShieldAlert
              : hazard.severity === 'warn'
                ? AlertTriangle
                : Info;

          const containerStyle =
            hazard.severity === 'fail'
              ? 'border-[var(--rf-fail)]/30 bg-[var(--rf-fail-bg)] text-[var(--rf-fail)]'
              : hazard.severity === 'warn'
                ? 'border-[var(--rf-warn)]/30 bg-[var(--rf-warn-bg)] text-[var(--rf-warn)]'
                : 'border-[var(--rf-border)] bg-[var(--rf-surface)] text-[var(--rf-ink-muted)]';

          return (
            <div
              key={hazard.id}
              className={`flex items-start gap-2.5 rounded-md border p-3 text-xs ${containerStyle}`}
            >
              <Icon className="h-4 w-4 mt-0.5 shrink-0" strokeWidth={1.75} />
              <div>
                <p className="font-semibold text-[var(--rf-ink)]">{hazard.title}</p>
                <p className="text-[var(--rf-ink-muted)] mt-0.5 leading-relaxed">
                  {hazard.detail}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Linear Monospace Extraction Preview */}
      <div className="rounded-md border border-[var(--rf-border)] bg-[var(--rf-surface)] overflow-hidden">
        <div className="border-b border-[var(--rf-border)] bg-[var(--rf-surface-subtle)] px-3 py-2 flex items-center justify-between text-[11px] font-mono text-[var(--rf-ink-muted)]">
          <span>RAW_ATS_TEXT_STREAM.txt</span>
          <span>{lines.length} lines</span>
        </div>
        <div className="max-h-[540px] overflow-auto p-4 font-mono text-xs leading-relaxed text-[var(--rf-ink)]">
          {lines.length > 0 ? (
            lines.map((line, idx) => (
              <div key={idx} className="grid grid-cols-[2.25rem_1fr] gap-2">
                <span className="select-none text-end text-[var(--rf-ink-faint)]">
                  {idx + 1}
                </span>
                <span className="whitespace-pre-wrap break-words">
                  {line || '\u00A0'}
                </span>
              </div>
            ))
          ) : (
            <p className="text-[var(--rf-ink-faint)]">
              Add content in the editor to preview raw plain-text ATS extraction.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
