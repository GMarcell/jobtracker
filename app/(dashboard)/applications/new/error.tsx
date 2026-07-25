"use client";

import { ErrorFallback } from "@/components/error-fallback";

export default function NewApplicationError({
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
      context="New application form"
      returnHref="/applications"
      returnLabel="Applications"
    />
  );
}
