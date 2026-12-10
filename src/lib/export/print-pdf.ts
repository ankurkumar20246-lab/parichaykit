import type { MarginPreset, PaperSize } from '@/types/resume';
import { getMarginMillimeters, slugifyFilename } from '@/lib/utils';

const PRINT_STYLE_ELEMENT_ID = 'rf-dynamic-print-page-style';

/**
 * Updates the injected @page CSS rule so browser Print-to-PDF applies exact
 * paper dimensions (A4 vs US Letter) and user-configured margins across all pages.
 */
export function syncPrintPageStyles(
  paperSize: PaperSize,
  marginPreset: MarginPreset
): void {
  if (typeof document === 'undefined') return;

  const margins = getMarginMillimeters(marginPreset);
  const pageSizeCss = paperSize === 'LETTER' ? 'letter portrait' : 'A4 portrait';
  const css = `
@media print {
  @page {
    size: ${pageSizeCss};
    margin: ${margins.top}mm ${margins.right}mm ${margins.bottom}mm ${margins.left}mm;
  }
}
`.trim();

  let styleEl = document.getElementById(PRINT_STYLE_ELEMENT_ID) as HTMLStyleElement | null;
  if (!styleEl) {
    styleEl = document.createElement('style');
    styleEl.id = PRINT_STYLE_ELEMENT_ID;
    document.head.appendChild(styleEl);
  }
  styleEl.textContent = css;
}

/**
 * Triggers browser print-to-PDF with clean suggested filename and exact @page rules.
 */
export function triggerResumePdfPrint(options: {
  paperSize: PaperSize;
  marginPreset: MarginPreset;
  suggestedTitle: string;
}): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  syncPrintPageStyles(options.paperSize, options.marginPreset);

  const originalTitle = document.title;
  const cleanName = slugifyFilename(options.suggestedTitle, 'resume')
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join('_');

  document.title = cleanName;

  const restore = () => {
    document.title = originalTitle;
    window.removeEventListener('afterprint', restore);
  };

  window.addEventListener('afterprint', restore);
  window.print();

  // Safety fallback if afterprint does not fire in certain environments
  window.setTimeout(() => {
    document.title = originalTitle;
  }, 1500);
}
