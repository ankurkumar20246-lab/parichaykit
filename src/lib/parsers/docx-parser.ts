/**
 * Client-side DOCX text extractor using mammoth (browser build).
 */

export interface DocxExtractionResult {
  text: string;
  hasTables: boolean;
  hasImages: boolean;
  warnings: string[];
}

/**
 * Extracts raw plain text and structural hazard hints from a DOCX ArrayBuffer.
 */
export async function extractTextFromDocxBuffer(
  buffer: ArrayBuffer
): Promise<DocxExtractionResult> {
  const mammoth = await import('mammoth');
  const rawResult = await mammoth.extractRawText({ arrayBuffer: buffer });

  let hasTables = false;
  let hasImages = false;
  try {
    const htmlResult = await mammoth.convertToHtml({ arrayBuffer: buffer });
    hasTables = /<table[\s>]/i.test(htmlResult.value);
    hasImages = /<img[\s>]/i.test(htmlResult.value);
  } catch {
    // Non-fatal: raw text extraction already succeeded
  }

  const warnings: string[] = [];
  if (hasTables) {
    warnings.push(
      'Your Word file uses layout tables. ResumeForge converts content into a clean single-column flow so ATS parsers do not scramble fields.'
    );
  }
  if (hasImages) {
    warnings.push(
      'Embedded graphics or icons in your DOCX were ignored because ATS parsers only index selectable text.'
    );
  }

  return {
    text: rawResult.value.replace(/\r\n?/g, '\n').trim(),
    hasTables,
    hasImages,
    warnings,
  };
}
