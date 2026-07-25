"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RefreshCw, Briefcase, ArrowLeft } from "lucide-react";

interface ErrorFallbackProps {
  error: Error & { digest?: string };
  reset: () => void;
  /** Optional context to show in the heading e.g. "Loading applications" */
  context?: string;
  /** Where the "Go back" link points. Defaults to "/" */
  returnHref?: string;
  /** Label for the return link. Defaults to "Dashboard" */
  returnLabel?: string;
}

/**
 * Shared error fallback for route-level error.tsx boundaries.
 * Shows a user-friendly message with retry and navigation options.
 */
export function ErrorFallback({
  error,
  reset,
  context,
  returnHref = "/",
  returnLabel = "Dashboard",
}: ErrorFallbackProps) {
  useEffect(() => {
    console.error(`Route error (${context || "unknown"}):`, error);
  }, [error, context]);

  return (
    <div className="min-h-[60vh] flex items-center justify-center p-4">
      <div className="w-full max-w-md text-center space-y-6">
        {/* Icon */}
        <div className="inline-flex items-center justify-center size-16 rounded-2xl bg-destructive/10 text-destructive mb-2">
          <AlertTriangle className="size-8" />
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl font-semibold text-foreground">
            {context ? `Failed to load ${context.toLowerCase()}` : "Something went wrong"}
          </h1>
          <p className="text-sm text-muted-foreground max-w-sm mx-auto">
            An unexpected error occurred. It&apos;s been logged and you can try again.
          </p>
          {error.digest && (
            <p className="text-[10px] font-mono text-muted-foreground/60">
              Error ID: {error.digest}
            </p>
          )}
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            onClick={reset}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors cursor-pointer"
          >
            <RefreshCw className="size-4" />
            Try Again
          </button>
          <Link
            href={returnHref}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-muted text-muted-foreground text-sm font-medium hover:text-foreground hover:bg-muted/80 transition-colors"
          >
            <ArrowLeft className="size-4" />
            Back to {returnLabel}
          </Link>
        </div>

        {/* Decorative element */}
        <div className="relative pt-6">
          <div className="absolute inset-x-0 top-3 h-px bg-border" />
          <span className="relative inline-block px-3 text-[10px] text-muted-foreground bg-background">
            JobTracker
          </span>
        </div>
      </div>
    </div>
  );
}
