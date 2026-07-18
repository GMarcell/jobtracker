import { Skeleton } from "@/components/ui/skeleton";

export default function DashboardLoading() {
  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar skeleton */}
      <aside className="hidden sm:flex flex-col w-56 border-r border-border bg-card/50">
        <div className="p-4 border-b border-border">
          <div className="flex items-center gap-2">
            <Skeleton className="size-8 rounded-lg bg-primary/20" />
            <Skeleton className="h-3.5 w-24" />
          </div>
        </div>
        <div className="flex-1 p-3 space-y-1">
          {["Dashboard", "Applications", "My Resume", "AI Tailor"].map((item) => (
            <div key={item} className="flex items-center gap-2 px-3 py-2">
              <Skeleton className="size-4 rounded" />
              <Skeleton className="h-3.5 w-24" />
            </div>
          ))}
        </div>
        <div className="p-3 border-t border-border">
          <div className="flex items-center gap-2 px-3 py-1.5">
            <Skeleton className="h-3 w-20" />
            <div className="flex gap-1 ml-auto">
              <Skeleton className="size-6 rounded" />
              <Skeleton className="size-6 rounded" />
            </div>
          </div>
        </div>
      </aside>

      {/* Main content skeleton */}
      <div className="flex-1 flex flex-col min-h-screen">
        {/* Mobile top bar */}
        <nav className="sm:hidden border-b border-border bg-card/80 px-3 py-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Skeleton className="size-7 rounded-md bg-primary/20" />
              <Skeleton className="h-3.5 w-20" />
            </div>
            <div className="flex items-center gap-1">
              <Skeleton className="size-7 rounded" />
              <Skeleton className="size-7 rounded" />
            </div>
          </div>
        </nav>

        {/* Content area */}
        <main className="flex-1 mx-auto w-full max-w-5xl p-4 pb-20 sm:pb-6">
          <div className="space-y-4">
            {/* Page title */}
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-4 w-64 bg-muted-foreground/5" />

            {/* Stat cards */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 sm:gap-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="rounded-xl border border-border bg-card p-3 space-y-2">
                  <Skeleton className="h-3 w-12" />
                  <Skeleton className="h-7 w-10" />
                </div>
              ))}
            </div>

            {/* Charts area */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
              <div className="rounded-xl border border-border bg-card p-4 space-y-3">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-48 bg-muted-foreground/5" />
              </div>
              <div className="rounded-xl border border-border bg-card p-4 space-y-3">
                <Skeleton className="h-4 w-36" />
                <div className="space-y-2">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <Skeleton key={i} className="h-14 bg-muted-foreground/5" />
                  ))}
                </div>
              </div>
            </div>

            {/* Recent apps */}
            <div className="rounded-xl border border-border bg-card p-4 space-y-3">
              <Skeleton className="h-4 w-36" />
              <div className="space-y-1">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-14 bg-muted-foreground/5" />
                ))}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
