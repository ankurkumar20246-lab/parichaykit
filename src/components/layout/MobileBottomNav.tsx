'use client';

import { useTranslations } from 'next-intl';
import { FolderOpen, Home, LayoutTemplate, ShieldCheck } from 'lucide-react';
import { Link, usePathname } from '@/i18n/navigation';
import { cn } from '@/lib/utils';

export function MobileBottomNav() {
  const t = useTranslations('Nav');
  const pathname = usePathname();

  // Builder renders its own dedicated mobile sticky action bar
  if (pathname.startsWith('/builder/')) {
    return null;
  }

  const items = [
    { href: '/', label: t('home'), icon: Home },
    { href: '/resumes', label: t('resumes'), icon: FolderOpen },
    { href: '/templates', label: t('templates'), icon: LayoutTemplate },
    { href: '/privacy', label: t('privacy'), icon: ShieldCheck },
  ];

  return (
    <nav
      aria-label="Mobile navigation"
      className="no-print md:hidden fixed inset-x-0 bottom-0 z-30 border-t border-[var(--rf-border)] bg-[var(--rf-surface)]"
    >
      <div className="grid grid-cols-4">
        {items.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex min-h-14 flex-col items-center justify-center gap-1 px-2 py-1.5 text-[11px] font-medium transition-colors',
                active
                  ? 'text-[var(--rf-accent)] bg-[var(--rf-accent-tint)]/50'
                  : 'text-[var(--rf-ink-muted)] hover:text-[var(--rf-ink)]'
              )}
            >
              <Icon className="h-4 w-4" strokeWidth={1.5} />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
