'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

export interface TabOption<T extends string> {
  value: T;
  label: string;
  icon?: React.ReactNode;
}

interface TabsBarProps<T extends string> {
  value: T;
  onChange: (value: T) => void;
  options: TabOption<T>[];
  className?: string;
}

export function TabsBar<T extends string>({
  value,
  onChange,
  options,
  className,
}: TabsBarProps<T>) {
  return (
    <div
      role="tablist"
      className={cn(
        'inline-flex w-full rounded-md border border-[var(--rf-border)] bg-[var(--rf-surface-subtle)] p-1 gap-1',
        className
      )}
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(opt.value)}
            className={cn(
              'flex-1 min-h-10 md:min-h-8 inline-flex items-center justify-center gap-1.5 rounded-sm px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer',
              active
                ? 'bg-[var(--rf-surface)] text-[var(--rf-ink)] border border-[var(--rf-border)]'
                : 'text-[var(--rf-ink-muted)] hover:text-[var(--rf-ink)] border border-transparent'
            )}
          >
            {opt.icon}
            <span>{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}
