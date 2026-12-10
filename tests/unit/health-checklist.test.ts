import { describe, expect, it } from 'vitest';
import {
  createBlankResume,
  createSampleSoftwareResume,
} from '@/lib/presets/samples';
import { evaluateResumeHealth } from '@/lib/ats/health-checklist';
import { evaluateAtsReadiness } from '@/lib/ats/score-engine';

describe('Resume Health Checklist & ATS Score Engine', () => {
  it('scores the sample software resume highly with clean pass checks', () => {
    const sample = createSampleSoftwareResume('classic-ats');
    const report = evaluateAtsReadiness(sample);

    expect(report.overallScore).toBeGreaterThanOrEqual(80);
    expect(report.overallScore).toBeLessThanOrEqual(100);
    expect(report.health.failCount).toBe(0);
    expect(report.robot.plainText).toContain(sample.content.contact.fullName);
  });

  it('flags missing contact fields and provides exact field focus IDs', () => {
    const blank = createBlankResume();
    const health = evaluateResumeHealth(blank);

    const nameCheck = health.checks.find((c) => c.id === 'contact-name');
    const emailCheck = health.checks.find((c) => c.id === 'contact-email');
    expect(nameCheck?.severity).toBe('fail');
    expect(nameCheck?.focusFieldId).toBe('rf-fullName');
    expect(emailCheck?.severity).toBe('fail');
    expect(emailCheck?.focusFieldId).toBe('rf-email');
  });

  it('detects date inversions, gaps > 4 months, and US photo bias warnings', () => {
    const doc = createSampleSoftwareResume('classic-ats');
    doc.metadata.region = 'us-ca';
    doc.metadata.showPhoto = true;
    doc.content.experience = [
      {
        id: 'exp-a',
        role: 'Senior Engineer',
        company: 'Acme',
        location: 'Seattle',
        startDate: '2024-06',
        endDate: '2025-02',
        isCurrent: false,
        bullets: [{ id: 'b1', text: 'Shipped 4 core services.' }],
      },
      {
        id: 'exp-b',
        role: 'Engineer',
        company: 'Beta',
        location: 'Austin',
        startDate: '2020-01',
        endDate: '2023-01',
        isCurrent: false,
        bullets: [{ id: 'b2', text: 'Maintained 12 APIs.' }],
      },
    ];

    const health = evaluateResumeHealth(doc);
    const gapCheck = health.checks.find((c) => c.id === 'dates-consistency');
    const photoCheck = health.checks.find((c) => c.id === 'region-bias-guard');

    expect(gapCheck?.severity).toBe('warn');
    expect(gapCheck?.label).toContain('gap');
    expect(photoCheck?.severity).toBe('warn');
  });
});
