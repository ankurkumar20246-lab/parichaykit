import { z } from 'zod';
import {
  ATS_FONT_IDS,
  DOMAIN_PRESET_IDS,
  REGION_CODES,
  RESUME_SECTION_TYPES,
  type ResumeBackupBundle,
  type ResumeDocument,
} from '@/types/resume';

const bulletSchema = z.object({
  id: z.string().min(1),
  text: z.string(),
});

const customLinkSchema = z.object({
  id: z.string().min(1),
  label: z.string(),
  url: z.string(),
});

const contactSchema = z.object({
  fullName: z.string(),
  targetTitle: z.string(),
  email: z.string(),
  phone: z.string(),
  city: z.string(),
  state: z.string(),
  country: z.string(),
  postalCode: z.string().optional(),
  linkedin: z.string(),
  github: z.string(),
  website: z.string(),
  customLinks: z.array(customLinkSchema).default([]),
  photoDataUrl: z.string().optional(),
  dateOfBirth: z.string().optional(),
  maritalStatus: z.string().optional(),
  nationality: z.string().optional(),
});

const experienceSchema = z.object({
  id: z.string().min(1),
  company: z.string(),
  role: z.string(),
  location: z.string(),
  employmentType: z.string().optional(),
  startDate: z.string(),
  endDate: z.string(),
  isCurrent: z.boolean(),
  summary: z.string().optional(),
  bullets: z.array(bulletSchema),
});

const educationSchema = z.object({
  id: z.string().min(1),
  institution: z.string(),
  degree: z.string(),
  fieldOfStudy: z.string(),
  location: z.string(),
  startDate: z.string(),
  endDate: z.string(),
  isCurrent: z.boolean(),
  grade: z.string().optional(),
  coursework: z.string().optional(),
  honors: z.string().optional(),
  bullets: z.array(bulletSchema),
});

const skillGroupSchema = z.object({
  id: z.string().min(1),
  category: z.string(),
  items: z.array(z.string()),
});

const certificationSchema = z.object({
  id: z.string().min(1),
  name: z.string(),
  issuer: z.string(),
  issueDate: z.string(),
  expiryDate: z.string().optional(),
  credentialId: z.string().optional(),
  credentialUrl: z.string().optional(),
});

const projectSchema = z.object({
  id: z.string().min(1),
  name: z.string(),
  role: z.string().optional(),
  url: z.string().optional(),
  repoUrl: z.string().optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  isCurrent: z.boolean().optional(),
  technologies: z.array(z.string()),
  bullets: z.array(bulletSchema),
});

const internshipSchema = z.object({
  id: z.string().min(1),
  organization: z.string(),
  role: z.string(),
  location: z.string(),
  startDate: z.string(),
  endDate: z.string(),
  isCurrent: z.boolean(),
  bullets: z.array(bulletSchema),
});

const achievementSchema = z.object({
  id: z.string().min(1),
  title: z.string(),
  issuer: z.string().optional(),
  date: z.string().optional(),
  description: z.string(),
});

const languageSchema = z.object({
  id: z.string().min(1),
  language: z.string(),
  proficiency: z.enum(['native', 'fluent', 'professional', 'intermediate', 'basic']),
});

const volunteeringSchema = z.object({
  id: z.string().min(1),
  organization: z.string(),
  role: z.string(),
  location: z.string().optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  isCurrent: z.boolean().optional(),
  bullets: z.array(bulletSchema),
});

const publicationSchema = z.object({
  id: z.string().min(1),
  title: z.string(),
  venue: z.string(),
  date: z.string(),
  authors: z.string().optional(),
  url: z.string().optional(),
  doi: z.string().optional(),
  summary: z.string().optional(),
});

const extracurricularSchema = z.object({
  id: z.string().min(1),
  activity: z.string(),
  role: z.string().optional(),
  organization: z.string().optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  bullets: z.array(bulletSchema),
});

const customSectionSchema = z.object({
  id: z.string().min(1),
  title: z.string(),
  items: z.array(
    z.object({
      id: z.string().min(1),
      title: z.string(),
      subtitle: z.string().optional(),
      date: z.string().optional(),
      location: z.string().optional(),
      description: z.string().optional(),
      bullets: z.array(bulletSchema),
    })
  ),
});

export const resumeDocumentSchema: z.ZodType<ResumeDocument> = z.object({
  id: z.string().min(1),
  schemaVersion: z.literal(1),
  title: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
  lastAtsScore: z.number().optional(),
  lastHealthScore: z.number().optional(),
  metadata: z.object({
    region: z.enum(REGION_CODES),
    domain: z.enum(DOMAIN_PRESET_IDS),
    locale: z.enum(['en', 'hi']),
    experienceLevel: z.enum([
      'student',
      'entry',
      'mid',
      'senior',
      'executive',
      'career-change',
    ]),
    showPhoto: z.boolean(),
    showPersonalDetails: z.boolean(),
    documentLabel: z.enum(['Resume', 'CV']),
    isMasterProfile: z.boolean(),
    masterProfileId: z.string().optional(),
    targetJob: z
      .object({
        title: z.string(),
        company: z.string(),
        jobDescription: z.string(),
        url: z.string().optional(),
      })
      .optional(),
  }),
  formatting: z.object({
    templateId: z.string(),
    accentColor: z.string(),
    fontFamily: z.enum(ATS_FONT_IDS),
    fontSizePt: z.number(),
    lineHeight: z.number(),
    marginPreset: z.enum(['compact', 'standard', 'spacious']),
    dateFormat: z.enum(['MMM YYYY', 'MM/YYYY', 'YYYY-MM', 'YYYY', 'DD MMM YYYY']),
    paperSize: z.enum(['A4', 'LETTER']),
    showPageBreakGuide: z.boolean(),
    bulletStyle: z.enum(['disc', 'hyphen', 'square']),
  }),
  sections: z.array(
    z.object({
      id: z.string().min(1),
      type: z.enum(RESUME_SECTION_TYPES),
      title: z.string(),
      visible: z.boolean(),
      order: z.number(),
    })
  ),
  content: z.object({
    contact: contactSchema,
    summary: z.object({ text: z.string() }),
    experience: z.array(experienceSchema),
    education: z.array(educationSchema),
    skills: z.array(skillGroupSchema),
    certifications: z.array(certificationSchema),
    projects: z.array(projectSchema),
    internships: z.array(internshipSchema),
    achievements: z.array(achievementSchema),
    languages: z.array(languageSchema),
    volunteering: z.array(volunteeringSchema),
    publications: z.array(publicationSchema),
    extracurriculars: z.array(extracurricularSchema),
    declaration: z.object({
      text: z.string(),
      place: z.string(),
      date: z.string(),
      signatureName: z.string(),
    }),
    customSections: z.record(z.string(), customSectionSchema),
  }),
});

export const backupBundleSchema: z.ZodType<ResumeBackupBundle> = z.object({
  schemaVersion: z.literal(1),
  exportedAt: z.string(),
  app: z.literal('ResumeForge'),
  resumes: z.array(resumeDocumentSchema),
  versions: z.array(
    z.object({
      id: z.string(),
      resumeId: z.string(),
      name: z.string(),
      createdAt: z.string(),
      isAutoSnapshot: z.boolean(),
      atsScore: z.number().optional(),
      healthScore: z.number().optional(),
      snapshot: resumeDocumentSchema,
    })
  ).default([]),
  applications: z.array(
    z.object({
      id: z.string(),
      company: z.string(),
      role: z.string(),
      resumeId: z.string().optional(),
      resumeTitle: z.string().optional(),
      status: z.enum([
        'saved',
        'applied',
        'screening',
        'interview',
        'offer',
        'rejected',
        'withdrawn',
      ]),
      appliedDate: z.string().optional(),
      followUpDate: z.string().optional(),
      location: z.string().optional(),
      url: z.string().optional(),
      notes: z.string(),
      createdAt: z.string(),
      updatedAt: z.string(),
    })
  ).default([]),
  coverLetters: z.array(
    z.object({
      id: z.string(),
      resumeId: z.string().optional(),
      title: z.string(),
      company: z.string(),
      role: z.string(),
      recipientName: z.string().optional(),
      tone: z.enum(['direct', 'formal', 'warm']),
      jobDescription: z.string(),
      content: z.string(),
      createdAt: z.string(),
      updatedAt: z.string(),
    })
  ).default([]),
});
