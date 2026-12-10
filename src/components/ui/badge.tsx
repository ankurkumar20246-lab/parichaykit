import * as React from 'react';
import { cn } from '@/lib/utils';

export type BadgeVariant = 'neutral' | 'accent' | 'pass' | 'warn' | 'fail';

const BADGE_CLASSES: Record<BadgeVariant, string> = {
  neutral:
    'bg-[var(--rf-surface-subtle)] text-[var(--rf-ink-muted)] border-[var(--rf-border)]',
  accent:
    'bg-[var(--rf-accent-tint)] text-[var(--rf-accent)] border-[var(--rf-accent)]/25',
  pass: 'bg-[var(--rf-pass-bg)] text-[var(--rf-pass)] border-[var(--rf-pass)]/25',
  warn: 'bg-[var(--rf-warn-bg)] text-[var(--rf-warn)] border-[var(--rf-warn)]/25',
  fail: 'bg-[var(--rf-fail-bg)] text-[var(--rf-fail)] border-[var(--rf-fail)]/25',
};

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

export function Badge({
  className,
  variant = 'neutral',
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-sm border px-2 py-0.5 text-xs font-medium tracking-tight',
        BADGE_CLASSES[variant],
        className
      )}
      {...props}
    />
  );
}
