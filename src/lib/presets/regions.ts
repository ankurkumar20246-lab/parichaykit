import type { RegionCode, RegionConfig } from '@/types/resume';

export const REGION_CONFIGS: Record<RegionCode, RegionConfig> = {
  'us-ca': {
    code: 'us-ca',
    label: 'United States & Canada',
    defaultPaperSize: 'LETTER',
    defaultDateFormat: 'MMM YYYY',
    defaultDocumentLabel: 'Resume',
    recommendedMaxPages: 1,
    photoAllowedByDefault: false,
    personalDetailsCustomary: false,
    supportsDeclaration: false,
    spellingHint: 'US',
    notes:
      'US Letter (8.5 x 11 in) standard. Photos, age, and marital status are omitted to prevent screening bias.',
  },
  in: {
    code: 'in',
    label: 'India',
    defaultPaperSize: 'A4',
    defaultDateFormat: 'MMM YYYY',
    defaultDocumentLabel: 'Resume',
    recommendedMaxPages: 2,
    photoAllowedByDefault: false,
    personalDetailsCustomary: false,
    supportsDeclaration: true,
    spellingHint: 'UK',
    notes:
      'A4 standard. Supports optional formal Declaration block for PSU, campus, and traditional roles.',
  },
  uk: {
    code: 'uk',
    label: 'United Kingdom',
    defaultPaperSize: 'A4',
    defaultDateFormat: 'MMM YYYY',
    defaultDocumentLabel: 'CV',
    recommendedMaxPages: 2,
    photoAllowedByDefault: false,
    personalDetailsCustomary: false,
    supportsDeclaration: false,
    spellingHint: 'UK',
    notes:
      'A4 standard, titled CV. Typically 2 pages with British spelling and no photo or date of birth.',
  },
  eu: {
    code: 'eu',
    label: 'Europe (Mainland)',
    defaultPaperSize: 'A4',
    defaultDateFormat: 'MM/YYYY',
    defaultDocumentLabel: 'CV',
    recommendedMaxPages: 2,
    photoAllowedByDefault: true,
    personalDetailsCustomary: false,
    supportsDeclaration: false,
    spellingHint: 'UK',
    notes:
      'A4 standard. Optional photo toggle available for countries where headshots remain customary.',
  },
  me: {
    code: 'me',
    label: 'Middle East & Gulf',
    defaultPaperSize: 'A4',
    defaultDateFormat: 'MMM YYYY',
    defaultDocumentLabel: 'CV',
    recommendedMaxPages: 2,
    photoAllowedByDefault: true,
    personalDetailsCustomary: true,
    supportsDeclaration: false,
    spellingHint: 'UK',
    notes:
      'A4 standard. Optional photo and nationality/personal fields can be enabled when requested by employers.',
  },
  au: {
    code: 'au',
    label: 'Australia & New Zealand',
    defaultPaperSize: 'A4',
    defaultDateFormat: 'MMM YYYY',
    defaultDocumentLabel: 'Resume',
    recommendedMaxPages: 2,
    photoAllowedByDefault: false,
    personalDetailsCustomary: false,
    supportsDeclaration: false,
    spellingHint: 'UK',
    notes:
      'A4 standard. 2 pages common; photos and personal details are omitted by default.',
  },
};

export const REGION_LIST: RegionConfig[] = Object.values(REGION_CONFIGS);
