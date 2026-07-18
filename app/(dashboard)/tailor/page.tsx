import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { TailorPage } from "@/components/tailor-page";

export default async function TailorPageWrapper({
  searchParams,
}: {
  searchParams: Promise<{ applicationId?: string }>;
}) {
  const user = await getCurrentUser();
  const params = await searchParams;

  const [resumes, applications] = await Promise.all([
    prisma.resume.findMany({
      where: { userId: user.id },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.jobApplication.findMany({
      where: { userId: user.id },
      orderBy: { updatedAt: "desc" },
      select: {
        id: true,
        company: true,
        role: true,
        jobDescription: true,
        requirements: true,
      },
    }),
  ]);

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-semibold">AI CV Tailor</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Automatically tailor your resume to match any job description using AI
        </p>
      </div>

      <TailorPage
        resumes={resumes}
        applications={applications}
        selectedApplicationId={params.applicationId || null}
      />
    </div>
  );
}
