"use client";

import { ErrorFallback } from "@/components/error-fallback";

export default function ApplicationDetailError({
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
      context="Application detail"
      returnHref="/applications"
      returnLabel="Applications"
    />
  );
}
