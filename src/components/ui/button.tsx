import * as React from 'react';
import { cn } from '@/lib/utils';

export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'outline'
  | 'ghost'
  | 'destructive';

export type ButtonSize = 'default' | 'sm' | 'lg' | 'icon';

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-[var(--rf-accent)] text-[var(--rf-accent-ink)] border border-[var(--rf-accent)] hover:bg-[var(--rf-accent-hover)] hover:border-[var(--rf-accent-hover)]',
  secondary:
    'bg-[var(--rf-surface-subtle)] text-[var(--rf-ink)] border border-[var(--rf-border)] hover:border-[var(--rf-border-strong)] hover:bg-[var(--rf-border)]/40',
  outline:
    'bg-[var(--rf-surface)] text-[var(--rf-ink)] border border-[var(--rf-border)] hover:bg-[var(--rf-surface-subtle)] hover:border-[var(--rf-border-strong)]',
  ghost:
    'bg-transparent text-[var(--rf-ink-muted)] border border-transparent hover:text-[var(--rf-ink)] hover:bg-[var(--rf-surface-subtle)]',
  destructive:
    'bg-[var(--rf-fail-bg)] text-[var(--rf-fail)] border border-[var(--rf-fail)]/30 hover:bg-[var(--rf-fail)] hover:text-white',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  default: 'min-h-11 px-4 py-2 text-sm',
  sm: 'min-h-11 md:min-h-9 px-3 py-1.5 text-xs',
  lg: 'min-h-12 px-6 py-3 text-base',
  icon: 'h-11 w-11 md:h-9 md:w-9 p-0',
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'default', type = 'button', ...props }, ref) => {
    return (
      <button
        ref={ref}
        type={type}
        className={cn(
          'inline-flex items-center justify-center gap-2 rounded-md font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--rf-accent)] disabled:pointer-events-none disabled:opacity-45 cursor-pointer select-none',
          VARIANT_CLASSES[variant],
          SIZE_CLASSES[size],
          className
        )}
        {...props}
      />
    );
  }
);
Button.displayName = 'Button';
