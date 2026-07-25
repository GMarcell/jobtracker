"use client";

import { ErrorFallback } from "@/components/error-fallback";

export default function TailorError({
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
      context="AI CV Tailor"
      returnHref="/"
      returnLabel="Dashboard"
    />
  );
}
