import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { z } from "zod";
import { logger } from "@/lib/logger";
import { checkRateLimit, getClientIP, errorResponse, cachedResponse, parseJSON } from "@/lib/api-utils";

const createResumeSchema = z.object({
  name: z.string().max(200).optional().default("My Resume"),
  content: z.string().min(1, "Content is required").max(50000),
  skills: z.array(z.string().max(100)).max(100).optional().default([]),
});

const updateResumeSchema = z.object({
  id: z.string().min(1),
  name: z.string().max(200).optional(),
  content: z.string().max(50000).optional(),
  skills: z.array(z.string().max(100)).max(100).optional(),
});

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();

    const ip = getClientIP(request);
    const rateLimit = checkRateLimit(ip, { limit: 10, windowMs: 60_000 });
    if (!rateLimit.allowed) {
      return NextResponse.json({ error: "Too many requests" }, { status: 429 });
    }

    const json = await parseJSON<Record<string, unknown>>(request);
    if (!json) {
      return errorResponse("Invalid JSON body", 400);
    }

    const parsed = createResumeSchema.safeParse(json);
    if (!parsed.success) {
      return errorResponse(parsed.error.errors[0].message, 400);
    }

    const data = parsed.data;

    const resume = await prisma.resume.create({
      data: {
        userId: user.id,
        name: data.name,
        content: data.content,
        skills: data.skills,
      },
    });

    logger.info("Resume created", { id: resume.id, userId: user.id });

    return NextResponse.json(resume, { status: 201 });
  } catch (error) {
    logger.error("Create resume error", {
      error: error instanceof Error ? error.message : String(error),
    });
    return errorResponse("Failed to create resume");
  }
}

export async function GET(request?: Request) {
  try {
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

    return cachedResponse(resumes, { maxAge: 30 });
  } catch (error) {
    logger.error("Get resumes error", {
      error: error instanceof Error ? error.message : String(error),
    });
    return errorResponse("Failed to fetch resumes");
  }
}

export async function PATCH(request: Request) {
  try {
    const user = await getCurrentUser();

    const json = await parseJSON<Record<string, unknown>>(request);
    if (!json) {
      return errorResponse("Invalid JSON body", 400);
    }

    const parsed = updateResumeSchema.safeParse(json);
    if (!parsed.success) {
      return errorResponse(parsed.error.errors[0].message, 400);
    }

    const data = parsed.data;

    const existing = await prisma.resume.findUnique({
      where: { id: data.id },
    });

    if (!existing || existing.userId !== user.id) {
      return errorResponse("Resume not found", 404);
    }

    const updateData: Record<string, unknown> = {};
    if (data.name) updateData.name = data.name;
    if (data.content !== undefined) updateData.content = data.content;
    if (data.skills) updateData.skills = data.skills;

    const resume = await prisma.resume.update({
      where: { id: data.id },
      data: updateData,
    });

    logger.info("Resume updated", { id: resume.id, userId: user.id });

    return NextResponse.json(resume);
  } catch (error) {
    logger.error("Update resume error", {
      error: error instanceof Error ? error.message : String(error),
    });
    return errorResponse("Failed to update resume");
  }
}

export async function DELETE(request: Request) {
  try {
    const user = await getCurrentUser();
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return errorResponse("Resume ID required", 400);
    }

    const ip = getClientIP(request);
    const rateLimit = checkRateLimit(ip, { limit: 10, windowMs: 60_000 });
    if (!rateLimit.allowed) {
      return NextResponse.json({ error: "Too many requests" }, { status: 429 });
    }

    const existing = await prisma.resume.findUnique({ where: { id } });
    if (!existing || existing.userId !== user.id) {
      return errorResponse("Resume not found", 404);
    }

    await prisma.resume.delete({ where: { id } });

    logger.info("Resume deleted", { id, userId: user.id });

    return NextResponse.json({ success: true });
  } catch (error) {
    logger.error("Delete resume error", {
      error: error instanceof Error ? error.message : String(error),
    });
    return errorResponse("Failed to delete resume");
  }
}
