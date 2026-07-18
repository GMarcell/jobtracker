import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { logger } from "@/lib/logger";
import { checkRateLimit, getClientIP, errorResponse, cachedResponse, parseJSON } from "@/lib/api-utils";

const ALLOWED_UPDATE_FIELDS = [
  "company", "role", "location", "url", "salaryRange",
  "status", "jobDescription", "notes", "source", "resumeId",
] as const;

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    const { id } = await params;

    const application = await prisma.jobApplication.findUnique({
      where: { id },
      include: {
        interviews: { orderBy: { scheduledDate: "asc" } },
        followUps: { orderBy: { date: "desc" } },
        resume: true,
      },
    });

    if (!application || application.userId !== user.id) {
      return errorResponse("Application not found", 404);
    }

    return cachedResponse(application, { maxAge: 30 });
  } catch (error) {
    logger.error("Get application error", {
      error: error instanceof Error ? error.message : String(error),
    });
    return errorResponse("Failed to fetch application");
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    const { id } = await params;

    const ip = getClientIP(request);
    const rateLimit = checkRateLimit(ip, { limit: 30, windowMs: 60_000 });
    if (!rateLimit.allowed) {
      return NextResponse.json(
        { error: "Too many requests. Please slow down." },
        { status: 429 }
      );
    }

    const json = await parseJSON<Record<string, unknown>>(request);
    if (!json) {
      return errorResponse("Invalid JSON body", 400);
    }

    const existing = await prisma.jobApplication.findUnique({ where: { id } });
    if (!existing || existing.userId !== user.id) {
      return errorResponse("Application not found", 404);
    }

    const updateData: Record<string, unknown> = {};

    for (const field of ALLOWED_UPDATE_FIELDS) {
      if (field in json) {
        const value = json[field];
        // Sanitize string fields to prevent DoS
        if (typeof value === "string" && value.length > 5000) {
          return errorResponse(`${field} must be at most 5000 characters`, 400);
        }
        updateData[field] = value;
      }
    }

    if (json.appliedDate !== undefined) {
      updateData.appliedDate =
        json.appliedDate && typeof json.appliedDate === "string"
          ? new Date(json.appliedDate)
          : null;
    }

    const application = await prisma.jobApplication.update({
      where: { id },
      data: updateData,
    });

    logger.info("Application updated", { id: application.id, userId: user.id });

    return NextResponse.json(application);
  } catch (error) {
    logger.error("Update application error", {
      error: error instanceof Error ? error.message : String(error),
    });
    return errorResponse("Failed to update application");
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    const { id } = await params;

    const ip = getClientIP(request);
    const rateLimit = checkRateLimit(ip, { limit: 10, windowMs: 60_000 });
    if (!rateLimit.allowed) {
      return NextResponse.json(
        { error: "Too many requests. Please slow down." },
        { status: 429 }
      );
    }

    const existing = await prisma.jobApplication.findUnique({ where: { id } });
    if (!existing || existing.userId !== user.id) {
      return errorResponse("Application not found", 404);
    }

    await prisma.jobApplication.delete({ where: { id } });

    logger.info("Application deleted", { id, userId: user.id });

    return NextResponse.json({ success: true });
  } catch (error) {
    logger.error("Delete application error", {
      error: error instanceof Error ? error.message : String(error),
    });
    return errorResponse("Failed to delete application");
  }
}
