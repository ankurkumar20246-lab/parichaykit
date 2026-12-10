import { describe, expect, it } from 'vitest';
import {
  countStartingVerbs,
  lintBulletText,
  lintSummaryText,
} from '@/lib/ats/weak-phrase-linter';

describe('Deterministic Weak-Phrase Linter', () => {
  it('flags responsible for, passive voice, cliches, and first-person pronouns', () => {
    const bullet =
      'I was responsible for backend APIs and acted as a hard-working team player.';
    const findings = lintBulletText(bullet);
    const categories = new Set(findings.map((f) => f.category));

    expect(categories.has('weak-phrase')).toBe(true);
    expect(categories.has('passive-voice')).toBe(true);
    expect(categories.has('cliche')).toBe(true);
    expect(categories.has('first-person')).toBe(true);
  });

  it('flags overly long bullets (>28 words) and missing metrics', () => {
    const longBullet =
      'Architected and maintained distributed microservices across internal cloud clusters enabling automated background processing pipelines for enterprise customer onboarding workflows across regional offices globally without any unplanned service interruption during peak holiday traffic windows.';
    const findings = lintBulletText(longBullet);
    const categories = new Set(findings.map((f) => f.category));

    expect(categories.has('too-long')).toBe(true);
    expect(categories.has('no-metric')).toBe(true);
  });

  it('flags repeated starting verbs across bullets', () => {
    const bullets = [
      'Built billing webhooks handling 12,000 events daily.',
      'Built React checkout flow improving conversion by 14%.',
      'Built automated CI checks cutting deploy time by 40%.',
    ];
    const counts = countStartingVerbs(bullets);
    expect(counts.get('built')).toBe(3);

    const findings = lintBulletText(bullets[0]!, {
      repeatedVerbCount: counts.get('built'),
    });
    expect(findings.some((f) => f.category === 'repeated-verb')).toBe(true);
  });

  it('passes concise quantified active bullets cleanly', () => {
    const crisp =
      'Reduced checkout API p95 latency by 38% (from 420ms to 260ms) across 1.2M monthly orders.';
    const findings = lintBulletText(crisp);
    expect(findings).toHaveLength(0);
  });

  it('detects summary length and pronoun issues', () => {
    const findings = lintSummaryText('I am a results-driven engineer.');
    expect(findings.some((f) => f.category === 'first-person')).toBe(true);
    expect(findings.some((f) => f.category === 'cliche')).toBe(true);
  });
});
