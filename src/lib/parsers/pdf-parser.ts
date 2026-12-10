/**
 * Client-side PDF extractor using pdfjs-dist with X/Y coordinate line reconstruction
 * and lazy-loaded tesseract.js OCR fallback when extracted PDF text is empty/scanned.
 */

import {
  reconstructPageLines,
  type PositionedTextSpan,
} from '@/lib/parsers/pdf-line-reconstruction';

export interface PdfExtractionResult {
  text: string;
  pageCount: number;
  usedOcr: boolean;
  detectedMultiColumn: boolean;
  warnings: string[];
}

export interface PdfExtractOptions {
  enableOcrFallback?: boolean;
  onProgress?: (stage: string) => void;
}

const MAX_OCR_PAGES = 4;

/**
 * Extracts text from a PDF ArrayBuffer inside the browser.
 */
export async function extractTextFromPdfBuffer(
  buffer: ArrayBuffer,
  options: PdfExtractOptions = {}
): Promise<PdfExtractionResult> {
  if (typeof window === 'undefined') {
    throw new Error('PDF extraction can only run in the browser.');
  }

  options.onProgress?.('Loading local PDF reader...');
  const pdfjsLib = await import('pdfjs-dist');
  pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';

  const loadingTask = pdfjsLib.getDocument({
    data: new Uint8Array(buffer),
    useWorkerFetch: false,
  });

  const pdfDoc = await loadingTask.promise;
  const pageCount = pdfDoc.numPages;
  const warnings: string[] = [];
  const allPageLines: string[] = [];
  let detectedMultiColumn = false;

  for (let pageNum = 1; pageNum <= pageCount; pageNum++) {
    options.onProgress?.(`Reading PDF page ${pageNum} of ${pageCount}...`);
    const page = await pdfDoc.getPage(pageNum);
    const viewport = page.getViewport({ scale: 1 });
    const textContent = await page.getTextContent();

    const spans: PositionedTextSpan[] = [];
    for (const item of textContent.items) {
      if (!('str' in item) || !item.str) continue;
      const transform = Array.isArray(item.transform) ? item.transform : [1, 0, 0, 1, 0, 0];
      const x = typeof transform[4] === 'number' ? transform[4] : 0;
      const y = typeof transform[5] === 'number' ? transform[5] : 0;
      const height =
        typeof item.height === 'number' && item.height > 0
          ? item.height
          : Math.abs(typeof transform[3] === 'number' ? transform[3] : 10);
      const width = typeof item.width === 'number' ? item.width : 0;

      spans.push({
        str: item.str,
        x,
        y,
        width,
        height,
      });
    }

    const reconstructed = reconstructPageLines(spans, viewport.width);
    if (reconstructed.detectedMultiColumn) {
      detectedMultiColumn = true;
    }
    allPageLines.push(...reconstructed.lines);
  }

  if (detectedMultiColumn) {
    warnings.push(
      'Multi-column PDF layout detected. Column lines were separated automatically; ResumeForge recommends switching to a single-column template for reliable ATS parsing.'
    );
  }

  let extractedText = allPageLines.join('\n').trim();
  const nonWhitespaceChars = extractedText.replace(/\s+/g, '').length;
  let usedOcr = false;

  // Lazy-load tesseract.js OCR only if PDF text layer is empty / scanned image
  if (nonWhitespaceChars < 60 && (options.enableOcrFallback ?? true)) {
    options.onProgress?.('Scanned PDF detected — loading offline WASM OCR engine...');
    try {
      const { createWorker } = await import('tesseract.js');
      const worker = await createWorker('eng');
      const ocrPages = Math.min(pageCount, MAX_OCR_PAGES);
      const ocrTexts: string[] = [];

      try {
        for (let pageNum = 1; pageNum <= ocrPages; pageNum++) {
          options.onProgress?.(`Running OCR on page ${pageNum} of ${ocrPages}...`);
          const page = await pdfDoc.getPage(pageNum);
          const viewport = page.getViewport({ scale: 2.0 });
          const canvas = document.createElement('canvas');
          canvas.width = Math.floor(viewport.width);
          canvas.height = Math.floor(viewport.height);
          const ctx = canvas.getContext('2d');
          if (!ctx) continue;

          await page.render({ canvas, canvasContext: ctx, viewport }).promise;
          const result = await worker.recognize(canvas);
          if (result.data.text.trim()) {
            ocrTexts.push(result.data.text.trim());
          }
        }
      } finally {
        await worker.terminate();
      }

      if (ocrTexts.length > 0) {
        extractedText = ocrTexts.join('\n\n');
        usedOcr = true;
        warnings.push(
          `Text was recovered via browser OCR (${ocrPages} page${ocrPages > 1 ? 's' : ''}). Double-check names, emails, and numbers on the review screen.`
        );
      } else {
        warnings.push(
          'OCR completed but could not read clear text from this PDF. Try pasting your resume text directly.'
        );
      }
    } catch {
      warnings.push(
        'This PDF has no selectable text layer, and browser OCR could not initialize offline language data. Paste your text or upload a text-based PDF/DOCX.'
      );
    }
  } else if (nonWhitespaceChars < 60) {
    warnings.push(
      'Very little selectable text was found in this PDF. Enable OCR fallback or upload a DOCX/text-based PDF.'
    );
  }

  return {
    text: extractedText,
    pageCount,
    usedOcr,
    detectedMultiColumn,
    warnings,
  };
}
