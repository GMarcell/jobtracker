import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { ApplicationsList } from "@/components/applications-list";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Plus } from "lucide-react";

export default async function ApplicationsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; search?: string }>;
}) {
  const user = await getCurrentUser();
  const params = await searchParams;

  // Build the Prisma where clause — filter at the DB level
  const where: Record<string, unknown> = { userId: user.id };
  if (params.status && params.status !== "ALL") {
    where.status = params.status as any;
  }
  if (params.search) {
    where.OR = [
      { company: { contains: params.search, mode: "insensitive" } },
      { role: { contains: params.search, mode: "insensitive" } },
      { location: { contains: params.search, mode: "insensitive" } },
    ];
  }

  const applications = await prisma.jobApplication.findMany({
    where,
    orderBy: { updatedAt: "desc" },
    include: {
      _count: { select: { interviews: true, followUps: true } },
      interviews: {
        orderBy: { scheduledDate: "desc" },
        take: 1,
      },
    },
  });

  const filtered = applications;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Applications</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {filtered.length} application{filtered.length !== 1 ? "s" : ""}
          </p>
        </div>
        <Button asChild>
          <Link href="/applications/new">
            <Plus className="size-4" />
            New Application
          </Link>
        </Button>
      </div>

      <ApplicationsList applications={filtered} currentStatus={params.status || "ALL"} />
    </div>
  );
}
