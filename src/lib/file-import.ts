import { marked } from "marked";

export const MAX_UPLOAD_BYTES = 1 * 1024 * 1024;
export const ALLOWED_EXTENSIONS = [".txt", ".md"] as const;

export interface ParsedUpload {
  title: string;
  htmlContent: string;
}

function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function parseUploadedTextFile(
  fileName: string,
  rawText: string,
  byteSize: number
): { ok: true; data: ParsedUpload } | { ok: false; error: string } {
  const lower = fileName.toLowerCase();
  const ext = ALLOWED_EXTENSIONS.find((item) => lower.endsWith(item));

  if (!ext) {
    return {
      ok: false,
      error: "Only .txt and .md files are supported.",
    };
  }

  if (byteSize > MAX_UPLOAD_BYTES) {
    return {
      ok: false,
      error: "File is too large. Max size is 1 MB.",
    };
  }

  const title =
    fileName.slice(0, fileName.length - ext.length).trim() ||
    "Imported Document";

  if (ext === ".md") {
    const html = marked.parse(rawText, { async: false }) as string;
    return {
      ok: true,
      data: { title, htmlContent: html.trim() || "<p></p>" },
    };
  }

  const paragraphs = rawText
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((line) => `<p>${escapeHtml(line)}</p>`)
    .join("");

  return {
    ok: true,
    data: { title, htmlContent: paragraphs || "<p></p>" },
  };
}
