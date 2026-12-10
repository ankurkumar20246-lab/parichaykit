'use client';

import type { AtsReadinessReport } from '@/lib/ats/score-engine';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface AtsScoreCardProps {
  report: AtsReadinessReport;
  compact?: boolean;
}

export function AtsScoreCard({ report, compact = false }: AtsScoreCardProps) {
  const badgeVariant =
    report.overallScore >= 80
      ? 'pass'
      : report.overallScore >= 55
        ? 'warn'
        : 'fail';

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-3">
          <div>
            <CardTitle className="text-base">ATS & Health Readiness</CardTitle>
            <CardDescription>
              Deterministic rule-based analysis — runs locally in your browser.
            </CardDescription>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="font-mono text-2xl font-semibold text-[var(--rf-ink)] tabular-nums">
              {report.overallScore}
              <span className="text-xs font-normal text-[var(--rf-ink-faint)]">/100</span>
            </span>
            <Badge variant={badgeVariant}>{report.gradeLabel}</Badge>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 gap-3">
          {report.breakdown.map((item) => {
            const pct = Math.round((item.score / Math.max(1, item.maxScore)) * 100);
            const barColor =
              pct >= 80
                ? 'bg-[var(--rf-pass)]'
                : pct >= 55
                  ? 'bg-[var(--rf-warn)]'
                  : 'bg-[var(--rf-fail)]';

            return (
              <div key={item.id} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[var(--rf-ink)]">{item.label}</span>
                  <span className="font-mono text-[var(--rf-ink-muted)] tabular-nums">
                    {item.score}/{item.maxScore}
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--rf-surface-subtle)] border border-[var(--rf-border)]">
                  <div
                    className={`h-full transition-all ${barColor}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                {!compact ? (
                  <p className="text-[11px] text-[var(--rf-ink-faint)]">{item.note}</p>
                ) : null}
              </div>
            );
          })}
        </div>

        {!compact && report.lintSummary.totalBullets > 0 ? (
          <div className="rounded-md border border-[var(--rf-border)] bg-[var(--rf-surface-subtle)] p-3">
            <p className="text-xs font-medium text-[var(--rf-ink)] mb-2">
              Bullet & Wording Audit ({report.lintSummary.totalBullets} bullets scanned)
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[11px]">
              <div className="flex items-center justify-between rounded-sm bg-[var(--rf-surface)] px-2 py-1 border border-[var(--rf-border)]">
                <span className="text-[var(--rf-ink-muted)]">Weak phrases</span>
                <span className="font-mono font-medium text-[var(--rf-ink)]">
                  {report.lintSummary.weakPhrases + report.lintSummary.passiveVoice}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-sm bg-[var(--rf-surface)] px-2 py-1 border border-[var(--rf-border)]">
                <span className="text-[var(--rf-ink-muted)]">Clichés / "I"</span>
                <span className="font-mono font-medium text-[var(--rf-ink)]">
                  {report.lintSummary.cliches + report.lintSummary.firstPerson}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-sm bg-[var(--rf-surface)] px-2 py-1 border border-[var(--rf-border)]">
                <span className="text-[var(--rf-ink-muted)]">&gt;28 words</span>
                <span className="font-mono font-medium text-[var(--rf-ink)]">
                  {report.lintSummary.tooLong}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-sm bg-[var(--rf-surface)] px-2 py-1 border border-[var(--rf-border)]">
                <span className="text-[var(--rf-ink-muted)]">No metrics</span>
                <span className="font-mono font-medium text-[var(--rf-ink)]">
                  {report.lintSummary.noMetrics}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-sm bg-[var(--rf-surface)] px-2 py-1 border border-[var(--rf-border)]">
                <span className="text-[var(--rf-ink-muted)]">Repeat verbs</span>
                <span className="font-mono font-medium text-[var(--rf-ink)]">
                  {report.lintSummary.repeatedVerbs}
                </span>
              </div>
            </div>
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
