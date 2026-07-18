import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { ResumeManager } from "@/components/resume-manager";

export default async function ResumePage() {
  const user = await getCurrentUser();

  const resumes = await prisma.resume.findMany({
    where: { userId: user.id },
    orderBy: { updatedAt: "desc" },
    include: {
      versions: {
        orderBy: { createdAt: "desc" },
        take: 5,
      },
    },
  });

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-semibold">My Resume</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Upload and manage your CV. Create AI-tailored versions for each job application.
        </p>
      </div>

      <ResumeManager resumes={resumes} />
    </div>
  );
}
