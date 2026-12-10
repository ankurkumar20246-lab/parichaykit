import * as React from 'react';
import { cn } from '@/lib/utils';

export type TextareaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement>;

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, ...props }, ref) => {
    return (
      <textarea
        ref={ref}
        className={cn(
          'flex min-h-[96px] w-full rounded-md border border-[var(--rf-border)] bg-[var(--rf-surface-subtle)] px-3 py-2.5 text-sm leading-relaxed text-[var(--rf-ink)] placeholder:text-[var(--rf-ink-faint)] transition-colors focus-visible:bg-[var(--rf-surface)] focus-visible:border-[var(--rf-accent)] focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50',
          className
        )}
        {...props}
      />
    );
  }
);
Textarea.displayName = 'Textarea';
