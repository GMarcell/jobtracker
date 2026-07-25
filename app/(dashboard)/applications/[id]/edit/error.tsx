"use client";

import { ErrorFallback } from "@/components/error-fallback";

export default function EditApplicationError({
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
      context="Edit application form"
      returnHref="/applications"
      returnLabel="Applications"
    />
  );
}
