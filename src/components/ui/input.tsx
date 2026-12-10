import * as React from 'react';
import { cn } from '@/lib/utils';

export type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type = 'text', ...props }, ref) => {
    return (
      <input
        ref={ref}
        type={type}
        className={cn(
          'flex min-h-11 md:min-h-10 w-full rounded-md border border-[var(--rf-border)] bg-[var(--rf-surface-subtle)] px-3 py-2 text-sm text-[var(--rf-ink)] placeholder:text-[var(--rf-ink-faint)] transition-colors focus-visible:bg-[var(--rf-surface)] focus-visible:border-[var(--rf-accent)] focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50',
          className
        )}
        {...props}
      />
    );
  }
);
Input.displayName = 'Input';
