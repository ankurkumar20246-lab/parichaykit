/**
 * Unified browser-only upload validation & parsing pipeline for PDF, DOCX, and pasted text.
 */

import type { ResumeDocument, ResumeSectionType } from '@/types/resume';
import { extractTextFromPdfBuffer } from '@/lib/parsers/pdf-parser';
import { extractTextFromDocxBuffer } from '@/lib/parsers/docx-parser';
import { parseResumeTextToDocument } from '@/lib/parsers/resume-text-parser';
import {
  evaluateAtsReadiness,
  type AtsReadinessReport,
} from '@/lib/ats/score-engine';

export const MAX_RESUME_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB

export type UploadSourceKind = 'pdf' | 'docx' | 'text';

export interface UploadParseOutcome {
  sourceKind: UploadSourceKind;
  fileName: string;
  rawText: string;
  pageCount: number;
  usedOcr: boolean;
  warnings: string[];
  detectedSections: ResumeSectionType[];
  document: ResumeDocument;
  atsReport: AtsReadinessReport;
}

function getFileExtension(fileName: string): string {
  const parts = fileName.toLowerCase().split('.');
  return parts.length > 1 ? (parts[parts.length - 1] ?? '') : '';
}

/**
 * Validates and parses an uploaded PDF or DOCX File completely inside browser memory.
 */
export async function parseUploadedResumeFile(
  file: File,
  options?: {
    enableOcrFallback?: boolean;
    onProgress?: (stage: string) => void;
  }
): Promise<UploadParseOutcome> {
  if (file.size === 0) {
    throw new Error('The selected file is empty.');
  }
  if (file.size > MAX_RESUME_UPLOAD_BYTES) {
    throw new Error('File size exceeds the 10 MB safety limit.');
  }

  const ext = getFileExtension(file.name);
  const isPdf = ext === 'pdf' || file.type === 'application/pdf';
  const isDocx =
    ext === 'docx' ||
    file.type ===
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

  if (!isPdf && !isDocx) {
    throw new Error('Please choose a PDF (.pdf) or Word (.docx) file.');
  }

  const arrayBuffer = await file.arrayBuffer();
  let rawText = '';
  let pageCount = 1;
  let usedOcr = false;
  let warnings: string[] = [];
  const sourceKind: UploadSourceKind = isPdf ? 'pdf' : 'docx';

  if (isPdf) {
    const pdfRes = await extractTextFromPdfBuffer(arrayBuffer, {
      enableOcrFallback: options?.enableOcrFallback ?? true,
      onProgress: options?.onProgress,
    });
    rawText = pdfRes.text;
    pageCount = pdfRes.pageCount;
    usedOcr = pdfRes.usedOcr;
    warnings = pdfRes.warnings;
  } else {
    options?.onProgress?.('Extracting text from Word document...');
    const docxRes = await extractTextFromDocxBuffer(arrayBuffer);
    rawText = docxRes.text;
    warnings = docxRes.warnings;
  }

  options?.onProgress?.('Structuring sections & running ATS health checks...');
  const baseName = file.name.replace(/\.[^.]+$/, '');
  const parsed = parseResumeTextToDocument(rawText, {
    title: `${baseName} (Imported)`,
    sourceName: file.name,
  });

  const atsReport = evaluateAtsReadiness(parsed.document);
  parsed.document.lastAtsScore = atsReport.overallScore;
  parsed.document.lastHealthScore = atsReport.health.healthScore;

  return {
    sourceKind,
    fileName: file.name,
    rawText,
    pageCount,
    usedOcr,
    warnings,
    detectedSections: parsed.detectedSections,
    document: parsed.document,
    atsReport,
  };
}

/**
 * Parses pasted plain resume text and produces the same review outcome.
 */
export function parsePastedResumeText(rawText: string): UploadParseOutcome {
  const trimmed = rawText.trim();
  if (!trimmed) {
    throw new Error('Please paste some resume text before parsing.');
  }

  const parsed = parseResumeTextToDocument(trimmed, {
    title: 'Pasted Resume (Imported)',
  });
  const atsReport = evaluateAtsReadiness(parsed.document);
  parsed.document.lastAtsScore = atsReport.overallScore;
  parsed.document.lastHealthScore = atsReport.health.healthScore;

  return {
    sourceKind: 'text',
    fileName: 'pasted-resume.txt',
    rawText: trimmed,
    pageCount: 1,
    usedOcr: false,
    warnings: [],
    detectedSections: parsed.detectedSections,
    document: parsed.document,
    atsReport,
  };
}
