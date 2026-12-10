import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { DateFormatOption, MarginPreset } from '@/types/resume';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function createId(prefix = 'id'): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
}

const MONTH_NAMES_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

/**
 * Formats YYYY-MM or YYYY-MM-DD strings according to the chosen resume date format.
 * Preserves freeform strings (e.g. "Spring 2024") gracefully if not ISO-like.
 */
export function formatResumeDate(
  raw: string | undefined,
  format: DateFormatOption
): string {
  if (!raw) return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';

  const isoMatch = /^(\d{4})(?:-(\d{1,2}))?(?:-(\d{1,2}))?$/.exec(trimmed);
  if (!isoMatch) {
    return trimmed;
  }

  const year = isoMatch[1] ?? '';
  const monthNum = isoMatch[2] ? Number.parseInt(isoMatch[2], 10) : null;
  const dayNum = isoMatch[3] ? Number.parseInt(isoMatch[3], 10) : null;

  if (!monthNum || monthNum < 1 || monthNum > 12) {
    return year;
  }

  const monthPadded = String(monthNum).padStart(2, '0');
  const monthShort = MONTH_NAMES_SHORT[monthNum - 1] ?? monthPadded;
  const dayPadded = dayNum ? String(dayNum).padStart(2, '0') : '01';

  switch (format) {
    case 'MMM YYYY':
      return `${monthShort} ${year}`;
    case 'MM/YYYY':
      return `${monthPadded}/${year}`;
    case 'YYYY-MM':
      return `${year}-${monthPadded}`;
    case 'YYYY':
      return year;
    case 'DD MMM YYYY':
      return dayNum ? `${dayPadded} ${monthShort} ${year}` : `${monthShort} ${year}`;
    default:
      return `${monthShort} ${year}`;
  }
}

export function formatDateRange(
  startDate: string | undefined,
  endDate: string | undefined,
  isCurrent: boolean | undefined,
  format: DateFormatOption,
  presentLabel = 'Present'
): string {
  const start = formatResumeDate(startDate, format);
  const end = isCurrent ? presentLabel : formatResumeDate(endDate, format);

  if (start && end) return `${start} – ${end}`;
  if (start) return start;
  if (end) return end;
  return '';
}

export function getMarginMillimeters(preset: MarginPreset): {
  top: number;
  right: number;
  bottom: number;
  left: number;
} {
  switch (preset) {
    case 'compact':
      return { top: 12, right: 13, bottom: 12, left: 13 };
    case 'spacious':
      return { top: 20, right: 20, bottom: 20, left: 20 };
    case 'standard':
    default:
      return { top: 15, right: 16, bottom: 15, left: 16 };
  }
}

export function slugifyFilename(input: string, fallback = 'resume'): string {
  const cleaned = input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
  return cleaned || fallback;
}
