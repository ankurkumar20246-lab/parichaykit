import { describe, expect, it } from 'vitest';
import {
  reconstructPageLines,
  type PositionedTextSpan,
} from '@/lib/parsers/pdf-line-reconstruction';

describe('PDF X/Y Coordinate Line Reconstruction', () => {
  it('merges spans on the same baseline despite small Y jitter', () => {
    const spans: PositionedTextSpan[] = [
      { str: 'Engineer', x: 140, y: 700.8, width: 48, height: 11 },
      { str: 'Senior', x: 50, y: 700, width: 35, height: 11 },
      { str: 'Software', x: 90, y: 701.2, width: 45, height: 11 },
      { str: 'Built APIs', x: 50, y: 680, width: 60, height: 10 },
    ];

    const result = reconstructPageLines(spans, 612);
    expect(result.detectedMultiColumn).toBe(false);
    expect(result.lines).toEqual(['Senior Software Engineer', 'Built APIs']);
  });

  it('separates two-column layouts cleanly without scrambling rows', () => {
    const spans: PositionedTextSpan[] = [
      // Top full-width name
      { str: 'Jordan Taylor', x: 180, y: 760, width: 220, height: 18 },
      // Left column (x < 240)
      { str: 'SKILLS', x: 40, y: 700, width: 50, height: 11 },
      { str: 'TypeScript', x: 40, y: 682, width: 60, height: 10 },
      { str: 'PostgreSQL', x: 40, y: 664, width: 60, height: 10 },
      { str: 'Kubernetes', x: 40, y: 646, width: 60, height: 10 },
      { str: 'EDUCATION', x: 40, y: 620, width: 70, height: 11 },
      { str: 'B.S. CS', x: 40, y: 602, width: 45, height: 10 },
      // Right column (x > 290)
      { str: 'EXPERIENCE', x: 300, y: 700, width: 80, height: 11 },
      { str: 'Lead Engineer', x: 300, y: 682, width: 85, height: 10 },
      { str: 'Led 6 engineers', x: 300, y: 664, width: 90, height: 10 },
      { str: 'Cut latency 35%', x: 300, y: 646, width: 90, height: 10 },
      { str: 'PROJECTS', x: 300, y: 620, width: 65, height: 11 },
      { str: 'Cache Engine', x: 300, y: 602, width: 75, height: 10 },
    ];

    const result = reconstructPageLines(spans, 612);
    expect(result.detectedMultiColumn).toBe(true);
    // Left column reads cleanly before right column without row mixing
    const skillsIdx = result.lines.indexOf('SKILLS');
    const tsIdx = result.lines.indexOf('TypeScript');
    const expIdx = result.lines.indexOf('EXPERIENCE');
    expect(result.lines[0]).toBe('Jordan Taylor');
    expect(skillsIdx).toBeLessThan(tsIdx);
    expect(tsIdx).toBeLessThan(expIdx);
  });
});
