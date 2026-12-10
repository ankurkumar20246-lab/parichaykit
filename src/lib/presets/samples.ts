import type {
  DomainPresetId,
  RegionCode,
  ResumeDocument,
  ResumeSectionMeta,
  ResumeSectionType,
} from '@/types/resume';
import { createId } from '@/lib/utils';
import { REGION_CONFIGS } from '@/lib/presets/regions';

export const DEFAULT_SECTION_TITLES: Record<ResumeSectionType, string> = {
  contact: 'Contact Information',
  summary: 'Professional Summary',
  experience: 'Work Experience',
  education: 'Education',
  skills: 'Skills',
  certifications: 'Certifications',
  projects: 'Projects',
  internships: 'Internships',
  achievements: 'Achievements & Awards',
  languages: 'Languages',
  volunteering: 'Volunteering',
  publications: 'Publications',
  extracurriculars: 'Extracurricular Activities',
  declaration: 'Declaration',
  custom: 'Additional Information',
};

export function createDefaultSections(region: RegionCode = 'us-ca'): ResumeSectionMeta[] {
  const baseOrder: ResumeSectionType[] = [
    'contact',
    'summary',
    'experience',
    'education',
    'skills',
    'projects',
    'certifications',
  ];

  if (REGION_CONFIGS[region].supportsDeclaration) {
    baseOrder.push('declaration');
  }

  return baseOrder.map((type, idx) => ({
    id: type,
    type,
    title: DEFAULT_SECTION_TITLES[type],
    visible: true,
    order: idx,
  }));
}

export function createBlankResume(options?: {
  title?: string;
  templateId?: string;
  region?: RegionCode;
  domain?: DomainPresetId;
  locale?: 'en' | 'hi';
  isMasterProfile?: boolean;
}): ResumeDocument {
  const region = options?.region ?? 'us-ca';
  const regionCfg = REGION_CONFIGS[region];
  const now = new Date().toISOString();

  return {
    id: createId('res'),
    schemaVersion: 1,
    title: options?.title ?? 'Untitled Resume',
    createdAt: now,
    updatedAt: now,
    metadata: {
      region,
      domain: options?.domain ?? 'tech-it',
      locale: options?.locale ?? 'en',
      experienceLevel: 'mid',
      showPhoto: regionCfg.photoAllowedByDefault,
      showPersonalDetails: false,
      documentLabel: regionCfg.defaultDocumentLabel,
      isMasterProfile: options?.isMasterProfile ?? false,
    },
    formatting: {
      templateId: options?.templateId ?? 'classic-ats',
      accentColor: '#1E4D40',
      fontFamily: 'plus-jakarta-sans',
      fontSizePt: 10.5,
      lineHeight: 1.4,
      marginPreset: 'standard',
      dateFormat: regionCfg.defaultDateFormat,
      paperSize: regionCfg.defaultPaperSize,
      showPageBreakGuide: true,
      bulletStyle: 'disc',
    },
    sections: createDefaultSections(region),
    content: {
      contact: {
        fullName: '',
        targetTitle: '',
        email: '',
        phone: '',
        city: '',
        state: '',
        country: '',
        linkedin: '',
        github: '',
        website: '',
        customLinks: [],
      },
      summary: { text: '' },
      experience: [],
      education: [],
      skills: [],
      certifications: [],
      projects: [],
      internships: [],
      achievements: [],
      languages: [],
      volunteering: [],
      publications: [],
      extracurriculars: [],
      declaration: {
        text: 'I hereby declare that the details furnished above are true and correct to the best of my knowledge and belief.',
        place: '',
        date: '',
        signatureName: '',
      },
      customSections: {},
    },
  };
}

export function createSampleSoftwareResume(templateId = 'classic-ats'): ResumeDocument {
  const doc = createBlankResume({
    title: 'Software Engineer — Sample',
    templateId,
    region: 'us-ca',
    domain: 'tech-it',
  });

  doc.content = {
    ...doc.content,
    contact: {
      fullName: 'Aarav Kulkarni',
      targetTitle: 'Senior Full-Stack Engineer',
      email: 'aarav.kulkarni@example.com',
      phone: '+1 (415) 555-0194',
      city: 'Seattle',
      state: 'WA',
      country: 'United States',
      linkedin: 'linkedin.com/in/aarav-kulkarni',
      github: 'github.com/aaravk',
      website: 'aaravk.dev',
      customLinks: [],
    },
    summary: {
      text: 'Full-stack software engineer with **6+ years of experience** building high-throughput web platforms, accessible TypeScript applications, and resilient distributed APIs. Reduced checkout latency by **42%** and mentored a 5-person product engineering pod.',
    },
    experience: [
      {
        id: createId('exp'),
        company: 'Northwind Logistics Systems',
        role: 'Senior Software Engineer',
        location: 'Seattle, WA',
        employmentType: 'Full-time',
        startDate: '2022-04',
        endDate: '',
        isCurrent: true,
        bullets: [
          {
            id: createId('bul'),
            text: 'Architected a Next.js and TypeScript shipment dispatch console serving **18,000+ daily operators**, cutting average route lookup latency from 840ms to **210ms**.',
          },
          {
            id: createId('bul'),
            text: 'Consolidated three legacy PostgreSQL reporting jobs into an indexed incremental pipeline, reducing monthly cloud compute spend by **$4,200**.',
          },
          {
            id: createId('bul'),
            text: 'Established automated Playwright and Vitest regression gates in CI, lowering production hotfixes by **58%** across 14 quarterly releases.',
          },
        ],
      },
      {
        id: createId('exp'),
        company: 'Harborline Financial Tech',
        role: 'Software Engineer',
        location: 'Austin, TX',
        employmentType: 'Full-time',
        startDate: '2019-06',
        endDate: '2022-03',
        isCurrent: false,
        bullets: [
          {
            id: createId('bul'),
            text: 'Built WCAG 2.1 AA compliant reconciliation workflows in React and Node.js handling **$120M** in monthly invoice volume.',
          },
          {
            id: createId('bul'),
            text: 'Implemented Redis-backed rate limiting and idempotency keys across public webhook endpoints, eliminating duplicate ledger entries.',
          },
        ],
      },
    ],
    education: [
      {
        id: createId('edu'),
        institution: 'University of Washington',
        degree: 'B.S.',
        fieldOfStudy: 'Computer Science',
        location: 'Seattle, WA',
        startDate: '2015-09',
        endDate: '2019-05',
        isCurrent: false,
        grade: '3.82 / 4.0',
        coursework: 'Distributed Systems, Database Internals, Human-Computer Interaction',
        bullets: [],
      },
    ],
    skills: [
      {
        id: createId('sk'),
        category: 'Languages & Frameworks',
        items: ['TypeScript', 'JavaScript', 'React', 'Next.js', 'Node.js', 'Python', 'SQL'],
      },
      {
        id: createId('sk'),
        category: 'Infrastructure & Testing',
        items: ['PostgreSQL', 'Redis', 'Docker', 'AWS', 'Playwright', 'Vitest', 'GitHub Actions'],
      },
    ],
    projects: [
      {
        id: createId('prj'),
        name: 'Offline Budget Ledger (Open Source)',
        role: 'Creator & Maintainer',
        url: 'github.com/aaravk/ledger-local',
        technologies: ['TypeScript', 'IndexedDB', 'React'],
        bullets: [
          {
            id: createId('bul'),
            text: 'Developed a zero-server personal finance app using IndexedDB with deterministic CSV reconciliation; **1,400+ GitHub stars**.',
          },
        ],
      },
    ],
    certifications: [
      {
        id: createId('crt'),
        name: 'AWS Certified Solutions Architect – Associate',
        issuer: 'Amazon Web Services',
        issueDate: '2023-08',
      },
    ],
  };

  return doc;
}

export function createSampleFresherResume(templateId = 'fresher-academic'): ResumeDocument {
  const doc = createBlankResume({
    title: 'Graduate Fresher (India) — Sample',
    templateId,
    region: 'in',
    domain: 'student-fresher',
  });
  doc.metadata.experienceLevel = 'student';
  doc.sections = [
    { id: 'contact', type: 'contact', title: 'Contact Information', visible: true, order: 0 },
    { id: 'summary', type: 'summary', title: 'Career Objective', visible: true, order: 1 },
    { id: 'education', type: 'education', title: 'Education', visible: true, order: 2 },
    { id: 'internships', type: 'internships', title: 'Internships', visible: true, order: 3 },
    { id: 'projects', type: 'projects', title: 'Academic Projects', visible: true, order: 4 },
    { id: 'skills', type: 'skills', title: 'Technical Skills', visible: true, order: 5 },
    { id: 'certifications', type: 'certifications', title: 'Certifications', visible: true, order: 6 },
    { id: 'achievements', type: 'achievements', title: 'Achievements', visible: true, order: 7 },
    { id: 'declaration', type: 'declaration', title: 'Declaration', visible: true, order: 8 },
  ];

  doc.content.contact = {
    fullName: 'Priya Nair',
    targetTitle: 'B.Tech Computer Science Graduate',
    email: 'priya.nair@example.com',
    phone: '+91 98765 43210',
    city: 'Bengaluru',
    state: 'Karnataka',
    country: 'India',
    linkedin: 'linkedin.com/in/priya-nair-dev',
    github: 'github.com/priyanair',
    website: '',
    customLinks: [],
  };
  doc.content.summary = {
    text: 'Final-year Computer Science undergraduate with strong foundations in **Data Structures, Java, Python, and Web Development**. Completed two industry internships delivering production REST endpoints and automated test suites.',
  };
  doc.content.education = [
    {
      id: createId('edu'),
      institution: 'National Institute of Technology Karnataka',
      degree: 'B.Tech',
      fieldOfStudy: 'Computer Science & Engineering',
      location: 'Surathkal, India',
      startDate: '2022-08',
      endDate: '2026-05',
      isCurrent: false,
      grade: '8.94 CGPA',
      coursework: 'Operating Systems, DBMS, Computer Networks, Machine Learning',
      bullets: [],
    },
  ];
  doc.content.internships = [
    {
      id: createId('int'),
      organization: 'Kaveri Cloud Labs',
      role: 'Software Engineering Intern',
      location: 'Bengaluru, India',
      startDate: '2025-05',
      endDate: '2025-07',
      isCurrent: false,
      bullets: [
        {
          id: createId('bul'),
          text: 'Implemented 6 REST API endpoints in Express and PostgreSQL for customer onboarding, reducing manual CSV verification time by **35%**.',
        },
        {
          id: createId('bul'),
          text: 'Wrote 42 unit and integration tests achieving **91% line coverage** on the billing module.',
        },
      ],
    },
  ];
  doc.content.projects = [
    {
      id: createId('prj'),
      name: 'Campus Transit Live Tracker',
      role: 'Team Lead (3 members)',
      technologies: ['React', 'Node.js', 'Leaflet', 'PostgreSQL'],
      bullets: [
        {
          id: createId('bul'),
          text: 'Built a mobile-first shuttle timetable and ETA portal used by **1,200+ students** during semester exams.',
        },
      ],
    },
  ];
  doc.content.skills = [
    {
      id: createId('sk'),
      category: 'Programming & Databases',
      items: ['Java', 'Python', 'TypeScript', 'SQL', 'PostgreSQL'],
    },
    {
      id: createId('sk'),
      category: 'Web & Tools',
      items: ['React', 'Next.js', 'Node.js', 'Git', 'Linux'],
    },
  ];
  doc.content.certifications = [
    {
      id: createId('crt'),
      name: 'NPTEL Programming in Java (Elite + Silver)',
      issuer: 'IIT Kharagpur / NPTEL',
      issueDate: '2024-10',
    },
  ];
  doc.content.achievements = [
    {
      id: createId('ach'),
      title: 'Smart India Hackathon — Campus Finalist',
      issuer: 'Ministry of Education Innovation Cell',
      date: '2024-11',
      description: 'Placed top 3 out of 48 teams for an accessible regional-language clinic scheduling prototype.',
    },
  ];
  doc.content.declaration = {
    text: 'I hereby declare that the information provided above is accurate and true to the best of my knowledge.',
    place: 'Bengaluru',
    date: 'Nov 2026',
    signatureName: 'Priya Nair',
  };

  return doc;
}
