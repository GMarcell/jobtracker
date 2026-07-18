"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RefreshCw, Briefcase } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Global error:", error);
  }, [error]);

  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: "system-ui, -apple-system, sans-serif",
          background: "oklch(0.975 0.008 160)",
          color: "oklch(0.2 0.015 160)",
        }}
      >
        <div style={{ width: "100%", maxWidth: "28rem", textAlign: "center", padding: "1rem" }}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              width: "4rem",
              height: "4rem",
              borderRadius: "1rem",
              background: "oklch(0.55 0.14 25 / 0.1)",
              color: "oklch(0.55 0.14 25)",
              marginBottom: "0.5rem",
            }}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="32"
              height="32"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
              <line x1="12" y1="9" x2="12" y2="13" />
              <line x1="12" y1="17" x2="12.01" y2="17" />
            </svg>
          </div>

          <h1 style={{ fontSize: "1.5rem", fontWeight: 600, margin: "0.5rem 0" }}>
            Critical error
          </h1>
          <p
            style={{
              fontSize: "0.875rem",
              color: "oklch(0.55 0.02 160)",
              maxWidth: "20rem",
              margin: "0 auto",
            }}
          >
            A critical error occurred. Please try again or reload the page.
          </p>
          {error.digest && (
            <p style={{ fontSize: "0.625rem", fontFamily: "monospace", color: "oklch(0.55 0.02 160 / 0.6)", marginTop: "0.5rem" }}>
              Error ID: {error.digest}
            </p>
          )}

          <div
            style={{
              display: "flex",
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              gap: "0.75rem",
              marginTop: "1.5rem",
            }}
          >
            <button
              onClick={reset}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "0.5rem",
                padding: "0.5rem 1rem",
                borderRadius: "0.5rem",
                border: "none",
                background: "oklch(0.42 0.1 160)",
                color: "oklch(0.98 0 0)",
                fontSize: "0.875rem",
                fontWeight: 500,
                cursor: "pointer",
              }}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M21 2v6h-6" />
                <path d="M3 12a9 9 0 0 1 15-6.7L21 8" />
                <path d="M3 12a9 9 0 0 0 15 6.7L21 16" />
              </svg>
              Try Again
            </button>
            <a
              href="/"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "0.5rem",
                padding: "0.5rem 1rem",
                borderRadius: "0.5rem",
                background: "oklch(0.945 0.004 160)",
                color: "oklch(0.55 0.02 160)",
                fontSize: "0.875rem",
                fontWeight: 500,
                textDecoration: "none",
              }}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect width="18" height="14" x="3" y="5" rx="2" />
                <path d="M3 10h18" />
                <path d="M8 2v4" />
                <path d="M16 2v4" />
              </svg>
              Go to Dashboard
            </a>
          </div>

          <div
            style={{
              position: "relative",
              marginTop: "1.5rem",
              paddingTop: "1.5rem",
            }}
          >
            <hr
              style={{
                position: "absolute",
                inset: "0.75rem 0 0",
                border: "none",
                height: "1px",
                background: "oklch(0.88 0.006 160)",
              }}
            />
            <span
              style={{
                position: "relative",
                display: "inline-block",
                padding: "0 0.75rem",
                fontSize: "0.625rem",
                color: "oklch(0.55 0.02 160)",
                background: "oklch(0.975 0.008 160)",
              }}
            >
              JobTracker
            </span>
          </div>
        </div>
      </body>
    </html>
  );
}
