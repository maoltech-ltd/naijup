"use client";

import { useEffect } from "react";
import { reloadOnceForChunkError } from "@/src/utils/chunkErrorRecovery";

// Last-resort boundary for errors in the root layout (header, footer, providers).
// It replaces the root layout, so it renders its own <html>/<body> and can't
// rely on globals.css — styles are inline.
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
    reloadOnceForChunkError(error);
  }, [error]);

  return (
    <html lang="en">
      <head>
        <title>NaijUp</title>
      </head>
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, sans-serif",
          background: "#fff",
          color: "#1b1b1b",
          padding: "0 16px",
          textAlign: "center",
        }}
      >
        <div style={{ maxWidth: 480 }}>
          <h1 style={{ fontSize: 28, margin: 0 }}>Something went wrong</h1>
          <p style={{ marginTop: 16, opacity: 0.7 }}>
            Please try again. If it keeps happening, refresh the page.
          </p>
          <div style={{ marginTop: 24, display: "flex", gap: 12, justifyContent: "center" }}>
            <button
              type="button"
              onClick={() => reset()}
              style={{
                border: 0,
                borderRadius: 999,
                padding: "10px 24px",
                background: "#1b1b1b",
                color: "#fff",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Try again
            </button>
            <a
              href="/"
              style={{
                borderRadius: 999,
                padding: "10px 24px",
                border: "1px solid rgba(0,0,0,0.2)",
                color: "inherit",
                fontWeight: 600,
                textDecoration: "none",
              }}
            >
              Go to home
            </a>
          </div>
        </div>
      </body>
    </html>
  );
}
