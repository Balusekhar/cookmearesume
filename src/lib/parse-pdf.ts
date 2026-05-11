export type ParsedPdf = {
  text: string;
  pageCount: number;
  metadata: { title?: string; author?: string } | null;
};

let workerConfigured = false;

export async function parsePdf(file: File): Promise<ParsedPdf> {
  const pdfjs = await import("pdfjs-dist");

  if (!workerConfigured) {
    pdfjs.GlobalWorkerOptions.workerSrc = new URL(
      "pdfjs-dist/build/pdf.worker.min.mjs",
      import.meta.url,
    ).toString();
    workerConfigured = true;
  }

  const data = await file.arrayBuffer();
  const doc = await pdfjs.getDocument({ data }).promise;

  try {
    const pages: string[] = [];
    for (let i = 1; i <= doc.numPages; i++) {
      const page = await doc.getPage(i);
      const content = await page.getTextContent();
      const pageText = content.items
        .map((item) => ("str" in item ? item.str : ""))
        .join(" ");
      pages.push(pageText);
      page.cleanup();
    }

    let metadata: ParsedPdf["metadata"] = null;
    try {
      const meta = await doc.getMetadata();
      const info = meta.info as { Title?: string; Author?: string } | undefined;
      if (info?.Title || info?.Author) {
        metadata = { title: info.Title, author: info.Author };
      }
    } catch {
      // metadata is optional — ignore failures here
    }

    return {
      text: pages.join("\n\n").trim(),
      pageCount: doc.numPages,
      metadata,
    };
  } finally {
    await doc.destroy();
  }
}
