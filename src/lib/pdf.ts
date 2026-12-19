import { PDFDocument, degrees } from "pdf-lib";

export type PdfOperation = "merge" | "split" | "rotate";

export async function mergePdfs(files: File[]): Promise<Uint8Array> {
  if (files.length < 2) throw new Error("Choose at least two PDF files to merge.");
  const output = await PDFDocument.create();
  for (const file of files) {
    const source = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: false });
    const pages = await output.copyPages(source, source.getPageIndices());
    pages.forEach(page => output.addPage(page));
  }
  return output.save();
}

export async function splitPdf(file: File, pageInput: string): Promise<Uint8Array> {
  const source = await PDFDocument.load(await file.arrayBuffer());
  const selected = parsePageRanges(pageInput, source.getPageCount());
  if (!selected.length) throw new Error("Enter at least one valid page number.");
  const output = await PDFDocument.create();
  const pages = await output.copyPages(source, selected.map(n => n - 1));
  pages.forEach(page => output.addPage(page));
  return output.save();
}

export async function rotatePdf(file: File, angle: number): Promise<Uint8Array> {
  const document = await PDFDocument.load(await file.arrayBuffer());
  document.getPages().forEach(page => {
    const current = page.getRotation().angle;
    page.setRotation(degrees((current + angle) % 360));
  });
  return document.save();
}

export function parsePageRanges(input: string, pageCount: number): number[] {
  const pages = new Set<number>();
  for (const part of input.split(",")) {
    const token = part.trim();
    if (!token) continue;
    const match = token.match(/^(\\d+)(?:\\s*-\\s*(\\d+))?$/);
    if (!match) throw new Error(`Invalid page range: "${token}". Use formats like 1, 3-5.`);
    const start = Number(match[1]);
    const end = Number(match[2] ?? match[1]);
    if (start < 1 || end > pageCount || start > end) {
      throw new Error(`Page range "${token}" is outside this PDF (1-${pageCount}).`);
    }
    for (let page = start; page <= end; page++) pages.add(page);
  }
  return [...pages].sort((a,b) => a-b);
}

export function downloadPdf(bytes: Uint8Array, filename: string) {
  const blob = new Blob([bytes as BlobPart], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}
