/**
 * Canonical TypeScript contracts for ResumeForge.
 * Covers all 15 resume sections, formatting, regional/domain presets,
 * templates, diagnostics, version snapshots, application tracking, and backups.
 */

export const RESUME_SECTION_TYPES = [
  'contact',
  'summary',
  'experience',
  'education',
  'skills',
  'certifications',
  'projects',
  'internships',
  'achievements',
  'languages',
  'volunteering',
  'publications',
  'extracurriculars',
  'declaration',
  'custom',
] as const;

export type ResumeSectionType = (typeof RESUME_SECTION_TYPES)[number];

export const REGION_CODES = ['us-ca', 'in', 'uk', 'eu', 'me', 'au'] as const;
export type RegionCode = (typeof REGION_CODES)[number];

export const DOMAIN_PRESET_IDS = [
  'tech-it',
  'healthcare',
  'education',
  'finance',
  'sales-marketing',
  'design-creative',
  'government-psu',
  'trades',
  'legal',
  'hospitality',
  'engineering-non-it',
  'customer-support',
  'admin-ops',
  'freelance-consulting',
  'research-academia',
  'student-fresher',
] as const;

export type DomainPresetId = (typeof DOMAIN_PRESET_IDS)[number];

export const ATS_FONT_IDS = [
  'plus-jakarta-sans',
  'source-serif-4',
  'inter',
  'georgia',
  'calibri',
  'times-new-roman',
  'arial',
  'noto-sans-devanagari',
] as const;

export type AtsFontId = (typeof ATS_FONT_IDS)[number];

export type PaperSize = 'A4' | 'LETTER';

export type DateFormatOption =
  | 'MMM YYYY'
  | 'MM/YYYY'
  | 'YYYY-MM'
  | 'YYYY'
  | 'DD MMM YYYY';

export type MarginPreset = 'compact' | 'standard' | 'spacious';

export type ExperienceLevel =
  | 'student'
  | 'entry'
  | 'mid'
  | 'senior'
  | 'executive'
  | 'career-change';

export type DocumentLabel = 'Resume' | 'CV';

export interface CustomLink {
  id: string;
  label: string;
  url: string;
}

export interface ContactInfo {
  fullName: string;
  targetTitle: string;
  email: string;
  phone: string;
  city: string;
  state: string;
  country: string;
  postalCode?: string;
  linkedin: string;
  github: string;
  website: string;
  customLinks: CustomLink[];
  /** Optional photo data URL; strictly hidden unless enabled for customary regions */
  photoDataUrl?: string;
  /** Optional personal details; strictly off by default outside customary regions */
  dateOfBirth?: string;
  maritalStatus?: string;
  nationality?: string;
}

export interface ResumeBullet {
  id: string;
  /** Restricted inline formatting only: **bold** and *italic* */
  text: string;
}

export interface SummarySectionData {
  /** Restricted inline formatting only: **bold**, *italic*, and line bullets */
  text: string;
}

export interface ExperienceItem {
  id: string;
  company: string;
  role: string;
  location: string;
  employmentType?: string;
  startDate: string;
  endDate: string;
  isCurrent: boolean;
  summary?: string;
  bullets: ResumeBullet[];
}

export interface EducationItem {
  id: string;
  institution: string;
  degree: string;
  fieldOfStudy: string;
  location: string;
  startDate: string;
  endDate: string;
  isCurrent: boolean;
  grade?: string;
  coursework?: string;
  honors?: string;
  bullets: ResumeBullet[];
}

export interface SkillGroup {
  id: string;
  category: string;
  items: string[];
}

export interface CertificationItem {
  id: string;
  name: string;
  issuer: string;
  issueDate: string;
  expiryDate?: string;
  credentialId?: string;
  credentialUrl?: string;
}

export interface ProjectItem {
  id: string;
  name: string;
  role?: string;
  url?: string;
  repoUrl?: string;
  startDate?: string;
  endDate?: string;
  isCurrent?: boolean;
  technologies: string[];
  bullets: ResumeBullet[];
}

export interface InternshipItem {
  id: string;
  organization: string;
  role: string;
  location: string;
  startDate: string;
  endDate: string;
  isCurrent: boolean;
  bullets: ResumeBullet[];
}

export interface AchievementItem {
  id: string;
  title: string;
  issuer?: string;
  date?: string;
  description: string;
}

export type LanguageProficiency =
  | 'native'
  | 'fluent'
  | 'professional'
  | 'intermediate'
  | 'basic';

export interface LanguageItem {
  id: string;
  language: string;
  proficiency: LanguageProficiency;
}

export interface VolunteeringItem {
  id: string;
  organization: string;
  role: string;
  location?: string;
  startDate?: string;
  endDate?: string;
  isCurrent?: boolean;
  bullets: ResumeBullet[];
}

export interface PublicationItem {
  id: string;
  title: string;
  venue: string;
  date: string;
  authors?: string;
  url?: string;
  doi?: string;
  summary?: string;
}

export interface ExtracurricularItem {
  id: string;
  activity: string;
  role?: string;
  organization?: string;
  startDate?: string;
  endDate?: string;
  bullets: ResumeBullet[];
}

export interface DeclarationBlock {
  text: string;
  place: string;
  date: string;
  signatureName: string;
}

export interface CustomSectionItem {
  id: string;
  title: string;
  subtitle?: string;
  date?: string;
  location?: string;
  description?: string;
  bullets: ResumeBullet[];
}

export interface CustomSectionData {
  id: string;
  title: string;
  items: CustomSectionItem[];
}

export interface ResumeSectionMeta {
  /** Matches section key for standard sections or custom section id for 'custom' */
  id: string;
  type: ResumeSectionType;
  title: string;
  visible: boolean;
  order: number;
}

export interface ResumeFormatting {
  templateId: string;
  accentColor: string;
  fontFamily: AtsFontId;
  fontSizePt: number;
  lineHeight: number;
  marginPreset: MarginPreset;
  dateFormat: DateFormatOption;
  paperSize: PaperSize;
  showPageBreakGuide: boolean;
  bulletStyle: 'disc' | 'hyphen' | 'square';
}

export interface TargetJobContext {
  title: string;
  company: string;
  jobDescription: string;
  url?: string;
}

export interface ResumeMetadata {
  region: RegionCode;
  domain: DomainPresetId;
  locale: 'en' | 'hi';
  experienceLevel: ExperienceLevel;
  showPhoto: boolean;
  showPersonalDetails: boolean;
  documentLabel: DocumentLabel;
  isMasterProfile: boolean;
  masterProfileId?: string;
  targetJob?: TargetJobContext;
}

export interface ResumeContent {
  contact: ContactInfo;
  summary: SummarySectionData;
  experience: ExperienceItem[];
  education: EducationItem[];
  skills: SkillGroup[];
  certifications: CertificationItem[];
  projects: ProjectItem[];
  internships: InternshipItem[];
  achievements: AchievementItem[];
  languages: LanguageItem[];
  volunteering: VolunteeringItem[];
  publications: PublicationItem[];
  extracurriculars: ExtracurricularItem[];
  declaration: DeclarationBlock;
  customSections: Record<string, CustomSectionData>;
}

export interface ResumeDocument {
  id: string;
  schemaVersion: 1;
  title: string;
  createdAt: string;
  updatedAt: string;
  lastAtsScore?: number;
  lastHealthScore?: number;
  metadata: ResumeMetadata;
  formatting: ResumeFormatting;
  sections: ResumeSectionMeta[];
  content: ResumeContent;
}

/* -------------------------------------------------------------------------- */
/* Templates, Region & Domain Configs                                         */
/* -------------------------------------------------------------------------- */

export type TemplateCategory =
  | 'classic-ats'
  | 'modern-minimal'
  | 'fresher-student'
  | 'executive'
  | 'academic-cv'
  | 'creative-designer'
  | 'technical-engineering'
  | 'government-formal'
  | 'healthcare'
  | 'two-tone';

export type TemplateEngineId =
  | 'classic-single'
  | 'editorial-rule'
  | 'academic-structured'
  | 'executive-centered'
  | 'technical-compact'
  | 'two-tone-band';

export interface TemplateConfig {
  id: string;
  name: string;
  category: TemplateCategory;
  engine: TemplateEngineId;
  description: string;
  atsScore: number;
  atsSafe: boolean;
  atsNotice?: string;
  recommendedLevels: ExperienceLevel[];
  recommendedDomains: DomainPresetId[];
  defaultAccent: string;
  defaultFont: AtsFontId;
  headerAlign: 'left' | 'center' | 'split';
  sectionDivider: 'line' | 'double' | 'left-accent' | 'band' | 'minimal';
  uppercaseHeadings: boolean;
  compactDensity: boolean;
}

export interface RegionConfig {
  code: RegionCode;
  label: string;
  defaultPaperSize: PaperSize;
  defaultDateFormat: DateFormatOption;
  defaultDocumentLabel: DocumentLabel;
  recommendedMaxPages: number;
  photoAllowedByDefault: boolean;
  personalDetailsCustomary: boolean;
  supportsDeclaration: boolean;
  spellingHint: 'US' | 'UK';
  notes: string;
}

/* -------------------------------------------------------------------------- */
/* Diagnostics, Versions, Tracker & Backup                                    */
/* -------------------------------------------------------------------------- */

export type HealthSeverity = 'pass' | 'warn' | 'fail';

export interface HealthCheckItem {
  id: string;
  label: string;
  severity: HealthSeverity;
  detail: string;
  focusSectionId?: string;
  focusFieldId?: string;
}

export interface ResumeVersion {
  id: string;
  resumeId: string;
  name: string;
  createdAt: string;
  isAutoSnapshot: boolean;
  atsScore?: number;
  healthScore?: number;
  snapshot: ResumeDocument;
}

export type ApplicationStatus =
  | 'saved'
  | 'applied'
  | 'screening'
  | 'interview'
  | 'offer'
  | 'rejected'
  | 'withdrawn';

export interface ApplicationItem {
  id: string;
  company: string;
  role: string;
  resumeId?: string;
  resumeTitle?: string;
  status: ApplicationStatus;
  appliedDate?: string;
  followUpDate?: string;
  location?: string;
  url?: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export type CoverLetterTone = 'direct' | 'formal' | 'warm';

export interface CoverLetterDocument {
  id: string;
  resumeId?: string;
  title: string;
  company: string;
  role: string;
  recipientName?: string;
  tone: CoverLetterTone;
  jobDescription: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface ResumeBackupBundle {
  schemaVersion: 1;
  exportedAt: string;
  app: 'ResumeForge';
  resumes: ResumeDocument[];
  versions: ResumeVersion[];
  applications: ApplicationItem[];
  coverLetters: CoverLetterDocument[];
}
