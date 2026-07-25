import { vi, beforeEach } from "vitest";

// ─── Prisma Mock ───────────────────────────────────────────────────────────
// Creates a fully mocked Prisma client so API route handlers can be tested
// without a real database connection.

type MockPrismaClient = {
  user: {
    findUnique: ReturnType<typeof vi.fn>;
    create: ReturnType<typeof vi.fn>;
  };
  jobApplication: {
    findMany: ReturnType<typeof vi.fn>;
    findUnique: ReturnType<typeof vi.fn>;
    create: ReturnType<typeof vi.fn>;
    update: ReturnType<typeof vi.fn>;
    delete: ReturnType<typeof vi.fn>;
    count: ReturnType<typeof vi.fn>;
  };
  interview: {
    findFirst: ReturnType<typeof vi.fn>;
    findUnique: ReturnType<typeof vi.fn>;
    create: ReturnType<typeof vi.fn>;
    update: ReturnType<typeof vi.fn>;
  };
  followUp: {
    findUnique: ReturnType<typeof vi.fn>;
    create: ReturnType<typeof vi.fn>;
    update: ReturnType<typeof vi.fn>;
  };
  resume: {
    findMany: ReturnType<typeof vi.fn>;
    findUnique: ReturnType<typeof vi.fn>;
    create: ReturnType<typeof vi.fn>;
    update: ReturnType<typeof vi.fn>;
    delete: ReturnType<typeof vi.fn>;
  };
  resumeVersion: {
    create: ReturnType<typeof vi.fn>;
  };
};

const mockPrisma: MockPrismaClient = {
  user: { findUnique: vi.fn(), create: vi.fn() },
  jobApplication: { findMany: vi.fn(), findUnique: vi.fn(), create: vi.fn(), update: vi.fn(), delete: vi.fn(), count: vi.fn() },
  interview: { findFirst: vi.fn(), findUnique: vi.fn(), create: vi.fn(), update: vi.fn() },
  followUp: { findUnique: vi.fn(), create: vi.fn(), update: vi.fn() },
  resume: { findMany: vi.fn(), findUnique: vi.fn(), create: vi.fn(), update: vi.fn(), delete: vi.fn() },
  resumeVersion: { create: vi.fn() },
};

vi.mock("@/lib/prisma", () => ({
  prisma: mockPrisma,
}));

// Re-export for use in tests where we need to set up mock return values
export { mockPrisma };

// ─── Auth Mock ─────────────────────────────────────────────────────────────

const defaultUser = { id: "user-1", email: "test@test.com", name: "Test User" };

vi.mock("@/lib/auth", () => ({
  getCurrentUser: vi.fn().mockResolvedValue(defaultUser),
}));

// ─── NextResponse Mock Helper ──────────────────────────────────────────────

export async function parseResponse(res: Response): Promise<{ status: number; body: any }> {
  const body = await res.json();
  return { status: res.status, body };
}

// ─── Factory Helpers for Test Data ────────────────────────────────────────

export function createTestApplication(overrides: Record<string, any> = {}) {
  return {
    id: "app-1",
    userId: "user-1",
    company: "Google",
    role: "Software Engineer",
    location: "Mountain View, CA",
    url: "https://careers.google.com/job",
    salaryRange: "$150k - $200k",
    status: "APPLIED",
    jobDescription: "We are looking for a software engineer...",
    requirements: ["React", "TypeScript"],
    notes: "Exciting opportunity",
    appliedDate: "2024-06-15T00:00:00.000Z",
    source: "LinkedIn",
    createdAt: "2024-06-10T00:00:00.000Z",
    updatedAt: "2024-06-15T00:00:00.000Z",
    interviews: [],
    followUps: [],
    _count: { interviews: 0, followUps: 0 },
    resume: null,
    ...overrides,
  };
}

export function createTestInterview(overrides: Record<string, any> = {}) {
  return {
    id: "interview-1",
    applicationId: "app-1",
    userId: "user-1",
    round: 1,
    type: "VIDEO",
    scheduledDate: "2024-06-20T14:00:00.000Z",
    durationMinutes: 60,
    location: "https://meet.google.com/abc",
    contactPerson: "Jane Smith",
    notes: "Prepare system design",
    feedback: null,
    followUpNeeded: true,
    completed: false,
    createdAt: "2024-06-15T00:00:00.000Z",
    ...overrides,
  };
}

export function createTestFollowUp(overrides: Record<string, any> = {}) {
  return {
    id: "followup-1",
    applicationId: "app-1",
    userId: "user-1",
    type: "EMAIL",
    date: "2024-06-22T10:00:00.000Z",
    notes: "Follow up on interview feedback",
    completed: false,
    createdAt: "2024-06-15T00:00:00.000Z",
    ...overrides,
  };
}

export function createTestResume(overrides: Record<string, any> = {}) {
  return {
    id: "resume-1",
    userId: "user-1",
    name: "My Resume",
    content: "## Experience\n### Google | Engineer\n- Did stuff",
    skills: ["TypeScript", "React"],
    createdAt: "2024-06-01T00:00:00.000Z",
    updatedAt: "2024-06-10T00:00:00.000Z",
    versions: [],
    applications: [],
    ...overrides,
  };
}
