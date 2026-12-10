/**
 * Strict XSS-safe inline formatting utilities.
 * Rich text is intentionally restricted to **bold**, *italic*, and bullet lines
 * so every resume remains 100% ATS-safe and exports cleanly to PDF & DOCX.
 */

export interface InlineSegment {
  text: string;
  bold: boolean;
  italic: boolean;
}

/**
 * Strips raw HTML tags and control characters from pasted or imported text.
 */
export function sanitizePlainText(input: string): string {
  return input
    .replace(/<[^>]*>/g, '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/\r\n?/g, '\n');
}

/**
 * Sanitizes a user URL to safe protocols only (https, http, mailto).
 * Allows bare domains (e.g. "linkedin.com/in/user") and leaves empty strings empty.
 */
export function sanitizeSafeUrl(raw: string): string {
  const trimmed = sanitizePlainText(raw).trim();
  if (!trimmed) return '';

  const lower = trimmed.toLowerCase();
  if (
    lower.startsWith('javascript:') ||
    lower.startsWith('data:') ||
    lower.startsWith('vbscript:')
  ) {
    return '';
  }

  return trimmed;
}

/**
 * Converts a display URL into an href-ready URL for anchor tags.
 */
export function toHrefUrl(raw: string): string {
  const safe = sanitizeSafeUrl(raw);
  if (!safe) return '';
  if (/^(https?:\/\/|mailto:)/i.test(safe)) {
    return safe;
  }
  return `https://${safe}`;
}

/**
 * Parses **bold** and *italic* inline markers into safe structured runs
 * for both React rendering and DOCX TextRun generation.
 */
export function parseInlineFormatting(raw: string): InlineSegment[] {
  const clean = sanitizePlainText(raw);
  if (!clean) return [];

  const segments: InlineSegment[] = [];
  const tokenRegex = /(\*\*[^*\n]+?\*\*|\*[^*\n]+?\*)/g;
  let lastIndex = 0;

  let match: RegExpExecArray | null;
  while ((match = tokenRegex.exec(clean)) !== null) {
    if (match.index > lastIndex) {
      segments.push({
        text: clean.slice(lastIndex, match.index),
        bold: false,
        italic: false,
      });
    }

    const token = match[0];
    if (token.startsWith('**') && token.endsWith('**')) {
      segments.push({
        text: token.slice(2, -2),
        bold: true,
        italic: false,
      });
    } else if (token.startsWith('*') && token.endsWith('*')) {
      segments.push({
        text: token.slice(1, -1),
        bold: false,
        italic: true,
      });
    }

    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < clean.length) {
    segments.push({
      text: clean.slice(lastIndex),
      bold: false,
      italic: false,
    });
  }

  return segments;
}

/**
 * Strips inline formatting markers (** and *) to return plain text for ATS scoring / previews.
 */
export function stripInlineMarkers(raw: string): string {
  return parseInlineFormatting(raw)
    .map((seg) => seg.text)
    .join('');
}

export interface SummaryBlock {
  type: 'paragraph' | 'bullets';
  lines: string[];
}

/**
 * Splits summary text into paragraphs and bullet lists (lines starting with "- " or "• ").
 */
export function parseSummaryBlocks(raw: string): SummaryBlock[] {
  const clean = sanitizePlainText(raw);
  if (!clean.trim()) return [];

  const lines = clean.split('\n');
  const blocks: SummaryBlock[] = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    const bulletMatch = /^(?:-|•|\*)\s+(.+)$/.exec(trimmed);
    if (bulletMatch && bulletMatch[1]) {
      const last = blocks[blocks.length - 1];
      if (last && last.type === 'bullets') {
        last.lines.push(bulletMatch[1]);
      } else {
        blocks.push({ type: 'bullets', lines: [bulletMatch[1]] });
      }
    } else {
      const last = blocks[blocks.length - 1];
      if (last && last.type === 'paragraph') {
        last.lines.push(trimmed);
      } else {
        blocks.push({ type: 'paragraph', lines: [trimmed] });
      }
    }
  }

  return blocks;
}

/**
 * Wraps or unwraps a selected range in **bold** or *italic* markers.
 */
export function applyInlineMarker(
  value: string,
  selectionStart: number,
  selectionEnd: number,
  marker: '**' | '*'
): { nextValue: string; nextStart: number; nextEnd: number } {
  const start = Math.max(0, Math.min(selectionStart, value.length));
  const end = Math.max(start, Math.min(selectionEnd, value.length));
  const selected = value.slice(start, end);

  if (!selected) {
    const placeholder = marker === '**' ? 'bold text' : 'italic text';
    const inserted = `${marker}${placeholder}${marker}`;
    const nextValue = value.slice(0, start) + inserted + value.slice(end);
    return {
      nextValue,
      nextStart: start + marker.length,
      nextEnd: start + marker.length + placeholder.length,
    };
  }

  // Toggle off if already wrapped inside markers
  if (
    selected.startsWith(marker) &&
    selected.endsWith(marker) &&
    selected.length > marker.length * 2
  ) {
    const unwrapped = selected.slice(marker.length, -marker.length);
    const nextValue = value.slice(0, start) + unwrapped + value.slice(end);
    return {
      nextValue,
      nextStart: start,
      nextEnd: start + unwrapped.length,
    };
  }

  const wrapped = `${marker}${selected}${marker}`;
  const nextValue = value.slice(0, start) + wrapped + value.slice(end);
  return {
    nextValue,
    nextStart: start + marker.length,
    nextEnd: start + marker.length + selected.length,
  };
}
