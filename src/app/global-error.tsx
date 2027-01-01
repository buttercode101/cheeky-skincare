"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          padding: "24px",
          background: "#0b0b0d",
          color: "#f4f2ed",
          fontFamily: "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif",
        }}
      >
        <main style={{ maxWidth: 480, textAlign: "center" }}>
          <p style={{ letterSpacing: "0.14em", textTransform: "uppercase", fontSize: 12, fontWeight: 700, color: "#d9a2ab", margin: 0 }}>
            Cheeky
          </p>
          <h1 style={{ fontSize: 30, lineHeight: 1.15, margin: "10px 0 8px", fontWeight: 700 }}>
            A wobble we didn&apos;t plan for.
          </h1>
          <p style={{ color: "#b9b3aa", lineHeight: 1.6, margin: "0 0 20px", fontSize: 15 }}>
            Something went sideways while loading the app. Your saved data is still on this device. Reload to try again.
          </p>
          <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
            <button
              type="button"
              onClick={reset}
              style={{
                minHeight: 46,
                padding: "0 20px",
                borderRadius: 999,
                border: "none",
                background: "#f4f2ed",
                color: "#0b0b0d",
                fontWeight: 650,
                fontSize: 15,
                cursor: "pointer",
              }}
            >
              Try again
            </button>
            {/* Full reload is intentional here: global-error replaces the root layout. */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a
              href="/"
              style={{
                minHeight: 46,
                display: "inline-flex",
                alignItems: "center",
                padding: "0 20px",
                borderRadius: 999,
                border: "1px solid rgba(255,255,255,0.18)",
                color: "#f4f2ed",
                textDecoration: "none",
                fontWeight: 600,
                fontSize: 15,
              }}
            >
              Go to Today
            </a>
          </div>
          {error.digest && (
            <p style={{ color: "#8b8780", fontSize: 12, marginTop: 18 }}>Reference: {error.digest}</p>
          )}
        </main>
      </body>
    </html>
  );
}
