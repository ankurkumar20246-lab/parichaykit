'use client';

import { AlertTriangle, Info } from 'lucide-react';
import type { LintFinding } from '@/lib/ats/weak-phrase-linter';

interface InlineLintStripProps {
  findings: LintFinding[];
  wordCount?: number;
}

/**
 * Calm inline linter chips displayed below resume bullets or summary prose.
 * Renders nothing when the text passes all deterministic checks.
 */
export function InlineLintStrip({ findings, wordCount }: InlineLintStripProps) {
  if (findings.length === 0 && (!wordCount || wordCount <= 22)) {
    return null;
  }

  return (
    <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
      {wordCount && wordCount > 22 ? (
        <span
          className={`inline-flex items-center rounded-sm border px-1.5 py-0.5 font-mono text-[11px] ${
            wordCount > 28
              ? 'border-[var(--rf-warn)]/40 bg-[var(--rf-warn-bg)] text-[var(--rf-warn)]'
              : 'border-[var(--rf-border)] bg-[var(--rf-surface-subtle)] text-[var(--rf-ink-faint)]'
          }`}
        >
          {wordCount} words
        </span>
      ) : null}

      {findings.map((finding) => {
        const isWarn = finding.severity === 'warn';
        return (
          <span
            key={`${finding.id}-${finding.matchedText ?? ''}`}
            title={finding.suggestion}
            className={`inline-flex items-center gap-1 rounded-sm border px-2 py-0.5 text-[11px] leading-snug ${
              isWarn
                ? 'border-[var(--rf-warn)]/35 bg-[var(--rf-warn-bg)] text-[var(--rf-warn)]'
                : 'border-[var(--rf-border)] bg-[var(--rf-surface-subtle)] text-[var(--rf-ink-muted)]'
            }`}
          >
            {isWarn ? (
              <AlertTriangle className="h-3 w-3 shrink-0" strokeWidth={1.75} />
            ) : (
              <Info className="h-3 w-3 shrink-0" strokeWidth={1.75} />
            )}
            <span>
              {finding.matchedText ? `"${finding.matchedText}": ` : ''}
              {finding.message}
            </span>
          </span>
        );
      })}
    </div>
  );
}
