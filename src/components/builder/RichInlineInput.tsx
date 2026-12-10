'use client';

import * as React from 'react';
import { Bold, Italic, List } from 'lucide-react';
import { applyInlineMarker } from '@/lib/validation/sanitize';
import { cn } from '@/lib/utils';

interface RichInlineInputProps {
  id?: string;
  value: string;
  onChange: (nextValue: string) => void;
  placeholder?: string;
  multiline?: boolean;
  allowBulletInsert?: boolean;
  rows?: number;
  className?: string;
  ariaLabel?: string;
}

/**
 * ATS-safe formatted text field supporting strictly Bold (**text**), Italic (*text*),
 * and line bullets ("- ") when allowBulletInsert is enabled.
 */
export function RichInlineInput({
  id,
  value,
  onChange,
  placeholder,
  multiline = false,
  allowBulletInsert = false,
  rows = 3,
  className,
  ariaLabel,
}: RichInlineInputProps) {
  const inputRef = React.useRef<HTMLInputElement | HTMLTextAreaElement | null>(
    null
  );

  const handleMarker = (marker: '**' | '*') => {
    const el = inputRef.current;
    const start = el?.selectionStart ?? value.length;
    const end = el?.selectionEnd ?? value.length;
    const { nextValue, nextStart, nextEnd } = applyInlineMarker(
      value,
      start,
      end,
      marker
    );
    onChange(nextValue);

    window.requestAnimationFrame(() => {
      if (!inputRef.current) return;
      inputRef.current.focus();
      inputRef.current.setSelectionRange(nextStart, nextEnd);
    });
  };

  const handleInsertBullet = () => {
    const el = inputRef.current;
    const start = el?.selectionStart ?? value.length;
    const prefix = start === 0 || value[start - 1] === '\n' ? '- ' : '\n- ';
    const nextValue = value.slice(0, start) + prefix + value.slice(start);
    onChange(nextValue);

    window.requestAnimationFrame(() => {
      if (!inputRef.current) return;
      const cursor = start + prefix.length;
      inputRef.current.focus();
      inputRef.current.setSelectionRange(cursor, cursor);
    });
  };

  const sharedClasses = cn(
    'w-full rounded-b-md border border-t-0 border-[var(--rf-border)] bg-[var(--rf-surface-subtle)] px-3 py-2 text-sm text-[var(--rf-ink)] placeholder:text-[var(--rf-ink-faint)] focus-visible:bg-[var(--rf-surface)] focus-visible:border-[var(--rf-accent)] focus-visible:outline-none',
    className
  );

  return (
    <div className="w-full">
      <div className="flex items-center justify-between rounded-t-md border border-[var(--rf-border)] bg-[var(--rf-surface)] px-2 py-1">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => handleMarker('**')}
            title="Bold (**text**)"
            aria-label="Bold"
            className="inline-flex h-8 w-8 items-center justify-center rounded-sm text-[var(--rf-ink-muted)] hover:bg-[var(--rf-surface-subtle)] hover:text-[var(--rf-ink)] cursor-pointer"
          >
            <Bold className="h-3.5 w-3.5" strokeWidth={1.75} />
          </button>
          <button
            type="button"
            onClick={() => handleMarker('*')}
            title="Italic (*text*)"
            aria-label="Italic"
            className="inline-flex h-8 w-8 items-center justify-center rounded-sm text-[var(--rf-ink-muted)] hover:bg-[var(--rf-surface-subtle)] hover:text-[var(--rf-ink)] cursor-pointer"
          >
            <Italic className="h-3.5 w-3.5" strokeWidth={1.75} />
          </button>
          {allowBulletInsert && multiline ? (
            <button
              type="button"
              onClick={handleInsertBullet}
              title="Insert bullet line"
              aria-label="Insert bullet line"
              className="inline-flex h-8 w-8 items-center justify-center rounded-sm text-[var(--rf-ink-muted)] hover:bg-[var(--rf-surface-subtle)] hover:text-[var(--rf-ink)] cursor-pointer"
            >
              <List className="h-3.5 w-3.5" strokeWidth={1.75} />
            </button>
          ) : null}
        </div>
        <span className="text-[11px] font-mono text-[var(--rf-ink-faint)]">
          ATS-safe text
        </span>
      </div>

      {multiline ? (
        <textarea
          id={id}
          ref={inputRef as React.RefObject<HTMLTextAreaElement>}
          rows={rows}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          aria-label={ariaLabel}
          className={cn(sharedClasses, 'leading-relaxed resize-y')}
        />
      ) : (
        <input
          id={id}
          ref={inputRef as React.RefObject<HTMLInputElement>}
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          aria-label={ariaLabel}
          className={cn(sharedClasses, 'min-h-11 md:min-h-10')}
        />
      )}
    </div>
  );
}
