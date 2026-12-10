import { describe, expect, it } from 'vitest';
import {
  canonicalizeTerm,
  expandAliases,
  termsMatch,
  textContainsTermOrAlias,
} from '@/lib/ats/synonyms';

describe('ATS Synonym & Alias Dictionary', () => {
  it('matches bidirectional tech synonyms accurately', () => {
    expect(termsMatch('JS', 'JavaScript')).toBe(true);
    expect(termsMatch('K8s', 'Kubernetes')).toBe(true);
    expect(termsMatch('ML', 'Machine Learning')).toBe(true);
    expect(termsMatch('Postgres', 'PostgreSQL')).toBe(true);
    expect(termsMatch('ReactJS', 'React')).toBe(true);
  });

  it('matches healthcare, finance, and business aliases', () => {
    expect(termsMatch('RN', 'Registered Nurse')).toBe(true);
    expect(termsMatch('EMR', 'Electronic Medical Records')).toBe(true);
    expect(termsMatch('FP&A', 'Financial Planning and Analysis')).toBe(true);
    expect(termsMatch('SEO', 'Search Engine Optimization')).toBe(true);
  });

  it('expands aliases and normalizes to a shared canonical key', () => {
    expect(canonicalizeTerm('k8s')).toBe('kubernetes');
    const aliases = expandAliases('TypeScript');
    expect(aliases).toContain('ts');
    expect(aliases).toContain('typescript');
  });

  it('avoids false substring matches while honoring punctuation symbols', () => {
    const resumeText = 'built fast backend services in node.js, c++, and postgresql.';
    expect(textContainsTermOrAlias(resumeText, 'Node')).toBe(true);
    expect(textContainsTermOrAlias(resumeText, 'C++')).toBe(true);
    expect(textContainsTermOrAlias(resumeText, 'Postgres')).toBe(true);
    expect(textContainsTermOrAlias('built objects cleanly', 'JS')).toBe(false);
  });
});
