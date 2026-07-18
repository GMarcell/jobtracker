import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { notFound } from "next/navigation";
import { EditApplicationForm } from "@/components/edit-application-form";

export default async function EditApplicationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getCurrentUser();
  const { id } = await params;

  const application = await prisma.jobApplication.findUnique({
    where: { id },
  });

  if (!application || application.userId !== user.id) {
    notFound();
  }

  return (
    <div className="max-w-2xl">
      <EditApplicationForm application={application} />
    </div>
  );
}
