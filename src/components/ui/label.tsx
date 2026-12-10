import * as React from 'react';
import { cn } from '@/lib/utils';

export type LabelProps = React.LabelHTMLAttributes<HTMLLabelElement>;

export function Label({ className, ...props }: LabelProps) {
  return (
    <label
      className={cn(
        'block text-xs font-medium tracking-wide text-[var(--rf-ink-muted)] mb-1.5',
        className
      )}
      {...props}
    />
  );
}
