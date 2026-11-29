// Must load BEFORE "pdf-parse": it installs the DOMMatrix / ImageData / Path2D
// globals pdf.js needs on a server (via @napi-rs/canvas) and provides the
// worker as a self-contained data URL — the documented setup for Next.js on
// Vercel. Without it, production crashed with "DOMMatrix is not defined".
import { CanvasFactory, getData } from "pdf-parse/worker";
import { PDFParse } from "pdf-parse";
import mammoth from "mammoth";

PDFParse.setWorker(getData());

const PDF = "application/pdf";
const DOCX = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
const TXT = "text/plain";

/**
 * Browsers don't reliably report `file.type` for every OS/file-association
 * combination (it can come back empty or generic, especially for .docx on
 * some Windows setups) — fall back to the file extension when that happens.
 */
export function resolveCvMimeType(reportedType: string, fileName: string): string | null {
  if (reportedType === PDF || reportedType === DOCX || reportedType === TXT) return reportedType;

  const ext = fileName.toLowerCase().split(".").pop();
  if (ext === "pdf") return PDF;
  if (ext === "docx") return DOCX;
  if (ext === "txt") return TXT;
  return null;
}

export async function extractCvText(buffer: Buffer, mimeType: string): Promise<string> {
  if (mimeType === PDF) {
    const parser = new PDFParse({ data: buffer, CanvasFactory });
    try {
      const result = await parser.getText();
      return result.text;
    } finally {
      await parser.destroy();
    }
  }

  if (mimeType === DOCX) {
    const result = await mammoth.extractRawText({ buffer });
    return result.value;
  }

  if (mimeType === TXT) {
    return buffer.toString("utf-8");
  }

  throw new Error(`Unsupported file type: ${mimeType}`);
}
