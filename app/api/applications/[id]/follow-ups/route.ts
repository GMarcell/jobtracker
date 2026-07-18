import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { z } from "zod";
import { logger } from "@/lib/logger";
import { checkRateLimit, getClientIP, errorResponse, parseJSON } from "@/lib/api-utils";
import type { FollowUpType } from "@prisma/client";

const createFollowUpSchema = z.object({
  type: z.string().optional(),
  date: z.string().min(1, "Date is required"),
  notes: z.string().max(2000).nullable().optional(),
});

const updateFollowUpSchema = z.object({
  id: z.string().min(1),
  completed: z.boolean(),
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

    const parsed = createFollowUpSchema.safeParse(json);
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

    const followUp = await prisma.followUp.create({
      data: {
        applicationId: id,
        userId: user.id,
        type: (data.type || "EMAIL") as FollowUpType,
        date: new Date(data.date),
        notes: data.notes || null,
      },
    });

    logger.info("Follow-up created", {
      id: followUp.id,
      applicationId: id,
      userId: user.id,
    });

    return NextResponse.json(followUp, { status: 201 });
  } catch (error) {
    logger.error("Create follow-up error", {
      error: error instanceof Error ? error.message : String(error),
    });
    return errorResponse("Failed to add follow-up");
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

    const parsed = updateFollowUpSchema.safeParse(json);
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

    // Verify the follow-up belongs to this application
    const existingFollowUp = await prisma.followUp.findUnique({
      where: { id: data.id },
    });

    if (!existingFollowUp || existingFollowUp.applicationId !== id) {
      return errorResponse("Follow-up not found", 404);
    }

    const followUp = await prisma.followUp.update({
      where: { id: data.id },
      data: { completed: data.completed },
    });

    return NextResponse.json(followUp);
  } catch (error) {
    logger.error("Update follow-up error", {
      error: error instanceof Error ? error.message : String(error),
    });
    return errorResponse("Failed to update follow-up");
  }
}
