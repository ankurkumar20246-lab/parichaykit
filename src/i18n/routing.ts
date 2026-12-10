import { defineRouting } from 'next-intl/routing';

export const SUPPORTED_LOCALES = ['en'] as const;
export const RTL_LOCALES = new Set<string>(['ar']);

export function isRtlLocale(locale: string): boolean {
  return RTL_LOCALES.has(locale);
}

export const routing = defineRouting({
  locales: SUPPORTED_LOCALES,
  defaultLocale: 'en',
  localePrefix: 'as-needed',
});
