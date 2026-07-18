import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { logger } from "@/lib/logger";
import { checkRateLimit, getClientIP, errorResponse } from "@/lib/api-utils";

const signupSchema = z.object({
  name: z.string().min(1, "Name is required").max(100),
  email: z.string().email("Invalid email").max(255),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128, "Password must be at most 128 characters"),
});

export async function POST(request: Request) {
  try {
    // Rate limiting: 5 signups per minute per IP
    const ip = getClientIP(request);
    const rateLimit = checkRateLimit(ip, { limit: 5, windowMs: 60_000 });
    if (!rateLimit.allowed) {
      return NextResponse.json(
        { error: "Too many signup attempts. Please try again later." },
        {
          status: 429,
          headers: {
            "Retry-After": String(Math.ceil((rateLimit.resetAt - Date.now()) / 1000)),
          },
        }
      );
    }

    const json = await request.json();
    const parsed = signupSchema.safeParse(json);

    if (!parsed.success) {
      logger.warn("Signup validation failed", {
        errors: parsed.error.errors.map((e) => e.message),
      });
      return NextResponse.json(
        { error: parsed.error.errors[0].message },
        { status: 400 }
      );
    }

    const { name, email, password } = parsed.data;

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists" },
        { status: 409 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
      },
    });

    logger.info("User signed up", { email });

    return NextResponse.json({ success: true }, { status: 201 });
  } catch (error) {
    logger.error("Signup error", {
      error: error instanceof Error ? error.message : String(error),
    });
    return errorResponse("Something went wrong. Please try again.", 500);
  }
}
