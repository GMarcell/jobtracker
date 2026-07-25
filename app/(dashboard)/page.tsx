import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import dynamic from "next/dynamic";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { statusColor, statusLabel, formatDate } from "@/lib/utils";
import {
  Send,
  CalendarCheck,
  Clock,
  CheckCircle2,
  XCircle,
  MessageSquare,
  TrendingUp,
  Building2,
  Plus,
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

// Lazy-load recharts (heavy dependency) to reduce initial bundle size
const DashboardCharts = dynamic(
  () => import("@/components/dashboard-charts").then((m) => m.DashboardCharts),
  {
    loading: () => (
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
        {Array.from({ length: 2 }).map((_, i) => (
          <Card key={i}>
            <CardHeader>
              <div className="h-4 w-28 bg-muted rounded animate-pulse" />
            </CardHeader>
            <CardContent>
              <div className="h-48 bg-muted rounded animate-pulse" />
            </CardContent>
          </Card>
        ))}
      </div>
    ),
  }
);

export default async function DashboardPage() {
  const user = await getCurrentUser();

  const applications = await prisma.jobApplication.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    include: {
      interviews: {
        orderBy: { scheduledDate: "desc" },
        take: 1,
      },
      followUps: {
        where: { completed: false },
        orderBy: { date: "asc" },
        take: 3,
      },
      _count: {
        select: { interviews: true, followUps: true },
      },
    },
  });

  // Compute all stats in a single pass to avoid multiple array iterations
  const now = new Date();
  let stats = {
    total: 0,
    applied: 0,
    interviewing: 0,
    offers: 0,
    rejected: 0,
    pendingFollowups: 0,
  };

  const upcomingInterviews: typeof applications = [];

  for (const app of applications) {
    stats.total++;

    if (app.status !== "SAVED") stats.applied++;

    if (
      app.status === "PHONE_SCREEN" ||
      app.status === "TECHNICAL" ||
      app.status === "ONSITE_INTERVIEW" ||
      app.status === "BEHAVIORAL"
    ) {
      stats.interviewing++;
    }

    if (
      app.status === "OFFER_RECEIVED" ||
      app.status === "OFFER_NEGOTIATION" ||
      app.status === "ACCEPTED"
    ) {
      stats.offers++;
    }

    if (app.status === "REJECTED" || app.status === "GHOSTED") {
      stats.rejected++;
    }

    for (const f of app.followUps) {
      if (!f.completed) stats.pendingFollowups++;
    }

    // Collect upcoming interviews
    if (
      app.interviews.length > 0 &&
      !app.interviews[0].completed &&
      new Date(app.interviews[0].scheduledDate) > now
    ) {
      upcomingInterviews.push(app);
    }
  }

  // Sort and limit upcoming interviews
  upcomingInterviews.sort(
    (a, b) =>
      new Date(a.interviews[0].scheduledDate).getTime() -
      new Date(b.interviews[0].scheduledDate).getTime()
  );
  const upcomingInterviewsLimited = upcomingInterviews.slice(0, 5);

  const recentApps = applications.slice(0, 5);


  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold">Dashboard</h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 sm:mt-1">
            Welcome back, {user.name || "Hunter"}
          </p>
        </div>
        <Button asChild size="sm" className="w-full sm:w-auto">
          <Link href="/applications/new">
            <Plus className="size-4" />
            New Application
          </Link>
        </Button>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 sm:gap-3">
        <Card size="sm">
          <CardHeader className="!flex-row items-center justify-between">
            <CardTitle className="text-xs text-muted-foreground font-normal">Total</CardTitle>
            <Building2 className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent className="pt-0">
            <div className="text-2xl font-semibold">{stats.total}</div>
          </CardContent>
        </Card>
        <Card size="sm">
          <CardHeader className="!flex-row items-center justify-between">
            <CardTitle className="text-xs text-muted-foreground font-normal">Applied</CardTitle>
            <Send className="size-4 text-blue-500" />
          </CardHeader>
          <CardContent className="pt-0">
            <div className="text-2xl font-semibold">{stats.applied}</div>
          </CardContent>
        </Card>
        <Card size="sm">
          <CardHeader className="!flex-row items-center justify-between">
            <CardTitle className="text-xs text-muted-foreground font-normal">Interviews</CardTitle>
            <CalendarCheck className="size-4 text-purple-500" />
          </CardHeader>
          <CardContent className="pt-0">
            <div className="text-2xl font-semibold">{stats.interviewing}</div>
          </CardContent>
        </Card>
        <Card size="sm">
          <CardHeader className="!flex-row items-center justify-between">
            <CardTitle className="text-xs text-muted-foreground font-normal">Offers</CardTitle>
            <TrendingUp className="size-4 text-emerald-500" />
          </CardHeader>
          <CardContent className="pt-0">
            <div className="text-2xl font-semibold">{stats.offers}</div>
          </CardContent>
        </Card>
        <Card size="sm">
          <CardHeader className="!flex-row items-center justify-between">
            <CardTitle className="text-xs text-muted-foreground font-normal">Rejected</CardTitle>
            <XCircle className="size-4 text-red-500" />
          </CardHeader>
          <CardContent className="pt-0">
            <div className="text-2xl font-semibold">{stats.rejected}</div>
          </CardContent>
        </Card>
        <Card size="sm">
          <CardHeader className="!flex-row items-center justify-between">
            <CardTitle className="text-xs text-muted-foreground font-normal">Follow-ups</CardTitle>
            <MessageSquare className="size-4 text-amber-500" />
          </CardHeader>
          <CardContent className="pt-0">
            <div className="text-2xl font-semibold">{stats.pendingFollowups}</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        {/* Charts */}
        <DashboardCharts applications={applications} />

        {/* Upcoming Interviews */}
        <Card>
          <CardHeader>
            <CardTitle>Upcoming Interviews</CardTitle>
          </CardHeader>
          <CardContent>
            {upcomingInterviewsLimited.length === 0 ? (
              <p className="text-sm text-muted-foreground py-4 text-center">
                No upcoming interviews
              </p>
            ) : (
              <div className="space-y-3">
                {upcomingInterviewsLimited.map((app) => (
                  <Link
                    key={app.id}
                    href={`/applications/${app.id}`}
                    className="flex items-center justify-between p-3 rounded-lg hover:bg-muted transition-colors"
                  >
                    <div>
                      <p className="text-sm font-medium">{app.role}</p>
                      <p className="text-xs text-muted-foreground">{app.company}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-medium">
                        {formatDate(app.interviews[0].scheduledDate)}
                      </p>
                      <Badge
                        variant="outline"
                        className={`text-[10px] ${statusColor(app.interviews[0].type)}`}
                      >
                        {app.interviews[0].type.replace(/_/g, " ")}
                      </Badge>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Applications */}
      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <CardTitle>Recent Applications</CardTitle>
          <Button variant="ghost" size="xs" asChild>
            <Link href="/applications">View all</Link>
          </Button>
        </CardHeader>
        <CardContent>
          {recentApps.length === 0 ? (
            <div className="text-center py-8">
              <Building2 className="size-10 text-muted-foreground/50 mx-auto mb-3" />
              <p className="text-sm text-muted-foreground mb-4">
                No applications yet. Start tracking your job hunt!
              </p>
              <Button asChild>
                <Link href="/applications/new">
                  <Plus className="size-4" />
                  Add Application
                </Link>
              </Button>
            </div>
          ) : (
            <div className="space-y-1">
              {recentApps.map((app) => (
                <Link
                  key={app.id}
                  href={`/applications/${app.id}`}
                  className="flex items-center justify-between p-3 rounded-lg hover:bg-muted transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="size-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                      <span className="text-xs font-semibold text-primary">
                        {app.company.charAt(0)}
                      </span>
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">{app.role}</p>
                      <p className="text-xs text-muted-foreground truncate">{app.company}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Badge variant="outline" className={statusColor(app.status)}>
                      {statusLabel(app.status)}
                    </Badge>
                    {app._count.interviews > 0 && (
                      <span className="text-xs text-muted-foreground flex items-center gap-1">
                        <CalendarCheck className="size-3" />
                        {app._count.interviews}
                      </span>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
