import { PDFParse } from "pdf-parse";

/**
 * Extract plain text from a PDF buffer using pdf-parse v2.
 * Replaces the old CommonJS `pdf(buffer)` (v1) call.
 */
export async function extractPdfText(buffer: Buffer): Promise<string> {
  const parser = new PDFParse({ data: buffer });
  try {
    const result = await parser.getText();
    return result.text;
  } finally {
    await parser.destroy();
  }
}
