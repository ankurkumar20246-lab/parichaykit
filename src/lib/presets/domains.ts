import type {
  DomainPresetId,
  ExperienceLevel,
  ResumeSectionType,
} from '@/types/resume';

export interface DomainSummaryStarter {
  id: string;
  label: string;
  levels: ExperienceLevel[];
  text: string;
}

export interface DomainPresetConfig {
  id: DomainPresetId;
  label: string;
  tagline: string;
  recommendedSections: ResumeSectionType[];
  hardSkills: string[];
  tools: string[];
  softSkills: string[];
  typicalCertifications: Array<{ name: string; issuer: string }>;
  summaryStarters: DomainSummaryStarter[];
  bulletTemplates: string[];
  missingSectionPrompts: Array<{
    section: ResumeSectionType;
    title: string;
    reason: string;
    levels?: ExperienceLevel[];
  }>;
}

export const DOMAIN_PRESETS: Record<DomainPresetId, DomainPresetConfig> = {
  'tech-it': {
    id: 'tech-it',
    label: 'Technology & IT',
    tagline: 'Software engineering, cloud infrastructure, data, cybersecurity, and QA.',
    recommendedSections: [
      'contact',
      'summary',
      'experience',
      'skills',
      'projects',
      'education',
      'certifications',
    ],
    hardSkills: [
      'TypeScript',
      'JavaScript',
      'Python',
      'SQL',
      'REST APIs',
      'System Design',
      'Automated Testing',
      'CI/CD',
      'Cloud Architecture',
      'Performance Optimization',
    ],
    tools: [
      'React',
      'Next.js',
      'Node.js',
      'PostgreSQL',
      'Docker',
      'Kubernetes',
      'Git',
      'AWS',
      'Linux',
      'Redis',
    ],
    softSkills: [
      'Cross-functional Collaboration',
      'Technical Mentorship',
      'Code Review',
      'Incident Response',
      'Architecture Documentation',
    ],
    typicalCertifications: [
      { name: 'AWS Certified Solutions Architect – Associate', issuer: 'Amazon Web Services' },
      { name: 'Certified Kubernetes Administrator (CKA)', issuer: 'Cloud Native Computing Foundation' },
      { name: 'CompTIA Security+', issuer: 'CompTIA' },
      { name: 'Google Cloud Professional Cloud Architect', issuer: 'Google Cloud' },
    ],
    summaryStarters: [
      {
        id: 'tech-mid',
        label: 'Mid / Senior Software Engineer',
        levels: ['mid', 'senior', 'executive'],
        text: 'Software engineer with [X]+ years building reliable [web/backend/cloud] applications in [primary stack]. Improved [latency/throughput/reliability] by [X%] across [scale] users while partnering closely with product and design.',
      },
      {
        id: 'tech-entry',
        label: 'Early-Career Developer',
        levels: ['student', 'entry'],
        text: 'Computer science graduate skilled in [TypeScript, Python, SQL] with hands-on internship and project experience shipping full-stack web services, automated tests, and clean REST APIs.',
      },
      {
        id: 'tech-change',
        label: 'Career Switcher into Tech',
        levels: ['career-change'],
        text: 'Software developer transitioning from [previous domain] with practical projects in [TypeScript, SQL, React], bringing strong analytical problem-solving, stakeholder communication, and production debugging discipline.',
      },
    ],
    bulletTemplates: [
      'Architected [service/feature] using [technology], cutting p95 response time by [X%] across [N] daily requests.',
      'Automated [CI/CD / test / deployment] pipeline with [tool], reducing release lead time from [X hours] to [Y minutes].',
      'Refactored legacy [module/query] in [database/language], lowering monthly compute cost by [$X] and eliminating [N] recurring incidents.',
    ],
    missingSectionPrompts: [
      {
        section: 'projects',
        title: 'Add a Projects section',
        reason: 'Recruiters in tech review shipped systems, repositories, and architecture trade-offs closely.',
        levels: ['student', 'entry', 'career-change'],
      },
      {
        section: 'certifications',
        title: 'List Cloud or Security Certifications',
        reason: 'Role-verified credentials (AWS, GCP, CKA, Security+) quickly pass automated screening filters.',
      },
    ],
  },

  healthcare: {
    id: 'healthcare',
    label: 'Healthcare & Nursing',
    tagline: 'Registered nurses, clinicians, allied health, and clinical care coordination.',
    recommendedSections: [
      'contact',
      'summary',
      'certifications',
      'experience',
      'education',
      'skills',
      'volunteering',
    ],
    hardSkills: [
      'Patient Assessment',
      'Care Plan Coordination',
      'Medication Administration',
      'Electronic Health Records (EHR)',
      'Triage & Acute Care',
      'HIPAA Compliance',
      'Infection Control',
      'Vital Signs Monitoring',
      'Patient & Family Education',
    ],
    tools: [
      'Epic EHR',
      'Cerner',
      'MEDITECH',
      'Telemetry Monitoring',
      'IV Infusion Pumps',
      'Point-of-Care Testing',
    ],
    softSkills: [
      'Bedside Communication',
      'Multidisciplinary Rounding',
      'Crisis De-escalation',
      'Shift Handover Precision',
    ],
    typicalCertifications: [
      { name: 'Registered Nurse (RN) State License', issuer: 'State Board of Nursing' },
      { name: 'Basic Life Support (BLS)', issuer: 'American Heart Association' },
      { name: 'Advanced Cardiac Life Support (ACLS)', issuer: 'American Heart Association' },
      { name: 'Pediatric Advanced Life Support (PALS)', issuer: 'American Heart Association' },
    ],
    summaryStarters: [
      {
        id: 'hc-mid',
        label: 'Experienced Registered Nurse / Clinician',
        levels: ['mid', 'senior', 'executive'],
        text: 'Licensed [RN / clinician] with [X]+ years delivering evidence-based care in [ICU/med-surg/outpatient] settings managing [N]-patient caseloads. Recognized for [X%] reduction in chart errors and calm interdisciplinary coordination.',
      },
      {
        id: 'hc-entry',
        label: 'New Graduate Nurse / Allied Health',
        levels: ['student', 'entry'],
        text: 'BLS-certified [BSN / Allied Health] graduate with [N]+ clinical rotation hours across acute medical-surgical, telemetry, and community care units, proficient in Epic EHR documentation and safe medication workflows.',
      },
    ],
    bulletTemplates: [
      'Delivered direct clinical care for up to [N] acute patients per shift while maintaining [100% / X%] medication safety compliance.',
      'Standardized bedside shift-handover checklists in [EHR system], cutting documentation gaps by [X%] across a [N]-bed unit.',
      'Educated [N]+ patients and families weekly on post-discharge care plans, helping reduce 30-day readmissions by [X%].',
    ],
    missingSectionPrompts: [
      {
        section: 'certifications',
        title: 'Add Licenses & Certifications',
        reason: 'Healthcare ATS filters prioritize active licensure (RN/LPN) and BLS/ACLS status first.',
      },
    ],
  },

  education: {
    id: 'education',
    label: 'Teaching & Education',
    tagline: 'K-12 teachers, higher-ed instructors, curriculum specialists, and academic advisors.',
    recommendedSections: [
      'contact',
      'summary',
      'experience',
      'certifications',
      'education',
      'skills',
      'achievements',
    ],
    hardSkills: [
      'Curriculum Design',
      'Differentiated Instruction',
      'Classroom Management',
      'Formative Assessment',
      'IEP & 504 Accommodations',
      'Lesson Planning',
      'Student Progress Tracking',
      'Literacy & Numeracy Coaching',
    ],
    tools: [
      'Google Classroom',
      'Canvas LMS',
      'Blackboard',
      'Smartboard',
      'PowerSchool',
      'Zoom',
    ],
    softSkills: [
      'Parent-Teacher Communication',
      'Student Mentorship',
      'Inclusive Facilitation',
      'Cross-Grade Collaboration',
    ],
    typicalCertifications: [
      { name: 'State Teaching License / Credential', issuer: 'Department of Education' },
      { name: 'TESOL / TEFL Certification', issuer: 'TESOL International' },
      { name: 'Google Certified Educator', issuer: 'Google for Education' },
    ],
    summaryStarters: [
      {
        id: 'edu-mid',
        label: 'Classroom Educator',
        levels: ['mid', 'senior', 'executive'],
        text: 'State-certified [Subject/Grade] educator with [X]+ years leading classes of [N]+ learners. Raised standardized [math/reading] proficiency by [X%] through differentiated lesson plans and consistent family partnerships.',
      },
      {
        id: 'edu-entry',
        label: 'Student Teacher / New Educator',
        levels: ['student', 'entry'],
        text: 'Dedicated [B.Ed / M.Ed] graduate with [N] weeks of student-teaching experience in inclusive classrooms, skilled in backwards-design lesson planning and formative assessment.',
      },
    ],
    bulletTemplates: [
      'Designed and taught [subject] curriculum for [N] students across [N] sections, raising benchmark pass rates from [X%] to [Y%].',
      'Implemented tiered small-group interventions for [N] struggling readers, advancing average reading growth by [X] grade levels.',
      'Partnered with parents and special-education staff on [N] active IEPs to keep weekly learning milestones on track.',
    ],
    missingSectionPrompts: [
      {
        section: 'certifications',
        title: 'Include Teaching Credentials & Endorsements',
        reason: 'School districts filter candidates by active license, grade span, and subject endorsements.',
      },
    ],
  },

  finance: {
    id: 'finance',
    label: 'Finance & Accounting',
    tagline: 'Accountants, FP&A analysts, auditors, tax specialists, and financial controllers.',
    recommendedSections: [
      'contact',
      'summary',
      'experience',
      'certifications',
      'education',
      'skills',
    ],
    hardSkills: [
      'Financial Modeling',
      'FP&A Budgeting & Forecasting',
      'GAAP / IFRS Reporting',
      'Month-End Close',
      'Variance Analysis',
      'Accounts Payable / Receivable',
      'General Ledger Reconciliation',
      'Audit Readiness',
      'Cash Flow Management',
    ],
    tools: [
      'Microsoft Excel',
      'SQL',
      'QuickBooks',
      'NetSuite',
      'SAP ERP',
      'Power BI',
      'Tableau',
      'Bloomberg Terminal',
    ],
    softSkills: [
      'Executive Stakeholder Briefing',
      'Regulatory Integrity',
      'Cross-Department Budgeting',
      'Deadline Ownership',
    ],
    typicalCertifications: [
      { name: 'Certified Public Accountant (CPA)', issuer: 'AICPA / State Board' },
      { name: 'Chartered Financial Analyst (CFA)', issuer: 'CFA Institute' },
      { name: 'Chartered Accountant (CA)', issuer: 'ICAI' },
      { name: 'Financial Modeling & Valuation Analyst (FMVA)', issuer: 'CFI' },
    ],
    summaryStarters: [
      {
        id: 'fin-mid',
        label: 'Finance & Accounting Professional',
        levels: ['mid', 'senior', 'executive'],
        text: '[CPA/CFA/Finance] professional with [X]+ years managing [GAAP close / FP&A forecasting / multi-entity audits] across [$XM] P&Ls. Shortened close cycles by [X] days while preserving zero material audit findings.',
      },
      {
        id: 'fin-entry',
        label: 'Junior Financial Analyst / Staff Accountant',
        levels: ['student', 'entry'],
        text: 'Accounting and finance graduate proficient in Excel modeling, SQL, and GAAP reconciliations, with practical internship experience supporting month-end journal entries and variance reporting.',
      },
    ],
    bulletTemplates: [
      'Automated monthly variance reporting in [Excel/Power BI/SQL] across [$XM] operating budgets, cutting manual prep time by [X hours/month].',
      'Reconciled [N]+ general ledger accounts ahead of the [X]-day month-end close with zero audit adjustments.',
      'Built 3-statement rolling forecast model guiding [$XM] capital allocation and improving cash visibility by [X%].',
    ],
    missingSectionPrompts: [
      {
        section: 'certifications',
        title: 'Add Accounting or Finance Credentials',
        reason: 'Designations such as CPA, CA, CFA, or ACCA rank prominently in finance screening.',
      },
    ],
  },

  'sales-marketing': {
    id: 'sales-marketing',
    label: 'Sales & Marketing',
    tagline: 'Account executives, BDRs, growth marketers, SEO/SEM leads, and brand managers.',
    recommendedSections: [
      'contact',
      'summary',
      'experience',
      'skills',
      'achievements',
      'education',
      'certifications',
    ],
    hardSkills: [
      'Pipeline Generation',
      'Full-Cycle B2B Sales',
      'Account Expansion & Retention',
      'SEO / SEM Campaign Management',
      'Conversion Rate Optimization (CRO)',
      'Email Lifecycle Automation',
      'Paid Acquisition & Attribution',
      'Go-to-Market Strategy',
    ],
    tools: [
      'Salesforce CRM',
      'HubSpot',
      'Google Analytics (GA4)',
      'Google Ads',
      'Meta Ads Manager',
      'LinkedIn Sales Navigator',
      'Ahrefs / Semrush',
    ],
    softSkills: [
      'Consultative Discovery',
      'Contract Negotiation',
      'Executive Pitching',
      'Cross-Channel Storytelling',
    ],
    typicalCertifications: [
      { name: 'Google Analytics Certification', issuer: 'Google Skillshop' },
      { name: 'HubSpot Inbound Marketing', issuer: 'HubSpot Academy' },
      { name: 'Salesforce Certified Administrator', issuer: 'Salesforce' },
    ],
    summaryStarters: [
      {
        id: 'sm-mid',
        label: 'Revenue & Growth Leader',
        levels: ['mid', 'senior', 'executive'],
        text: '[Account Executive / Growth Marketer] with [X]+ years driving [B2B SaaS / ecommerce] revenue growth. Achieved [X%] of annual quota ([$XM] ARR) and lifted qualified pipeline conversion by [X%].',
      },
      {
        id: 'sm-entry',
        label: 'SDR / Marketing Coordinator',
        levels: ['student', 'entry', 'career-change'],
        text: 'Customer-focused [SDR / Marketing Coordinator] experienced in outbound prospecting, HubSpot campaign tracking, and A/B landing-page experiments that connect product value directly to buyer pain points.',
      },
    ],
    bulletTemplates: [
      'Exceeded [$X] annual quota at [X%] attainment across [N] mid-market accounts with an average [X]-day sales cycle.',
      'Rebuilt paid search and landing-page funnel in [Google Ads/HubSpot], lifting MQL-to-SQL conversion by [X%] and reducing CAC by [X%].',
      'Managed retention playbooks across [$XM] portfolio, raising net revenue retention from [X%] to [Y%].',
    ],
    missingSectionPrompts: [
      {
        section: 'achievements',
        title: 'Highlight Quota or Campaign Awards',
        reason: 'President’s Club rankings and top-quartile campaign metrics build instant credibility.',
      },
    ],
  },

  'design-creative': {
    id: 'design-creative',
    label: 'Design & Creative',
    tagline: 'UX/UI designers, product designers, graphic artists, and content strategists.',
    recommendedSections: [
      'contact',
      'summary',
      'experience',
      'projects',
      'skills',
      'education',
      'achievements',
    ],
    hardSkills: [
      'User Experience (UX) Research',
      'Interaction Design (UI)',
      'Design Systems',
      'Wireframing & Prototyping',
      'Usability Testing',
      'WCAG Accessibility',
      'Information Architecture',
      'Visual Brand Identity',
    ],
    tools: [
      'Figma',
      'Adobe Creative Cloud',
      'Illustrator',
      'Photoshop',
      'Framer',
      'Storybook',
      'Maze / UserTesting',
    ],
    softSkills: [
      'Design Critique Facilitation',
      'Product-Engineering Handoff',
      'User Empathy',
      'Visual Storytelling',
    ],
    typicalCertifications: [
      { name: 'Google UX Design Professional Certificate', issuer: 'Coursera / Google' },
      { name: 'Certified Usability Analyst (CUA)', issuer: 'HFI' },
      { name: 'IAAP Certified Professional in Accessibility Core Competencies (CPACC)', issuer: 'IAAP' },
    ],
    summaryStarters: [
      {
        id: 'des-mid',
        label: 'Product / UX Designer',
        levels: ['mid', 'senior', 'executive'],
        text: 'Product designer with [X]+ years crafting accessible web and mobile workflows in Figma. Partnered with engineering to ship a unified design system that improved task completion by [X%] and cut UI rework.',
      },
      {
        id: 'des-entry',
        label: 'Junior Designer / Portfolio Builder',
        levels: ['student', 'entry', 'career-change'],
        text: 'User-centered designer skilled in Figma prototyping, usability testing, and WCAG AA contrast standards, backed by [N] end-to-end case studies from research synthesis through developer handoff.',
      },
    ],
    bulletTemplates: [
      'Redesigned onboarding workflow following [N] moderated usability sessions, raising Day-1 activation by [X%].',
      'Built and documented [N]+ accessible Figma components synced with engineering tokens, cutting design QA bugs by [X%].',
      'Conducted heuristic audit and simplified [checkout/booking] flow from [N] steps to [M], lifting completion by [X%].',
    ],
    missingSectionPrompts: [
      {
        section: 'projects',
        title: 'Showcase Case Studies in Projects',
        reason: 'Linking measurable product case studies (with problem, research, and outcome) differentiates design candidates.',
      },
    ],
  },

  'government-psu': {
    id: 'government-psu',
    label: 'Government & PSU',
    tagline: 'Public sector, civil services, regulatory agencies, and public undertakings.',
    recommendedSections: [
      'contact',
      'summary',
      'experience',
      'education',
      'certifications',
      'skills',
      'achievements',
      'declaration',
    ],
    hardSkills: [
      'Public Policy Administration',
      'Regulatory Compliance',
      'Public Procurement & Tendering',
      'Program Monitoring & Evaluation',
      'Grant Management',
      'Record Keeping & Documentation',
      'Citizen Grievance Redressal',
      'Budget & Statutory Reporting',
    ],
    tools: [
      'Microsoft Office Suite',
      'GeM / e-Procurement Portals',
      'SAP Public Sector',
      'GIS Mapping Tools',
      'Document Management Systems',
    ],
    softSkills: [
      'Inter-Department Coordination',
      'Ethical Governance',
      'Public Speaking',
      'Audit Readiness',
    ],
    typicalCertifications: [
      { name: 'Public Procurement & Contract Management', issuer: 'National Institute / ISTM' },
      { name: 'Project Management Professional (PMP)', issuer: 'PMI' },
    ],
    summaryStarters: [
      {
        id: 'gov-mid',
        label: 'Public Sector / PSU Officer',
        levels: ['mid', 'senior', 'executive'],
        text: 'Public administration specialist with [X]+ years executing statutory compliance, vendor tendering, and citizen service delivery across [N] regional units while upholding audit transparency.',
      },
      {
        id: 'gov-entry',
        label: 'PSU / Government Applicant',
        levels: ['student', 'entry'],
        text: 'Detail-conscious [B.A./B.Tech/M.Com] graduate with strong grounding in administrative law, public budgeting, and structured documentation, seeking an officer or analyst role in public service.',
      },
    ],
    bulletTemplates: [
      'Administered [N]+ public procurement tenders totaling [₹/$X], maintaining 100% statutory compliance during external audit.',
      'Digitized regional beneficiary tracking workflows across [N] offices, cutting application turnaround from [X days] to [Y days].',
      'Coordinated interagency review meetings and drafted monthly ministerial compliance briefs on schedule.',
    ],
    missingSectionPrompts: [
      {
        section: 'declaration',
        title: 'Include Formal Declaration (if customary)',
        reason: 'Indian PSU and government applications frequently request a signed Declaration block at the bottom.',
      },
    ],
  },

  trades: {
    id: 'trades',
    label: 'Trades & Skilled Labor',
    tagline: 'Electricians, HVAC technicians, mechanics, machinists, plumbers, and site supervisors.',
    recommendedSections: [
      'contact',
      'summary',
      'certifications',
      'experience',
      'skills',
      'education',
    ],
    hardSkills: [
      'Preventive Maintenance',
      'Blueprint & Schematic Reading',
      'Fault Diagnostics & Troubleshooting',
      'OSHA Safety Compliance',
      'Lockout / Tagout (LOTO)',
      'Equipment Calibration',
      'Code Inspection Readiness',
      'Quality & Tolerance Verification',
    ],
    tools: [
      'Digital Multimeter',
      'Manifold Gauges',
      'CNC / Lathe Machinery',
      'CAD Blueprints',
      'Forklift & Rigging Gear',
      'CMMS Work Order Systems',
    ],
    softSkills: [
      'Job-Site Safety Leadership',
      'Clear Client Estimates',
      'Apprentice Mentoring',
      'Punctual Dispatch Execution',
    ],
    typicalCertifications: [
      { name: 'OSHA 30-Hour Construction / General Industry', issuer: 'OSHA' },
      { name: 'EPA Section 608 Universal Certification', issuer: 'EPA' },
      { name: 'Journeyman Electrician / Plumber License', issuer: 'State Licensing Board' },
      { name: 'First Aid / CPR', issuer: 'Red Cross' },
    ],
    summaryStarters: [
      {
        id: 'trd-mid',
        label: 'Licensed Technician / Foreman',
        levels: ['mid', 'senior', 'executive'],
        text: 'Licensed [HVAC/Electrical/Mechanical] technician with [X]+ years installing, troubleshooting, and maintaining commercial systems with zero lost-time safety incidents and [X%] first-visit fix rate.',
      },
      {
        id: 'trd-entry',
        label: 'Apprentice / Trade Graduate',
        levels: ['student', 'entry'],
        text: 'OSHA-certified trade school graduate trained in schematic reading, preventive inspection, and safe tool operation, ready to contribute reliably on residential and commercial job sites.',
      },
    ],
    bulletTemplates: [
      'Completed [N]+ weekly preventive maintenance and repair work orders across commercial sites with a [X%] first-time resolution rate.',
      'Installed and commissioned [HVAC/electrical/piping] assemblies to state code, passing [N] consecutive municipal inspections on first review.',
      'Led daily toolbox safety briefings for a [N]-person crew, maintaining zero recordable incidents over [X] years.',
    ],
    missingSectionPrompts: [
      {
        section: 'certifications',
        title: 'Add Trade Licenses & Safety Cards',
        reason: 'Employers verify active Journeyman/Master licenses, EPA cards, and OSHA credentials first.',
      },
    ],
  },

  legal: {
    id: 'legal',
    label: 'Legal & Compliance',
    tagline: 'Attorneys, corporate counsel, paralegals, contract managers, and compliance officers.',
    recommendedSections: [
      'contact',
      'summary',
      'experience',
      'education',
      'certifications',
      'skills',
      'publications',
    ],
    hardSkills: [
      'Contract Drafting & Redlining',
      'Regulatory Compliance (GDPR / CCPA / SOX)',
      'Legal Research & Case Analysis',
      'Corporate Governance',
      'Due Diligence & M&A Support',
      'Litigation Discovery',
      'Risk Assessment & Policy Design',
      'Intellectual Property Filings',
    ],
    tools: [
      'Westlaw',
      'LexisNexis',
      'Ironclad CLM',
      'Relativity eDiscovery',
      'DocuSign CLM',
      'Microsoft Word Track Changes',
    ],
    softSkills: [
      'Executive Risk Advisory',
      'Bilateral Negotiation',
      'Precision Legal Writing',
      'Confidentiality & Ethics',
    ],
    typicalCertifications: [
      { name: 'State Bar Admission', issuer: 'State Supreme Court / Bar Association' },
      { name: 'Certified Information Privacy Professional (CIPP/US or CIPP/E)', issuer: 'IAPP' },
      { name: 'Certified Compliance & Ethics Professional (CCEP)', issuer: 'SCCE' },
    ],
    summaryStarters: [
      {
        id: 'leg-mid',
        label: 'Corporate Counsel / Legal Specialist',
        levels: ['mid', 'senior', 'executive'],
        text: '[Bar-admitted Attorney / Compliance Lead] with [X]+ years negotiating commercial SaaS agreements, managing data-privacy compliance, and advising leadership on operational risk reduction.',
      },
      {
        id: 'leg-entry',
        label: 'Paralegal / Law Graduate',
        levels: ['student', 'entry'],
        text: 'Detail-focused [J.D. / Paralegal] candidate experienced in Westlaw legal research, NDA/MSA redlining, and regulatory filing management under strict court and audit deadlines.',
      },
    ],
    bulletTemplates: [
      'Drafted and negotiated [N]+ commercial SaaS, vendor, and NDA agreements annually, reducing average contract turnaround from [X days] to [Y days].',
      'Audited privacy workflows against [GDPR/CCPA] requirements across [N] business units, closing [100%] of pre-audit gaps.',
      'Managed eDiscovery document review and privilege logs for [N] active litigation matters under tight court schedules.',
    ],
    missingSectionPrompts: [
      {
        section: 'certifications',
        title: 'List Bar Admissions & Privacy Credentials',
        reason: 'Include jurisdiction bar admissions, year admitted, and compliance certifications clearly.',
      },
    ],
  },

  hospitality: {
    id: 'hospitality',
    label: 'Hospitality & Service',
    tagline: 'Hotel managers, front-desk leads, culinary staff, event coordinators, and F&B ops.',
    recommendedSections: [
      'contact',
      'summary',
      'experience',
      'skills',
      'certifications',
      'languages',
      'education',
    ],
    hardSkills: [
      'Guest Relations & Service Recovery',
      'Property Operations & Scheduling',
      'Banquet & Event Logistics',
      'Food Safety & Sanitation (HACCP)',
      'Inventory & Vendor Cost Control',
      'POS & Reservation Systems',
      'Upselling & Occupancy Revenue',
    ],
    tools: [
      'Opera PMS',
      'Toast POS',
      'Square POS',
      'OpenTable',
      'Micros Symphony',
      'SevenRooms',
    ],
    softSkills: [
      'Multilingual Hospitality',
      'Calm Conflict Resolution',
      'Shift Team Motivation',
      'High-Volume Multitasking',
    ],
    typicalCertifications: [
      { name: 'ServSafe Food Protection Manager', issuer: 'National Restaurant Association' },
      { name: 'Certified Hotel Administrator (CHA)', issuer: 'AHLEI' },
      { name: 'TIPS Alcohol Safety Certification', issuer: 'TIPS' },
    ],
    summaryStarters: [
      {
        id: 'hosp-mid',
        label: 'Hospitality Operations Lead',
        levels: ['mid', 'senior', 'executive'],
        text: 'Hospitality manager with [X]+ years overseeing front-of-house and guest-experience teams at [N]-room properties. Lifted guest satisfaction scores to [X/5] while cutting labor and waste variance by [X%].',
      },
      {
        id: 'hosp-entry',
        label: 'Guest Services / Event Coordinator',
        levels: ['student', 'entry'],
        text: 'Warm, organized hospitality graduate experienced in Opera PMS check-ins, VIP guest recovery, and coordinating events for up to [N] guests with calm professionalism.',
      },
    ],
    bulletTemplates: [
      'Supervised [N]-person front-office and housekeeping shift team across a [N]-room hotel, boosting guest review scores from [X] to [Y].',
      'Streamlined bar and pantry inventory ordering, trimming weekly spoilage waste by [X%] without stockouts during peak weekends.',
      'Coordinated [N]+ corporate conferences and private banquets totaling [$X] with 98% on-schedule setup.',
    ],
    missingSectionPrompts: [
      {
        section: 'languages',
        title: 'Add Spoken Languages',
        reason: 'Multilingual ability is a high-value differentiator in guest-facing hospitality roles.',
      },
    ],
  },

  'engineering-non-it': {
    id: 'engineering-non-it',
    label: 'Engineering (Civil / Mech / Core)',
    tagline: 'Mechanical, civil, electrical, manufacturing, structural, and industrial engineers.',
    recommendedSections: [
      'contact',
      'summary',
      'experience',
      'skills',
      'projects',
      'education',
      'certifications',
    ],
    hardSkills: [
      'CAD Modeling & Drafting',
      'Finite Element Analysis (FEA)',
      'GD&T & Tolerance Stack-Up',
      'Root Cause Analysis (8D / FMEA)',
      'Lean Manufacturing & Six Sigma',
      'Structural / Thermal Load Calculation',
      'Bill of Materials (BOM) Management',
      'Site Inspection & Commissioning',
    ],
    tools: [
      'SolidWorks',
      'AutoCAD',
      'ANSYS',
      'MATLAB',
      'Revit',
      'CATIA',
      'Minitab',
      'PLC / SCADA',
    ],
    softSkills: [
      'Cross-Site Contractor Coordination',
      'Safety Sign-Off Discipline',
      'Supplier Quality Audits',
      'Design-for-Manufacturability Reviews',
    ],
    typicalCertifications: [
      { name: 'Engineer in Training (EIT / FE)', issuer: 'NCEES' },
      { name: 'Professional Engineer (PE) License', issuer: 'State Licensing Board' },
      { name: 'Certified SolidWorks Professional (CSWP)', issuer: 'Dassault Systèmes' },
      { name: 'Six Sigma Green Belt', issuer: 'ASQ' },
    ],
    summaryStarters: [
      {
        id: 'eng-mid',
        label: 'Mechanical / Civil / Manufacturing Engineer',
        levels: ['mid', 'senior', 'executive'],
        text: '[Mechanical/Civil/Manufacturing] engineer ([PE/EIT]) with [X]+ years taking designs from CAD specification through field commissioning. Cut unit scrap by [X%] and delivered [$XM] capital projects on schedule.',
      },
      {
        id: 'eng-entry',
        label: 'Core Engineering Graduate',
        levels: ['student', 'entry'],
        text: '[B.E./B.S.] Engineering graduate proficient in [SolidWorks, AutoCAD, ANSYS], GD&T, and FMEA validation, with hands-on capstone prototyping and manufacturing internship experience.',
      },
    ],
    bulletTemplates: [
      'Designed [N]+ precision assemblies in [SolidWorks/AutoCAD] with full GD&T tolerances, cutting CNC rework by [X%].',
      'Led FMEA and root-cause corrective actions on production line [X], boosting overall equipment effectiveness (OEE) by [X%].',
      'Supervised field testing and contractor RFIs across a [$XM] infrastructure package delivered [X weeks] ahead of milestone.',
    ],
    missingSectionPrompts: [
      {
        section: 'certifications',
        title: 'Highlight FE/PE, CAD, or Six Sigma Credentials',
        reason: 'Engineering hiring managers scan immediately for PE/EIT licensure and Six Sigma/CAD certifications.',
      },
    ],
  },

  'customer-support': {
    id: 'customer-support',
    label: 'Customer Support',
    tagline: 'Support specialists, technical support engineers, customer success, and escalation leads.',
    recommendedSections: [
      'contact',
      'summary',
      'experience',
      'skills',
      'achievements',
      'education',
      'languages',
    ],
    hardSkills: [
      'Multi-Channel Ticket Triage',
      'SLA & Escalation Management',
      'Knowledge Base Authoring',
      'Root-Cause Bug Reproduction',
      'Onboarding & Customer Training',
      'Churn Risk Identification',
      'CSAT & NPS Improvement',
    ],
    tools: [
      'Zendesk',
      'Intercom',
      'Freshdesk',
      'Jira',
      'Salesforce Service Cloud',
      'Postman',
      'SQL',
    ],
    softSkills: [
      'Empathetic De-escalation',
      'Clear Written Troubleshooting',
      'Product Feedback Advocacy',
      'Queue Prioritization',
    ],
    typicalCertifications: [
      { name: 'HDI Customer Service Representative (HDI-CSR)', issuer: 'HDI' },
      { name: 'ITIL 4 Foundation', issuer: 'AXELOS' },
    ],
    summaryStarters: [
      {
        id: 'cs-mid',
        label: 'Senior Support / Customer Success Specialist',
        levels: ['mid', 'senior', 'executive'],
        text: 'Customer support specialist with [X]+ years resolving Tier-2/3 technical and billing issues in [Zendesk/Intercom]. Maintained [96%+] CSAT across [N]+ weekly tickets while authoring self-serve guides that deflected [X%] volume.',
      },
      {
        id: 'cs-entry',
        label: 'Support Associate',
        levels: ['student', 'entry', 'career-change'],
        text: 'Clear, patient communicator skilled in Zendesk ticket triage, calm issue resolution, and documenting reproducible product steps so customers receive accurate answers on first contact.',
      },
    ],
    bulletTemplates: [
      'Resolved [N]+ weekly email and chat escalations with a [97%] CSAT rating and [X]-minute median first-response time.',
      'Published [N] searchable troubleshooting articles in [Zendesk Guide], deflecting repeat tickets by [X%] within [N] months.',
      'Partnered with engineering via Jira bug reproductions, cutting recurring top-issue escalations by [X%].',
    ],
    missingSectionPrompts: [
      {
        section: 'skills',
        title: 'List Ticketing & Diagnostic Tools',
        reason: 'Include exact platforms (Zendesk, Intercom, Jira, Salesforce) used in support queues.',
      },
    ],
  },

  'admin-ops': {
    id: 'admin-ops',
    label: 'Admin & Operations',
    tagline: 'Operations coordinators, executive assistants, office managers, and supply-chain planners.',
    recommendedSections: [
      'contact',
      'summary',
      'experience',
      'skills',
      'education',
      'certifications',
    ],
    hardSkills: [
      'Standard Operating Procedures (SOPs)',
      'Vendor & Contract Coordination',
      'Executive Calendar & Travel Logistics',
      'Inventory & Procurement Planning',
      'Meeting Minutes & Action Tracking',
      'Process Automation & Reporting',
      'Cross-Team Resource Scheduling',
    ],
    tools: [
      'Microsoft Excel / Google Sheets',
      'Notion',
      'Asana / Monday.com',
      'Jira',
      'Slack / Microsoft Teams',
      'SAP / NetSuite',
    ],
    softSkills: [
      'Discretion & Confidentiality',
      'Proactive Bottleneck Clearing',
      'Vendor Negotiation',
      'Executive Communication',
    ],
    typicalCertifications: [
      { name: 'Certified Associate in Project Management (CAPM)', issuer: 'PMI' },
      { name: 'Certified Administrative Professional (CAP)', issuer: 'IAAP' },
    ],
    summaryStarters: [
      {
        id: 'ops-mid',
        label: 'Operations Manager / Executive Coordinator',
        levels: ['mid', 'senior', 'executive'],
        text: 'Operations specialist with [X]+ years streamlining SOPs, vendor budgets, and cross-functional logistics for [N]-person organizations. Cut annual supply spend by [X%] and kept leadership calendars and board prep seamless.',
      },
      {
        id: 'ops-entry',
        label: 'Operations & Administrative Coordinator',
        levels: ['student', 'entry', 'career-change'],
        text: 'Organized operations coordinator proficient in Excel reporting, Asana workflow tracking, and vendor scheduling, focused on keeping daily logistics accurate and responsive.',
      },
    ],
    bulletTemplates: [
      'Renegotiated [N] recurring facility and software vendor contracts, saving [$X] annually without service reductions.',
      'Documented [N]+ repeatable onboarding and procurement SOPs in [Notion], cutting new-hire setup time by [X%].',
      'Coordinated executive schedules, quarterly offsites for [N]+ attendees, and monthly expense reconciliations under budget.',
    ],
    missingSectionPrompts: [
      {
        section: 'skills',
        title: 'Include Operations & Spreadsheet Tools',
        reason: 'Hiring managers look for specific workflow tools (Excel, Asana, Notion, SAP) alongside soft skills.',
      },
    ],
  },

  'freelance-consulting': {
    id: 'freelance-consulting',
    label: 'Freelance & Consulting',
    tagline: 'Independent consultants, fractional leads, agency contractors, and advisory specialists.',
    recommendedSections: [
      'contact',
      'summary',
      'experience',
      'projects',
      'skills',
      'achievements',
      'education',
    ],
    hardSkills: [
      'Client Scoping & SOW Delivery',
      'Discovery Workshops',
      'Executive Roadmapping',
      'ROI & Value Audit',
      'Milestone & Retainer Management',
      'Cross-Client Solution Architecture',
    ],
    tools: [
      'Notion / Confluence',
      'Figma',
      'Excel / Sheets',
      'Stripe / QuickBooks',
      'Loom',
      'HubSpot',
    ],
    softSkills: [
      'C-Suite Stakeholder Alignment',
      'Scope Boundary Management',
      'Rapid Domain Ramp-Up',
      'Independent Ownership',
    ],
    typicalCertifications: [
      { name: 'Project Management Professional (PMP)', issuer: 'PMI' },
      { name: 'Certified Management Consultant (CMC)', issuer: 'IMC' },
    ],
    summaryStarters: [
      {
        id: 'con-mid',
        label: 'Independent Consultant / Fractional Lead',
        levels: ['mid', 'senior', 'executive'],
        text: 'Independent [domain] consultant partnering with [N]+ growth-stage and enterprise clients to solve [bottleneck]. Delivered [$XM / X%] measurable client gains across [X]-week scoped engagements with [X%] repeat referrals.',
      },
      {
        id: 'con-change',
        label: 'Transitioning to Consulting',
        levels: ['career-change', 'entry'],
        text: 'Client-focused specialist combining [X] years of in-house [domain] execution with structured discovery, clear SOW milestones, and practical recommendations tailored to lean teams.',
      },
    ],
    bulletTemplates: [
      'Delivered [N]-week [audit/implementation] for a [$XM] client, uncovering [X%] cost savings and [Y%] faster turnaround.',
      'Scoped and executed [N]+ client engagements on fixed milestones with [95%+] repeat retainer renewal.',
      'Facilitated executive alignment workshops across [N] departments, converting competing priorities into a 90-day delivery roadmap.',
    ],
    missingSectionPrompts: [
      {
        section: 'projects',
        title: 'Group Client Engagements Clearly',
        reason: 'Summarizing key client deliverables in Projects or grouped Experience entries shows tangible proof without listing dozens of tiny gigs.',
      },
    ],
  },

  'research-academia': {
    id: 'research-academia',
    label: 'Research & Academia',
    tagline: 'Postdocs, PhD researchers, lab scientists, lecturers, and grant-funded investigators.',
    recommendedSections: [
      'contact',
      'summary',
      'education',
      'publications',
      'experience',
      'projects',
      'achievements',
      'skills',
    ],
    hardSkills: [
      'Experimental Study Design',
      'Statistical & Quantitative Modeling',
      'Peer-Reviewed Manuscript Writing',
      'Grant Proposal Authoring',
      'Literature Review & Meta-Analysis',
      'Reproducible Data Pipelines',
      'IRB / Lab Ethics Compliance',
    ],
    tools: [
      'Python (NumPy / SciPy / Pandas)',
      'R / RStudio',
      'LaTeX',
      'MATLAB',
      'SPSS / Stata',
      'Zotero / Mendeley',
      'Git',
    ],
    softSkills: [
      'Conference Presentation',
      'Undergraduate Lab Mentoring',
      'Cross-Institution Collaboration',
      'Peer Review Rigor',
    ],
    typicalCertifications: [
      { name: 'CITI Human Subjects Research Protection', issuer: 'CITI Program' },
      { name: 'Biosafety & Lab Compliance Training', issuer: 'Institutional EHS' },
    ],
    summaryStarters: [
      {
        id: 'res-mid',
        label: 'Postdoctoral / Senior Researcher',
        levels: ['mid', 'senior', 'executive'],
        text: '[PhD/Postdoctoral] researcher specializing in [subfield] with [N] peer-reviewed publications and [$XK] in contributed grant funding. Experienced leading reproducible [computational/wet-lab] studies and mentoring [N] graduate trainees.',
      },
      {
        id: 'res-entry',
        label: 'Graduate Researcher / Lab Associate',
        levels: ['student', 'entry'],
        text: '[M.S./PhD] researcher trained in [quantitative/experimental] study design, [Python/R/LaTeX], and collaborative manuscript preparation across multi-lab datasets.',
      },
    ],
    bulletTemplates: [
      'Designed and executed [N]-sample longitudinal study in [method/tool], resulting in [N] first-author publications in [Venue].',
      'Co-authored successful [$XK] [NSF/NIH/institutional] grant proposal by synthesizing preliminary power analysis and pilot data.',
      'Built reproducible [Python/R] analysis pipeline cutting dataset cleaning time from [X days] to [Y hours] for a [N]-member lab.',
    ],
    missingSectionPrompts: [
      {
        section: 'publications',
        title: 'Add Publications Section',
        reason: 'Academic and R&D reviewers look directly for peer-reviewed papers, preprints, and DOIs.',
      },
    ],
  },

  'student-fresher': {
    id: 'student-fresher',
    label: 'Student & Fresher',
    tagline: 'University students, recent graduates, bootcamp grads, and first-role applicants.',
    recommendedSections: [
      'contact',
      'summary',
      'education',
      'projects',
      'internships',
      'skills',
      'certifications',
      'extracurriculars',
    ],
    hardSkills: [
      'Academic Research & Problem Solving',
      'Data Analysis & Spreadsheets',
      'Technical Documentation',
      'Presentation & Slide Design',
      'Project Scoping & Delivery',
      'Version Control & Team Workflows',
    ],
    tools: [
      'Microsoft Excel / Google Sheets',
      'Python / SQL / TypeScript',
      'Git & GitHub',
      'Figma / Canva',
      'Notion',
    ],
    softSkills: [
      'Fast Ramp-Up & Coachability',
      'Club & Hackathon Teamwork',
      'Structured Time Management',
      'Written & Verbal Clarity',
    ],
    typicalCertifications: [
      { name: 'Google Data Analytics / Career Certificate', issuer: 'Coursera' },
      { name: 'AWS Certified Cloud Practitioner', issuer: 'Amazon Web Services' },
      { name: 'NPTEL / University Honors Certificate', issuer: 'NPTEL' },
    ],
    summaryStarters: [
      {
        id: 'stu-entry',
        label: 'University Student / Fresh Graduate',
        levels: ['student', 'entry'],
        text: 'Motivated [Degree, e.g. B.Tech Computer Science] graduate ([GPA/Year]) with [N] hands-on [academic projects/internships] in [core tools]. Eager to contribute analytical problem-solving, clean execution, and quick learning in a [Target Role] role.',
      },
      {
        id: 'stu-change',
        label: 'Bootcamp / Self-Taught Entry Candidate',
        levels: ['career-change'],
        text: 'Entry-level [Target Role] backed by [N] deployed portfolio projects and prior experience in [previous strength], combining practical technical execution with reliable team communication.',
      },
    ],
    bulletTemplates: [
      'Built [capstone/hackathon project] using [tools] for [N] test users, automating [task] and presenting results to [N] faculty/judges.',
      'Completed [N]-week internship supporting [team], organizing [N]+ records/features and cutting manual checks by [X%].',
      'Led [student club / volunteer] team of [N] peers to organize [event/workshop] attended by [M]+ participants.',
    ],
    missingSectionPrompts: [
      {
        section: 'projects',
        title: 'Add Academic or Personal Projects',
        reason: 'Without full-time work history, 2–3 concrete projects prove real execution ability.',
      },
      {
        section: 'internships',
        title: 'Highlight Internships or Volunteering',
        reason: 'Even short summer internships, lab assistantships, or campus leadership roles demonstrate workplace readiness.',
      },
    ],
  },
};

export const DOMAIN_PRESET_LIST: DomainPresetConfig[] = Object.values(DOMAIN_PRESETS);

export function getDomainPreset(id: DomainPresetId): DomainPresetConfig {
  return DOMAIN_PRESETS[id] ?? DOMAIN_PRESETS['tech-it'];
}
