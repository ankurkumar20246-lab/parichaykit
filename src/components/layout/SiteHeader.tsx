'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { FileText, Moon, ShieldCheck, Sun } from 'lucide-react';
import { Link, usePathname } from '@/i18n/navigation';
import { useTheme } from '@/components/layout/ThemeProvider';
import { cn } from '@/lib/utils';

const NAV_ITEMS = [
  { href: '/', key: 'home' as const },
  { href: '/resumes', key: 'resumes' as const },
  { href: '/templates', key: 'templates' as const },
  { href: '/upload', key: 'upload' as const },
  { href: '/job-match', key: 'jobMatch' as const },
  { href: '/guide', key: 'guide' as const },
  { href: '/privacy', key: 'privacy' as const },
];

export function SiteHeader() {
  const t = useTranslations('Nav');
  const tc = useTranslations('Common');
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="no-print sticky top-0 z-30 border-b border-[var(--rf-border)] bg-[var(--rf-surface)]">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-[var(--rf-ink)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--rf-accent)]"
          >
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[var(--rf-border)] bg-[var(--rf-surface-subtle)] text-[var(--rf-accent)]">
              <FileText className="h-4 w-4" strokeWidth={1.5} />
            </span>
            <span className="font-serif text-lg font-semibold tracking-tight">
              {tc('appName')}
            </span>
          </Link>

          <nav aria-label="Main navigation" className="hidden md:flex items-center gap-1">
            {NAV_ITEMS.map((item) => {
              const isActive =
                item.href === '/'
                  ? pathname === '/'
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'rounded-md px-3 py-1.5 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-[var(--rf-accent-tint)] text-[var(--rf-accent)]'
                      : 'text-[var(--rf-ink-muted)] hover:bg-[var(--rf-surface-subtle)] hover:text-[var(--rf-ink)]'
                  )}
                >
                  {t(item.key)}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <div className="hidden lg:inline-flex items-center gap-1.5 rounded-sm border border-[var(--rf-border)] bg-[var(--rf-surface-subtle)] px-2.5 py-1 text-xs text-[var(--rf-ink-muted)]">
            <ShieldCheck className="h-3.5 w-3.5 text-[var(--rf-pass)]" strokeWidth={1.5} />
            <span>{tc('privacyNotice')}</span>
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={t('toggleTheme')}
            title={t('toggleTheme')}
            className="inline-flex h-11 w-11 md:h-9 md:w-9 items-center justify-center rounded-md border border-[var(--rf-border)] bg-[var(--rf-surface)] text-[var(--rf-ink-muted)] hover:bg-[var(--rf-surface-subtle)] hover:text-[var(--rf-ink)] cursor-pointer transition-colors"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4" strokeWidth={1.5} />
            ) : (
              <Moon className="h-4 w-4" strokeWidth={1.5} />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
