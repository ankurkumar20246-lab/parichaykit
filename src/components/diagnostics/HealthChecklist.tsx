'use client';

import * as React from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  FileText,
  XCircle,
} from 'lucide-react';
import type { HealthCheckItem } from '@/types/resume';
import type { ResumeHealthReport } from '@/lib/ats/health-checklist';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface HealthChecklistProps {
  health: ResumeHealthReport;
  onFixIssue?: (item: HealthCheckItem) => void;
}

type FilterMode = 'all' | 'issues' | 'pass';

export function HealthChecklist({ health, onFixIssue }: HealthChecklistProps) {
  const [filter, setFilter] = React.useState<FilterMode>('all');

  const filtered = React.useMemo(() => {
    if (filter === 'issues') {
      return health.checks.filter((c) => c.severity !== 'pass');
    }
    if (filter === 'pass') {
      return health.checks.filter((c) => c.severity === 'pass');
    }
    return health.checks;
  }, [health.checks, filter]);

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <CardTitle className="text-base">Resume Health Checklist</CardTitle>
            <CardDescription>
              {health.failCount} critical, {health.warnCount} warnings, {health.passCount} passed
            </CardDescription>
          </div>
          <div className="flex items-center gap-1">
            {(
              [
                { id: 'all', label: `All (${health.checks.length})` },
                { id: 'issues', label: `Issues (${health.failCount + health.warnCount})` },
                { id: 'pass', label: `Passed (${health.passCount})` },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setFilter(opt.id)}
                className={`min-h-8 rounded-sm px-2.5 text-xs font-medium transition-colors cursor-pointer ${
                  filter === opt.id
                    ? 'bg-[var(--rf-accent)] text-[var(--rf-accent-ink)]'
                    : 'border border-[var(--rf-border)] bg-[var(--rf-surface-subtle)] text-[var(--rf-ink-muted)] hover:text-[var(--rf-ink)]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        <div className="space-y-2">
          {filtered.map((item) => {
            const Icon =
              item.severity === 'pass'
                ? CheckCircle2
                : item.severity === 'warn'
                  ? AlertTriangle
                  : XCircle;

            const iconColor =
              item.severity === 'pass'
                ? 'text-[var(--rf-pass)]'
                : item.severity === 'warn'
                  ? 'text-[var(--rf-warn)]'
                  : 'text-[var(--rf-fail)]';

            return (
              <div
                key={item.id}
                className="flex items-start justify-between gap-3 rounded-md border border-[var(--rf-border)] bg-[var(--rf-surface)] p-3"
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  <Icon className={`h-4 w-4 mt-0.5 shrink-0 ${iconColor}`} strokeWidth={1.75} />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-semibold text-[var(--rf-ink)]">
                        {item.label}
                      </span>
                      <Badge
                        variant={
                          item.severity === 'pass'
                            ? 'pass'
                            : item.severity === 'warn'
                              ? 'warn'
                              : 'fail'
                        }
                      >
                        {item.severity.toUpperCase()}
                      </Badge>
                    </div>
                    <p className="text-xs text-[var(--rf-ink-muted)] mt-0.5 leading-relaxed">
                      {item.detail}
                    </p>
                  </div>
                </div>

                {onFixIssue && item.severity !== 'pass' && item.focusSectionId ? (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => onFixIssue(item)}
                    className="shrink-0"
                  >
                    <span>Fix it</span>
                    <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                  </Button>
                ) : null}
              </div>
            );
          })}
        </div>

        {/* File Naming Convention Tip */}
        <div className="flex items-start gap-2.5 rounded-md border border-[var(--rf-border)] bg-[var(--rf-surface-subtle)] p-3">
          <FileText className="h-4 w-4 text-[var(--rf-accent)] mt-0.5 shrink-0" strokeWidth={1.5} />
          <div className="text-xs">
            <span className="font-medium text-[var(--rf-ink)]">
              Recommended export filename:{' '}
            </span>
            <code className="font-mono text-[11px] bg-[var(--rf-surface)] border border-[var(--rf-border)] px-1.5 py-0.5 rounded-sm text-[var(--rf-ink)]">
              {health.suggestedFilename}
            </code>
            <p className="text-[11px] text-[var(--rf-ink-faint)] mt-1">
              Avoid generic names like &ldquo;resume_final_v2.pdf&rdquo; so hiring managers recognize your file immediately.
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
