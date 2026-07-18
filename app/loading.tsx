import { Skeleton } from "@/components/ui/skeleton";

export default function RootLoading() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-sm space-y-6">
        {/* Logo + heading */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center justify-center mb-2">
            <Skeleton className="size-12 rounded-full" />
          </div>
          <Skeleton className="h-8 w-44 mx-auto" />
          <Skeleton className="h-4 w-60 mx-auto bg-muted-foreground/5" />
        </div>

        {/* Card */}
        <div className="rounded-xl border border-border bg-card p-6 space-y-5">
          {/* Title + description */}
          <div className="space-y-1.5">
            <Skeleton className="h-5 w-16" />
            <Skeleton className="h-3.5 w-52 bg-muted-foreground/5" />
          </div>

          {/* Email field */}
          <div className="space-y-2">
            <Skeleton className="h-3.5 w-10" />
            <Skeleton className="h-10 w-full rounded-lg" />
          </div>

          {/* Password field */}
          <div className="space-y-2">
            <Skeleton className="h-3.5 w-16" />
            <Skeleton className="h-10 w-full rounded-lg" />
          </div>

          {/* Submit button */}
          <Skeleton className="h-10 w-full rounded-lg" />
        </div>

        {/* Footer link */}
        <div className="flex justify-center">
          <Skeleton className="h-4 w-44 bg-muted-foreground/5" />
        </div>
      </div>
    </div>
  );
}
