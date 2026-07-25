import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { logger } from "@/lib/logger";
import { checkRateLimit, getClientIP, errorResponse, cachedResponse, parseJSON } from "@/lib/api-utils";
import { z } from "zod";

const createSchema = z.object({
  company: z.string().min(1, "Company is required").max(200),
  role: z.string().min(1, "Role is required").max(200),
  location: z.string().max(200).nullable().optional(),
  url: z.string().url("Invalid URL").max(2000).nullable().optional().or(z.literal("")),
  salaryRange: z.string().max(100).nullable().optional(),
  status: z.string().optional(),
  jobDescription: z.string().max(10000).nullable().optional(),
  appliedDate: z.string().nullable().optional(),
  source: z.string().max(100).nullable().optional(),
  notes: z.string().max(5000).nullable().optional(),
});

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    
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

    const parsed = createSchema.safeParse(json);

    if (!parsed.success) {
      logger.warn("Create application validation failed", {
        userId: user.id,
        errors: parsed.error.errors.map((e) => e.message),
      });
      return NextResponse.json(
        { error: parsed.error.errors[0].message },
        { status: 400 }
      );
    }

    const data = parsed.data;

    const application = await prisma.jobApplication.create({
      data: {
        userId: user.id,
        company: data.company,
        role: data.role,
        location: data.location || null,
        url: data.url || null,
        salaryRange: data.salaryRange || null,
        status: (data.status as any) || "SAVED",
        jobDescription: data.jobDescription || null,
        appliedDate: data.appliedDate ? new Date(data.appliedDate) : null,
        source: data.source || null,
        notes: data.notes || null,
      },
    });

    logger.info("Application created", {
      id: application.id,
      company: application.company,
      userId: user.id,
    });

    return NextResponse.json(application, { status: 201 });
  } catch (error) {
    logger.error("Create application error", {
      error: error instanceof Error ? error.message : String(error),
    });
    return errorResponse("Failed to create application");
  }
}

export async function GET(request: Request) {
  try {
    const user = await getCurrentUser();
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const search = searchParams.get("search");
    const limit = Math.min(Number(searchParams.get("limit")) || 100, 500);
    const offset = Math.max(Number(searchParams.get("offset")) || 0, 0);

    // Build the Prisma where clause — filter at the DB level, not in memory
    const where: Record<string, unknown> = { userId: user.id };
    if (status) where.status = status;

    if (search) {
      where.OR = [
        { company: { contains: search, mode: "insensitive" } },
        { role: { contains: search, mode: "insensitive" } },
        { location: { contains: search, mode: "insensitive" } },
      ];
    }

    const [applications, total] = await Promise.all([
      prisma.jobApplication.findMany({
        where,
        orderBy: { updatedAt: "desc" },
        take: limit,
        skip: offset,
        include: {
          _count: { select: { interviews: true, followUps: true } },
          interviews: {
            orderBy: { scheduledDate: "desc" },
            take: 1,
          },
        },
      }),
      prisma.jobApplication.count({ where }),
    ]);

    logger.info("Applications fetched", {
      userId: user.id,
      count: applications.length,
      total,
      status: status || "all",
    });

    return cachedResponse({ applications, total, limit, offset });
  } catch (error) {
    logger.error("Get applications error", {
      error: error instanceof Error ? error.message : String(error),
    });
    return errorResponse("Failed to fetch applications");
  }
}
