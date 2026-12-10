import { describe, expect, it } from 'vitest';
import { parseResumeTextToDocument } from '@/lib/parsers/resume-text-parser';

describe('Deterministic Resume Text Parser', () => {
  it('parses contact, summary, experience, education, and grouped skills', () => {
    const raw = `
Priya Sharma
Senior Backend Engineer
priya.sharma@devmail.io | +91 98765 43210 | Bengaluru, India
linkedin.com/in/priyasharma | github.com/priyasharma

PROFESSIONAL SUMMARY
Backend engineer with 6 years building high-throughput payment APIs.

WORK EXPERIENCE
Senior Software Engineer | FinPay Technologies
Jan 2022 - Present
- Reduced settlement latency by 42% using PostgreSQL partitioning and Redis caching.
- Mentored 5 engineers on TypeScript microservices and automated integration suites.

Software Engineer at CloudGrid
2019 - 2021
• Built REST APIs handling 2.4M requests per day.

EDUCATION
B.Tech in Computer Science
National Institute of Technology Karnataka | 2015 - 2019

TECHNICAL SKILLS
Languages: TypeScript, Go, SQL
Cloud & Data: Kubernetes, PostgreSQL, Redis
`;

    const { document, detectedSections } = parseResumeTextToDocument(raw);

    expect(document.content.contact.fullName).toBe('Priya Sharma');
    expect(document.content.contact.targetTitle).toBe('Senior Backend Engineer');
    expect(document.content.contact.email).toBe('priya.sharma@devmail.io');
    expect(document.content.contact.linkedin).toBe('linkedin.com/in/priyasharma');
    expect(document.content.contact.github).toBe('github.com/priyasharma');

    expect(detectedSections).toContain('summary');
    expect(detectedSections).toContain('experience');
    expect(detectedSections).toContain('education');
    expect(detectedSections).toContain('skills');

    expect(document.content.experience).toHaveLength(2);
    expect(document.content.experience[0]?.role).toBe('Senior Software Engineer');
    expect(document.content.experience[0]?.company).toBe('FinPay Technologies');
    expect(document.content.experience[0]?.isCurrent).toBe(true);
    expect(document.content.experience[0]?.bullets).toHaveLength(2);

    expect(document.content.education).toHaveLength(1);
    expect(document.content.education[0]?.degree).toContain('B.Tech');
    expect(document.content.skills).toHaveLength(2);
    expect(document.content.skills[0]?.items).toContain('TypeScript');
  });
});
