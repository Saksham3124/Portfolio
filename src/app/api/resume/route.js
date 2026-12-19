import { NextResponse } from "next/server";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { sql, ensureSchema, published } from "@/server/store";

export const dynamic = "force-dynamic";

function safePdfName(raw) {
  const cleaned = String(raw || "Kumar_Saksham_Resume")
    .replace(/\.pdf$/i, "")
    .replace(/[^a-zA-Z0-9._-]+/g, "_")
    .replace(/^_+|_+$/g, "");
  return (cleaned || "Kumar_Saksham_Resume") + ".pdf";
}

export async function GET(req) {
  const url = new URL(req.url);
  const download = url.searchParams.get("download") === "1";

  let file = null;
  try {
    await ensureSchema();
    const { rows } = await sql(
      "select name, mime, bytes from folio.file where active = true and not archived and not deleted and mime = 'application/pdf' order by created desc limit 1"
    );
    if (rows[0]?.bytes) {
      file = {
        name: rows[0].name,
        mime: rows[0].mime || "application/pdf",
        bytes: rows[0].bytes,
      };
    }
  } catch {
    // Database offline or unseeded locally: fall back to bundled public résumé below.
  }

  if (!file) {
    try {
      const site = await published();
      const rel = site?.resume?.publicFallbackUrl || "/resume/kumar-saksham-resume.pdf";
      const fileName = path.basename(rel) || "kumar-saksham-resume.pdf";
      const diskPath = path.resolve(process.cwd(), "public", "resume", fileName);
      const bytes = await readFile(diskPath);
      file = {
        name: "Kumar_Saksham_Resume.pdf",
        mime: "application/pdf",
        bytes,
      };
    } catch {
      return new NextResponse(null, { status: 404 });
    }
  }

  const filename = safePdfName(file.name);
  return new NextResponse(file.bytes, {
    status: 200,
    headers: {
      "Content-Type": file.mime || "application/pdf",
      "Content-Disposition": `${download ? "attachment" : "inline"}; filename="${filename}"`,
      "Cache-Control": "no-store, max-age=0",
      "X-Content-Type-Options": "nosniff",
      "Cross-Origin-Resource-Policy": "same-origin",
      "Content-Security-Policy": "default-src 'none'; frame-ancestors 'self'",
      "Link": '</favicon.svg?ks=2>; rel="icon"; type="image/svg+xml", </favicon.ico?ks=2>; rel="shortcut icon"',
    },
  });
}
