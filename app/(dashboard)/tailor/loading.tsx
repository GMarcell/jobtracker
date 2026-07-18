import { Skeleton } from "@/components/ui/skeleton";

export default function TailorLoading() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-1">
        <Skeleton className="h-7 w-36" />
        <Skeleton className="h-4 w-80 bg-muted-foreground/5" />
      </div>

      {/* Two-column grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left column — input */}
        <div className="space-y-4">
          {/* Card */}
          <div className="rounded-xl border border-border bg-card p-4 space-y-4">
            {/* Header */}
            <div className="flex items-center gap-2">
              <Skeleton className="size-5 rounded" />
              <div className="space-y-1">
                <Skeleton className="h-4 w-44" />
                <Skeleton className="h-3 w-60 bg-muted-foreground/5" />
              </div>
            </div>

            {/* Badges */}
            <div className="flex flex-wrap gap-1.5">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-4 w-28 rounded-full" />
              ))}
            </div>

            {/* Select */}
            <div className="space-y-2">
              <Skeleton className="h-3.5 w-20" />
              <Skeleton className="h-10 w-full rounded-lg" />
            </div>

            {/* Another select */}
            <div className="space-y-2">
              <Skeleton className="h-3.5 w-32" />
              <Skeleton className="h-10 w-full rounded-lg" />
            </div>

            {/* Input fields */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <div className="space-y-2">
                <Skeleton className="h-3.5 w-16" />
                <Skeleton className="h-10 w-full rounded-lg" />
              </div>
              <div className="space-y-2">
                <Skeleton className="h-3.5 w-10" />
                <Skeleton className="h-10 w-full rounded-lg" />
              </div>
            </div>

            {/* Textarea */}
            <div className="space-y-2">
              <Skeleton className="h-3.5 w-24" />
              <Skeleton className="h-48 w-full rounded-lg" />
            </div>

            {/* Button */}
            <Skeleton className="h-10 w-full rounded-lg" />
          </div>

          {/* Preview */}
          <div className="rounded-xl border border-border bg-card p-4 space-y-2">
            <Skeleton className="h-3.5 w-36" />
            <div className="space-y-1">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-3 w-full bg-muted-foreground/5" />
              ))}
            </div>
          </div>
        </div>

        {/* Right column — output */}
        <div className="space-y-4">
          <div className="rounded-xl border border-border bg-card p-12">
            <div className="flex flex-col items-center text-center space-y-4">
              <Skeleton className="size-16 rounded-full" />
              <Skeleton className="h-5 w-48" />
              <Skeleton className="h-4 w-72 bg-muted-foreground/5" />
              <div className="flex flex-wrap justify-center gap-2 mt-4">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Skeleton key={i} className="h-5 w-28 rounded-full" />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
