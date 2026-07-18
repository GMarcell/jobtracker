import { Skeleton } from "@/components/ui/skeleton";

export default function ResumeLoading() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-1">
        <Skeleton className="h-7 w-40" />
        <Skeleton className="h-4 w-72 bg-muted-foreground/5" />
      </div>

      {/* Action button */}
      <div className="flex justify-end">
        <Skeleton className="h-9 w-32 rounded-lg" />
      </div>

      {/* Cards */}
      <div className="space-y-4">
        {Array.from({ length: 2 }).map((_, i) => (
          <div key={i} className="rounded-xl border border-border bg-card p-4 space-y-3">
            {/* Header */}
            <div className="flex items-start justify-between">
              <div className="space-y-2 flex-1 min-w-0">
                <Skeleton className="h-4 w-36" />
                <Skeleton className="h-3.5 w-48 bg-muted-foreground/5" />
              </div>
              <div className="flex gap-1">
                <Skeleton className="size-7 rounded" />
                <Skeleton className="size-7 rounded" />
                <Skeleton className="size-7 rounded" />
              </div>
            </div>

            {/* Skills */}
            <div className="flex flex-wrap gap-1">
              {Array.from({ length: 4 }).map((_, j) => (
                <Skeleton key={j} className="h-5 w-16 rounded-full" />
              ))}
            </div>

            {/* Content preview */}
            <div className="space-y-1">
              <Skeleton className="h-3 w-full bg-muted-foreground/5" />
              <Skeleton className="h-3 w-3/4 bg-muted-foreground/5" />
              <Skeleton className="h-3 w-1/2 bg-muted-foreground/5" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
