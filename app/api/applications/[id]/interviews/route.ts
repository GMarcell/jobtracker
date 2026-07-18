import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { z } from "zod";
import { logger } from "@/lib/logger";
import { checkRateLimit, getClientIP, errorResponse, parseJSON } from "@/lib/api-utils";
import type { InterviewType } from "@prisma/client";

const createInterviewSchema = z.object({
  type: z.string().optional(),
  scheduledDate: z.string().min(1, "Scheduled date is required"),
  durationMinutes: z.number().int().positive().nullable().optional(),
  location: z.string().max(500).nullable().optional(),
  contactPerson: z.string().max(200).nullable().optional(),
  notes: z.string().max(2000).nullable().optional(),
});

const updateInterviewSchema = z.object({
  id: z.string().min(1),
  completed: z.boolean().optional(),
  feedback: z.string().max(5000).nullable().optional(),
});

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    const { id } = await params;

    const ip = getClientIP(request);
    const rateLimit = checkRateLimit(ip, { limit: 20, windowMs: 60_000 });
    if (!rateLimit.allowed) {
      return NextResponse.json({ error: "Too many requests" }, { status: 429 });
    }

    const json = await parseJSON<Record<string, unknown>>(request);
    if (!json) {
      return errorResponse("Invalid JSON body", 400);
    }

    const parsed = createInterviewSchema.safeParse(json);
    if (!parsed.success) {
      return errorResponse(parsed.error.errors[0].message, 400);
    }

    const application = await prisma.jobApplication.findUnique({
      where: { id },
    });

    if (!application || application.userId !== user.id) {
      return errorResponse("Application not found", 404);
    }

    const latestRound = await prisma.interview.findFirst({
      where: { applicationId: id },
      orderBy: { round: "desc" },
      select: { round: true },
    });

    const data = parsed.data;

    const interview = await prisma.interview.create({
      data: {
        applicationId: id,
        userId: user.id,
        round: (latestRound?.round || 0) + 1,
        type: (data.type || "VIDEO") as InterviewType,
        scheduledDate: new Date(data.scheduledDate),
        durationMinutes: data.durationMinutes ?? null,
        location: data.location || null,
        contactPerson: data.contactPerson || null,
        notes: data.notes || null,
      },
    });

    logger.info("Interview created", {
      id: interview.id,
      applicationId: id,
      userId: user.id,
    });

    return NextResponse.json(interview, { status: 201 });
  } catch (error) {
    logger.error("Create interview error", {
      error: error instanceof Error ? error.message : String(error),
    });
    return errorResponse("Failed to add interview");
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    const { id } = await params;

    const json = await parseJSON<Record<string, unknown>>(request);
    if (!json) {
      return errorResponse("Invalid JSON body", 400);
    }

    const parsed = updateInterviewSchema.safeParse(json);
    if (!parsed.success) {
      return errorResponse(parsed.error.errors[0].message, 400);
    }

    const application = await prisma.jobApplication.findUnique({
      where: { id },
    });

    if (!application || application.userId !== user.id) {
      return errorResponse("Application not found", 404);
    }

    const data = parsed.data;

    // Verify the interview belongs to this application
    const existingInterview = await prisma.interview.findUnique({
      where: { id: data.id },
    });

    if (!existingInterview || existingInterview.applicationId !== id) {
      return errorResponse("Interview not found", 404);
    }

    const interview = await prisma.interview.update({
      where: { id: data.id },
      data: {
        completed: data.completed,
        feedback: data.feedback ?? undefined,
      },
    });

    return NextResponse.json(interview);
  } catch (error) {
    logger.error("Update interview error", {
      error: error instanceof Error ? error.message : String(error),
    });
    return errorResponse("Failed to update interview");
  }
}
