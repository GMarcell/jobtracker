import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { notFound } from "next/navigation";
import { ApplicationDetail } from "@/components/application-detail";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default async function ApplicationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getCurrentUser();
  const { id } = await params;

  // Fetch application, resumes, and (optionally) tailored versions in parallel
  const [applicationResult, resumes] = await Promise.all([
    prisma.jobApplication.findUnique({
      where: { id },
      include: {
        interviews: { orderBy: { scheduledDate: "asc" } },
        followUps: { orderBy: { date: "desc" } },
        resume: true,
      },
    }),
    prisma.resume.findMany({
      where: { userId: user.id },
      orderBy: { updatedAt: "desc" },
    }),
  ]);

  if (!applicationResult || applicationResult.userId !== user.id) {
    notFound();
  }

  // Fetch tailored versions in parallel (can't use earlier Promise.all because we need applicationResult.resume)
  const tailoredVersions = applicationResult.resume
    ? await prisma.resumeVersion.findMany({
        where: { resumeId: applicationResult.resume.id },
        orderBy: { createdAt: "desc" },
      })
    : [];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon-sm" asChild>
          <Link href="/applications">
            <ArrowLeft className="size-4" />
          </Link>
        </Button>
      </div>

      <ApplicationDetail
        application={applicationResult}
        resumes={resumes}
        tailoredVersions={tailoredVersions}
      />
    </div>
  );
}
