"use client";

import { ErrorFallback } from "@/components/error-fallback";

export default function ApplicationsError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <ErrorFallback
      error={error}
      reset={reset}
      context="Applications"
      returnHref="/"
      returnLabel="Dashboard"
    />
  );
}
