import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Kumar Saksham · Résumé",
  description: "Résumé of Kumar Saksham (Product, Growth, Strategy & Analytics).",
};

export default function ResumePage() {
  return (
    <main
      style={{
        position: "fixed",
        inset: 0,
        width: "100%",
        height: "100dvh",
        background: "#1c1d20",
        color: "#fafafa",
        zIndex: 9999,
      }}
    >
      <object
        data="/api/resume"
        type="application/pdf"
        aria-label="Kumar Saksham Résumé"
        style={{ width: "100%", height: "100%", border: 0, display: "block" }}
      >
        <div
          style={{
            minHeight: "100dvh",
            display: "grid",
            placeItems: "center",
            padding: "24px",
            textAlign: "center",
            fontFamily: "var(--font-geist-sans), Arial, sans-serif",
          }}
        >
          <div style={{ maxWidth: 420, display: "grid", gap: 16 }}>
            <h1 style={{ margin: 0, fontSize: 24, fontWeight: 500 }}>
              Kumar Saksham · Résumé
            </h1>
            <p style={{ margin: 0, color: "#b4b7c0", fontSize: 15, lineHeight: 1.55 }}>
              Open or download the PDF directly below if your browser does not display embedded PDFs inline.
            </p>
            <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
              <a
                href="/api/resume"
                style={{
                  padding: "11px 20px",
                  borderRadius: 999,
                  background: "#455ce9",
                  color: "#fff",
                  textDecoration: "none",
                  fontSize: 14,
                  fontWeight: 500,
                }}
              >
                Open PDF ↗
              </a>
              <a
                href="/api/resume?download=1"
                download
                style={{
                  padding: "11px 20px",
                  borderRadius: 999,
                  border: "1px solid rgba(255,255,255,0.22)",
                  color: "#fff",
                  textDecoration: "none",
                  fontSize: 14,
                }}
              >
                Download ↓
              </a>
            </div>
          </div>
        </div>
      </object>
    </main>
  );
}
