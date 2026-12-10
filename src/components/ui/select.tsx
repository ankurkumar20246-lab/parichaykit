import * as React from 'react';
import { cn } from '@/lib/utils';

export type SelectProps = React.SelectHTMLAttributes<HTMLSelectElement>;

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, children, ...props }, ref) => {
    return (
      <select
        ref={ref}
        className={cn(
          'flex min-h-11 md:min-h-10 w-full rounded-md border border-[var(--rf-border)] bg-[var(--rf-surface-subtle)] px-3 py-2 text-sm text-[var(--rf-ink)] transition-colors focus-visible:bg-[var(--rf-surface)] focus-visible:border-[var(--rf-accent)] focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50',
          className
        )}
        {...props}
      >
        {children}
      </select>
    );
  }
);
Select.displayName = 'Select';
