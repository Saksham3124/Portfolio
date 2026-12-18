"use client";

export async function renderPdfFirstPageWebp(source) {
  const modPath = "/pdf.min.mjs";
  const pdfjsLib = await import(/* webpackIgnore: true */ modPath);
  pdfjsLib.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";

  let data;
  if (typeof source === "string") {
    const res = await fetch(source);
    if (!res.ok) throw new Error("Could not load PDF for thumbnail generation.");
    data = new Uint8Array(await res.arrayBuffer());
  } else {
    data = new Uint8Array(await source.arrayBuffer());
  }

  const pdf = await pdfjsLib.getDocument({ data }).promise;
  const page = await pdf.getPage(1);
  const baseViewport = page.getViewport({ scale: 1 });
  const scale = Math.min(2.4, Math.max(1.2, 1200 / baseViewport.width));
  const viewport = page.getViewport({ scale });

  const canvas = document.createElement("canvas");
  canvas.width = Math.round(viewport.width);
  canvas.height = Math.round(viewport.height);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas context unavailable.");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  await page.render({ canvasContext: ctx, viewport }).promise;
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/webp", 0.9));
  if (!blob) throw new Error("Could not encode WebP thumbnail.");

  const baseName = (typeof source === "string" ? source.split("/").pop()?.split("?")[0] : source.name) || "certificate";
  const webpName = baseName.replace(/\.pdf$/i, "") + "-preview.webp";
  return new File([blob], webpName, { type: "image/webp" });
}
