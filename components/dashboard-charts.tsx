"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";
import type { ApplicationStatus } from "@prisma/client";

interface ApplicationWithInterviews {
  id: string;
  company: string;
  role: string;
  status: ApplicationStatus;
  createdAt: Date;
}

const STATUS_COLORS: Record<string, string> = {
  SAVED: "oklch(0.65 0.02 270)",
  APPLIED: "oklch(0.55 0.12 220)",
  PHONE_SCREEN: "oklch(0.55 0.12 270)",
  TECHNICAL: "oklch(0.6 0.1 45)",
  ONSITE_INTERVIEW: "oklch(0.5 0.12 330)",
  BEHAVIORAL: "oklch(0.55 0.12 290)",
  OFFER_NEGOTIATION: "oklch(0.65 0.14 100)",
  OFFER_RECEIVED: "oklch(0.55 0.14 145)",
  ACCEPTED: "oklch(0.5 0.16 145)",
  REJECTED: "oklch(0.55 0.14 25)",
  WITHDRAWN: "oklch(0.5 0.02 270)",
  GHOSTED: "oklch(0.5 0.1 10)",
};

export function DashboardCharts({
  applications,
}: {
  applications: ApplicationWithInterviews[];
}) {
  // Pie chart data - status distribution
  const statusCounts = applications.reduce(
    (acc, app) => {
      const label = app.status.replace(/_/g, " ");
      acc[label] = (acc[label] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>
  );

  const pieData = Object.entries(statusCounts).map(([name, value]) => ({
    name,
    value,
    color: STATUS_COLORS[name.replace(/ /g, "_")] || "oklch(0.5 0.02 270)",
  }));

  // Bar chart data - applications by week
  const now = new Date();
  const weekData = Array.from({ length: 6 }, (_, i) => {
    const weekStart = new Date(now);
    weekStart.setDate(weekStart.getDate() - weekStart.getDay() - (5 - i) * 7);
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekEnd.getDate() + 6);

    const count = applications.filter((a) => {
      const d = new Date(a.createdAt);
      return d >= weekStart && d <= weekEnd;
    }).length;


    return {
      week: `W${i + 1}`,
      count,
    };
  });

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
      {/* Status Distribution */}
      <Card>
        <CardHeader>
          <CardTitle>Status Overview</CardTitle>
        </CardHeader>
        <CardContent>
          {pieData.length === 0 ? (
            <div className="flex flex-col sm:flex-row items-center gap-3 py-2">
              {/* Skeleton donut chart */}
              <div className="w-36 h-36 sm:w-48 sm:h-48 shrink-0 flex items-center justify-center">
                <Skeleton className="size-28 sm:size-36 rounded-full" />
              </div>
              {/* Skeleton legend items */}
              <div className="flex flex-wrap gap-x-3 gap-y-1.5 justify-center sm:justify-start">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="flex items-center gap-1.5">
                    <Skeleton className="size-2 sm:size-2.5 rounded-full shrink-0" />
                    <Skeleton className="h-3 w-16" />
                    <Skeleton className="h-3 w-4" />
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row items-center gap-3">
              <div className="w-36 h-36 sm:w-48 sm:h-48 shrink-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={45}
                      outerRadius={70}
                      paddingAngle={2}
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        background: "var(--popover)",
                        border: "1px solid var(--border)",
                        borderRadius: "8px",
                        fontSize: "12px",
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex flex-wrap gap-x-3 gap-y-1 justify-center sm:justify-start">
                {pieData.map((entry) => (
                  <div key={entry.name} className="flex items-center gap-1.5 text-[11px] sm:text-xs">
                    <div
                      className="size-2 sm:size-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: entry.color }}
                    />
                    <span className="text-muted-foreground capitalize">{entry.name}</span>
                    <span className="font-medium">{entry.value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Weekly Trend */}
      <Card>
        <CardHeader>
          <CardTitle>Weekly Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weekData}>
                <XAxis
                  dataKey="week"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  stroke="var(--muted-foreground)"
                />
                <YAxis
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  stroke="var(--muted-foreground)"
                  allowDecimals={false}
                />
                <Tooltip
                  contentStyle={{
                    background: "var(--popover)",
                    border: "1px solid var(--border)",
                    borderRadius: "8px",
                    fontSize: "12px",
                  }}
                />
                <Bar
                  dataKey="count"
                  fill="var(--primary)"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={32}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
