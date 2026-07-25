"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { statusColor, statusLabel, formatDate } from "@/lib/utils";
import {
  Search,
  CalendarCheck,
  MessageSquare,
  Building2,
  MapPin,
} from "lucide-react";
import type { ApplicationStatus } from "@prisma/client";

interface ApplicationItem {
  id: string;
  company: string;
  role: string;
  location: string | null;
  status: ApplicationStatus;
  appliedDate: Date | null;
  url: string | null;
  createdAt: Date;
  updatedAt: Date;
  _count: {
    interviews: number;
    followUps: number;
  };
  interviews: { scheduledDate: Date; completed: boolean }[];
}

const STATUS_FILTERS = [
  "ALL",
  "SAVED",
  "APPLIED",
  "PHONE_SCREEN",
  "TECHNICAL",
  "ONSITE_INTERVIEW",
  "BEHAVIORAL",
  "OFFER_RECEIVED",
  "OFFER_NEGOTIATION",
  "ACCEPTED",
  "REJECTED",
  "WITHDRAWN",
  "GHOSTED",
];

function SkeletonCards({ count }: { count: number }) {
  return (
    <div className="space-y-2">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="rounded-xl border border-border bg-card p-3">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <Skeleton className="size-9 rounded-lg shrink-0" />
              <div className="space-y-1.5 min-w-0 flex-1">
                <Skeleton className="h-4 w-48" />
                <Skeleton className="h-3.5 w-36 bg-muted-foreground/5" />
              </div>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <div className="hidden sm:flex items-center gap-2">
                <Skeleton className="h-5 w-8" />
                <Skeleton className="h-5 w-8" />
              </div>
              <Skeleton className="h-5 w-24 rounded-full" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function ApplicationsList({
  applications,
  currentStatus,
}: {
  applications: ApplicationItem[];
  currentStatus: string;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [searching, setSearching] = useState(false);
  const searchTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  function setFilter(status: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (status === "ALL") {
      params.delete("status");
    } else {
      params.set("status", status);
    }
    router.push(`/applications?${params.toString()}`);
  }

  useEffect(() => {
    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, []);

  // Reset searching state when new data arrives from server navigation
  useEffect(() => {
    setSearching(false);
  }, [applications]);

  function handleSearch(value: string) {
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }
    setSearching(true);
    searchTimeoutRef.current = setTimeout(() => {
      const params = new URLSearchParams(searchParams.toString());
      if (value) {
        params.set("search", value);
      } else {
        params.delete("search");
      }
      router.push(`/applications?${params.toString()}`);
    }, 300);
  }

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
          <Input
            placeholder="Search companies, roles..."
            className="pl-8"
            defaultValue={searchParams.get("search") || ""}
            onChange={(e) => handleSearch(e.target.value)}
          />
        </div>
        <div className="relative">
          <div
            className="flex gap-1 overflow-x-auto pb-1 -mx-1 px-1 scrollbar-thin"
            role="radiogroup"
            aria-label="Filter by application status"
          >
            {STATUS_FILTERS.map((status) => (
              <button
                key={status}
                role="radio"
                aria-checked={currentStatus === status}
                aria-label={status === "ALL" ? "Show all statuses" : `Filter: ${statusLabel(status)}`}
                onClick={() => setFilter(status)}
                onKeyDown={(e) => {
                  // Arrow key navigation within the radiogroup
                  const buttons = e.currentTarget
                    .closest('[role="radiogroup"]')
                    ?.querySelectorAll('[role="radio"]');
                  if (!buttons) return;
                  const currentIndex = Array.from(buttons).indexOf(e.currentTarget);
                  let nextIndex: number | null = null;
                  if (e.key === "ArrowRight" || e.key === "ArrowDown") {
                    e.preventDefault();
                    nextIndex = (currentIndex + 1) % buttons.length;
                  } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
                    e.preventDefault();
                    nextIndex = (currentIndex - 1 + buttons.length) % buttons.length;
                  }
                  if (nextIndex !== null) {
                    (buttons[nextIndex] as HTMLElement).click();
                    (buttons[nextIndex] as HTMLElement).focus();
                  }
                }}
                className={`shrink-0 text-xs px-2.5 py-1.5 rounded-lg transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${
                  currentStatus === status
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground hover:text-foreground"
                }`}
              >
                {status === "ALL" ? "All" : statusLabel(status)}
              </button>
            ))}
          </div>
          <div className="absolute right-0 top-0 bottom-1 w-8 bg-gradient-to-l from-background to-transparent pointer-events-none sm:hidden" />
        </div>
      </div>

      {/* Skeleton shown during search debounce */}
      {searching && (
        <p className="text-[10px] text-muted-foreground text-right -mt-2 animate-pulse">
          Searching...
        </p>
      )}

      {/* List */}
      {searching ? (
        <SkeletonCards count={5} />
      ) : applications.length === 0 ? (
        <Card>
          <CardContent className="py-12">
            <div className="text-center">
              <Building2 className="size-10 text-muted-foreground/50 mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">
                No applications found. Start tracking your job hunt!
              </p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {applications.map((app) => {
            const nextInterview = app.interviews[0];
            const needsFollowup =
              app._count.interviews > 0 &&
              (!nextInterview || nextInterview.completed);

            return (
              <Link key={app.id} href={`/applications/${app.id}`}>
                <Card className="hover:bg-muted/50 transition-colors cursor-pointer">
                  <CardContent className="py-3">
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <div className="size-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                          <span className="text-sm font-semibold text-primary">
                            {app.company.charAt(0)}
                          </span>
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-medium truncate">{app.role}</p>
                          <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                            <Building2 className="size-3" />
                            {app.company}
                            {app.location && (
                              <>
                                <span>·</span>
                                <MapPin className="size-3" />
                                {app.location}
                              </>
                            )}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <div className="hidden sm:flex items-center gap-2">
                          {app._count.interviews > 0 && (
                            <span className="text-xs text-muted-foreground flex items-center gap-1">
                              <CalendarCheck className="size-3" />
                              {app._count.interviews}
                            </span>
                          )}
                          {app._count.followUps > 0 && (
                            <span className="text-xs text-muted-foreground flex items-center gap-1">
                              <MessageSquare className="size-3" />
                              {app._count.followUps}
                            </span>
                          )}
                        </div>
                        <Badge variant="outline" className={statusColor(app.status)}>
                          {statusLabel(app.status)}
                        </Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
