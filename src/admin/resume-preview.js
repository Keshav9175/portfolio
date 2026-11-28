/**
 * Draws the first page of a resume PDF as a WebP picture, in the browser, from
 * the file the admin picked. The Connect page shows this picture on its resume
 * card, so visitors never load a PDF reader. pdf.js only loads when a resume
 * is uploaded.
 */
export async function renderFirstPage(file, width = 1200) {
  const [pdfjs, worker] = await Promise.all([
    import("pdfjs-dist"),
    import("pdfjs-dist/build/pdf.worker.min.mjs?url"),
  ]);
  pdfjs.GlobalWorkerOptions.workerSrc = worker.default;

  const loading = pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) });
  const pdf = await loading.promise;
  try {
    const page = await pdf.getPage(1);
    const viewport = page.getViewport({ scale: width / page.getViewport({ scale: 1 }).width });
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(viewport.width);
    canvas.height = Math.round(viewport.height);
    await page.render({ canvas, viewport, background: "#ffffff" }).promise;
    return await new Promise((resolve, reject) => {
      canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Couldn't draw the resume preview."))), "image/webp", 0.9);
    });
  } finally {
    // Frees the PDF and stops its worker.
    loading.destroy();
  }
}
