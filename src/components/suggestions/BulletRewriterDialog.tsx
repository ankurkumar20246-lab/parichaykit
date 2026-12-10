'use client';

import * as React from 'react';
import { Check, RefreshCw } from 'lucide-react';
import {
  rewriteBulletDeterministic,
  type BulletRewriteVariant,
} from '@/lib/ats/bullet-rewriter';
import { requestOptionalBulletAssist } from '@/lib/llm/assist-client';
import { Dialog } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';

interface BulletRewriterDialogProps {
  open: boolean;
  onClose: () => void;
  bulletText: string;
  targetKeyword?: string;
  onAccept: (nextText: string) => void;
}

export function BulletRewriterDialog({
  open,
  onClose,
  bulletText,
  targetKeyword,
  onAccept,
}: BulletRewriterDialogProps) {
  const [metrics, setMetrics] = React.useState<
    Partial<Record<'percent' | 'scale' | 'timeOrCost', string>>
  >({});
  const [customDraft, setCustomDraft] = React.useState(bulletText);
  const [modelVariants, setModelVariants] = React.useState<
    BulletRewriteVariant[] | null
  >(null);
  const [modelQuestions, setModelQuestions] = React.useState<string[]>([]);
  const [loadingModel, setLoadingModel] = React.useState(false);
  const [modelNote, setModelNote] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (open) {
      setCustomDraft(bulletText);
      setMetrics({});
      setModelVariants(null);
      setModelQuestions([]);
      setModelNote(null);
    }
  }, [open, bulletText]);

  const deterministic = React.useMemo(
    () =>
      rewriteBulletDeterministic({
        bulletText,
        targetKeyword,
        metricValues: metrics,
      }),
    [bulletText, targetKeyword, metrics]
  );

  const displayedVariants = modelVariants ?? deterministic.variants;

  const handleTryOptionalModel = async () => {
    setLoadingModel(true);
    setModelNote(null);
    try {
      const metricSummary = [metrics.percent, metrics.scale, metrics.timeOrCost]
        .filter(Boolean)
        .join(', ');
      const res = await requestOptionalBulletAssist({
        bulletText,
        targetKeywords: targetKeyword ? [targetKeyword] : undefined,
        metricHint: metricSummary || undefined,
      });

      if (!res) {
        setModelNote(
          'No optional writing model is connected or reachable right now — showing offline rule-based rewrites.'
        );
        return;
      }

      setModelVariants(
        res.variants.map((v, i) => ({
          id: `ext-${i}`,
          angle: v.angle,
          text: v.text,
        }))
      );
      setModelQuestions(res.missingMetricQuestions);
    } finally {
      setLoadingModel(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Rewrite Bullet Point"
      description="Strengthen phrasing using Action Verb + Task + Measurable Result. Never invent numbers — fill in only real metrics."
      maxWidthClass="max-w-2xl"
    >
      <div className="space-y-4">
        <div className="rounded-md border border-[var(--rf-border)] bg-[var(--rf-surface-subtle)] p-3 text-xs">
          <span className="font-medium text-[var(--rf-ink-muted)]">Original: </span>
          <span className="text-[var(--rf-ink)]">
            {bulletText.trim() || '(Empty bullet)'}
          </span>
        </div>

        {/* Missing Metric Prompts */}
        {!deterministic.hasExistingMetric && deterministic.metricPrompts.length > 0 ? (
          <div className="rounded-md border border-[var(--rf-border)] bg-[var(--rf-surface)] p-3 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold text-[var(--rf-ink)]">
                Add Real Numbers (Optional — fills drafts below automatically)
              </p>
              <Badge variant="warn">No numbers found yet</Badge>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {deterministic.metricPrompts.map((prompt) => (
                <div key={prompt.id}>
                  <Label htmlFor={`rw-${prompt.id}`} className="text-[11px]">
                    {prompt.label}
                  </Label>
                  <Input
                    id={`rw-${prompt.id}`}
                    value={metrics[prompt.id] ?? ''}
                    onChange={(e) =>
                      setMetrics((prev) => ({
                        ...prev,
                        [prompt.id]: e.target.value,
                      }))
                    }
                    placeholder={prompt.placeholder}
                  />
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {modelQuestions.length > 0 ? (
          <div className="rounded-md border border-[var(--rf-border)] bg-[var(--rf-surface-subtle)] p-3 text-xs space-y-1">
            <p className="font-medium text-[var(--rf-ink)]">Verify details before accepting:</p>
            <ul className="list-disc ps-4 text-[var(--rf-ink-muted)]">
              {modelQuestions.map((q, idx) => (
                <li key={idx}>{q}</li>
              ))}
            </ul>
          </div>
        ) : null}

        {/* Suggested Variants */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[var(--rf-ink)]">
              Suggested Versions
            </span>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={loadingModel}
              onClick={handleTryOptionalModel}
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loadingModel ? 'animate-spin' : ''}`}
                strokeWidth={1.5}
              />
              <span>Refresh with connected model</span>
            </Button>
          </div>

          {modelNote ? (
            <p className="text-[11px] text-[var(--rf-ink-muted)]">{modelNote}</p>
          ) : null}

          <div className="space-y-2">
            {displayedVariants.map((variant) => (
              <div
                key={variant.id}
                className="rounded-md border border-[var(--rf-border)] bg-[var(--rf-surface)] p-3 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="neutral">{variant.angle}</Badge>
                  <div className="flex items-center gap-1.5">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setCustomDraft(variant.text)}
                    >
                      Edit draft
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => {
                        onAccept(variant.text);
                        onClose();
                      }}
                    >
                      <Check className="h-3.5 w-3.5" strokeWidth={1.75} />
                      <span>Accept</span>
                    </Button>
                  </div>
                </div>
                <p className="text-xs leading-relaxed text-[var(--rf-ink)]">
                  {variant.text}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Direct Edit Before Accepting */}
        <div className="pt-2 border-t border-[var(--rf-border)] space-y-2">
          <Label htmlFor="rw-custom-draft">Or customize directly</Label>
          <Textarea
            id="rw-custom-draft"
            rows={2}
            value={customDraft}
            onChange={(e) => setCustomDraft(e.target.value)}
          />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Reject
            </Button>
            <Button
              type="button"
              onClick={() => {
                onAccept(customDraft.trim());
                onClose();
              }}
            >
              Use Edited Text
            </Button>
          </div>
        </div>
      </div>
    </Dialog>
  );
}
