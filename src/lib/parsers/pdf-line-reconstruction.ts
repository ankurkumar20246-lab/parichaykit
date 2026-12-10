/**
 * Pure X/Y coordinate line reconstruction for PDF text items.
 * Handles Y-coordinate jitter and detects two-column layouts so multi-column
 * resumes are read column-by-column instead of scrambled across rows.
 */

export interface PositionedTextSpan {
  str: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface PageReconstructionResult {
  lines: string[];
  detectedMultiColumn: boolean;
}

function buildLinesFromSpans(spans: PositionedTextSpan[]): string[] {
  if (spans.length === 0) return [];

  // PDF coordinates have Y increasing upward: sort top-to-bottom first
  const sorted = [...spans].sort((a, b) => b.y - a.y || a.x - b.x);
  const rows: Array<{ y: number; height: number; items: PositionedTextSpan[] }> = [];

  for (const span of sorted) {
    if (!span.str) continue;
    const h = span.height > 0 ? span.height : 10;
    const tolerance = Math.max(3, Math.min(7, h * 0.45));
    const existing = rows.find((r) => Math.abs(r.y - span.y) <= tolerance);
    if (existing) {
      existing.items.push(span);
    } else {
      rows.push({ y: span.y, height: h, items: [span] });
    }
  }

  rows.sort((a, b) => b.y - a.y);

  const lines: string[] = [];
  for (const row of rows) {
    row.items.sort((a, b) => a.x - b.x);
    let line = '';
    let prevEnd = 0;

    for (const item of row.items) {
      const piece = item.str;
      if (!piece) continue;

      if (!line) {
        line = piece.trimStart();
      } else {
        const gap = item.x - prevEnd;
        const needsSpace =
          gap > 2.2 && !line.endsWith(' ') && !piece.startsWith(' ');
        line += (needsSpace ? ' ' : '') + piece;
      }

      const estimatedWidth =
        item.width > 0 ? item.width : piece.length * Math.max(4, item.height * 0.48);
      prevEnd = item.x + estimatedWidth;
    }

    const trimmed = line.replace(/\s+/g, ' ').trim();
    if (trimmed) {
      lines.push(trimmed);
    }
  }

  return lines;
}

/**
 * Checks whether a page splits cleanly into two vertical columns across most of its body.
 */
function findTwoColumnGutter(
  spans: PositionedTextSpan[],
  pageWidth: number
): number | null {
  if (spans.length < 10 || pageWidth <= 100) return null;

  const nonEmpty = spans.filter((s) => s.str.trim().length > 0);
  if (nonEmpty.length < 10) return null;

  const minGutter = pageWidth * 0.32;
  const maxGutter = pageWidth * 0.65;
  let bestGutter: number | null = null;
  let bestBalance = 0;

  for (let x = minGutter; x <= maxGutter; x += 12) {
    let crossing = 0;
    const leftYs = new Set<number>();
    const rightYs = new Set<number>();

    for (const s of nonEmpty) {
      const w = s.width > 0 ? s.width : s.str.length * 4.5;
      const start = s.x;
      const end = s.x + w;
      const roundedY = Math.round(s.y / 6) * 6;

      if (start < x - 4 && end > x + 4) {
        crossing++;
      } else if (end <= x + 4) {
        leftYs.add(roundedY);
      } else if (start >= x - 4) {
        rightYs.add(roundedY);
      }
    }

    const crossingRatio = crossing / nonEmpty.length;
    if (crossingRatio <= 0.1 && leftYs.size >= 4 && rightYs.size >= 4) {
      const balance = Math.min(leftYs.size, rightYs.size);
      if (balance > bestBalance) {
        bestBalance = balance;
        bestGutter = x;
      }
    }
  }

  return bestGutter;
}

/**
 * Reconstructs clean reading-order lines from positioned PDF text spans.
 */
export function reconstructPageLines(
  spans: PositionedTextSpan[],
  pageWidth = 612
): PageReconstructionResult {
  const cleanSpans = spans.filter((s) => s.str.trim().length > 0);
  if (cleanSpans.length === 0) {
    return { lines: [], detectedMultiColumn: false };
  }

  const gutter = findTwoColumnGutter(cleanSpans, pageWidth);
  if (gutter !== null) {
    // Keep top banner spans (e.g. candidate name spanning full width) above both columns
    const maxBodyY = Math.max(...cleanSpans.map((s) => s.y));
    const headerThresholdY = maxBodyY - 48;

    const headerSpans: PositionedTextSpan[] = [];
    const leftSpans: PositionedTextSpan[] = [];
    const rightSpans: PositionedTextSpan[] = [];

    for (const s of cleanSpans) {
      const w = s.width > 0 ? s.width : s.str.length * 4.5;
      if (s.y >= headerThresholdY && s.x < gutter && s.x + w > gutter) {
        headerSpans.push(s);
      } else if (s.x + w / 2 < gutter) {
        leftSpans.push(s);
      } else {
        rightSpans.push(s);
      }
    }

    const lines = [
      ...buildLinesFromSpans(headerSpans),
      ...buildLinesFromSpans(leftSpans),
      ...buildLinesFromSpans(rightSpans),
    ];

    return { lines, detectedMultiColumn: true };
  }

  return {
    lines: buildLinesFromSpans(cleanSpans),
    detectedMultiColumn: false,
  };
}
