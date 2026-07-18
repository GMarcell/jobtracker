import { describe, it, expect, vi, beforeEach } from "vitest";
import { mockPrisma, parseResponse, createTestApplication, createTestInterview, createTestFollowUp } from "./setup";

beforeEach(() => {
  vi.clearAllMocks();
});

describe("POST /api/applications/[id]/interviews", () => {
  it("creates an interview for an owned application", async () => {
    const app = createTestApplication();
    mockPrisma.jobApplication.findUnique.mockResolvedValue(app);
    mockPrisma.interview.findFirst.mockResolvedValue(null);
    mockPrisma.interview.create.mockResolvedValue(createTestInterview());

    const { POST } = await import("@/app/api/applications/[id]/interviews/route");

    const request = new Request("http://localhost:3000/api/applications/app-1/interviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "VIDEO",
        scheduledDate: "2024-06-20T14:00:00.000Z",
        durationMinutes: 60,
      }),
    });

    const response = await POST(request, { params: Promise.resolve({ id: "app-1" }) });
    const { status } = await parseResponse(response);

    expect(status).toBe(201);
    expect(mockPrisma.interview.create).toHaveBeenCalledOnce();
  });

  it("starts round at 1 when no prior interviews", async () => {
    const app = createTestApplication();
    mockPrisma.jobApplication.findUnique.mockResolvedValue(app);
    mockPrisma.interview.findFirst.mockResolvedValue(null);
    mockPrisma.interview.create.mockImplementation(({ data }: any) =>
      Promise.resolve(createTestInterview({ round: data.round }))
    );

    const { POST } = await import("@/app/api/applications/[id]/interviews/route");

    const request = new Request("http://localhost:3000/api/applications/app-1/interviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "VIDEO",
        scheduledDate: "2024-06-20T14:00:00.000Z",
      }),
    });

    await POST(request, { params: Promise.resolve({ id: "app-1" }) });

    expect(mockPrisma.interview.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ round: 1 }),
      })
    );
  });

  it("increments round from latest interview", async () => {
    const app = createTestApplication();
    mockPrisma.jobApplication.findUnique.mockResolvedValue(app);
    mockPrisma.interview.findFirst.mockResolvedValue({ round: 2 });
    mockPrisma.interview.create.mockImplementation(({ data }: any) =>
      Promise.resolve(createTestInterview({ round: data.round }))
    );

    const { POST } = await import("@/app/api/applications/[id]/interviews/route");

    const request = new Request("http://localhost:3000/api/applications/app-1/interviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "TECHNICAL",
        scheduledDate: "2024-06-25T14:00:00.000Z",
      }),
    });

    await POST(request, { params: Promise.resolve({ id: "app-1" }) });

    expect(mockPrisma.interview.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ round: 3 }),
      })
    );
  });

  it("returns 404 when application not found", async () => {
    mockPrisma.jobApplication.findUnique.mockResolvedValue(null);

    const { POST } = await import("@/app/api/applications/[id]/interviews/route");

    const request = new Request("http://localhost:3000/api/applications/nonexistent/interviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "VIDEO",
        scheduledDate: "2024-06-20T14:00:00.000Z",
      }),
    });

    const response = await POST(request, { params: Promise.resolve({ id: "nonexistent" }) });
    expect(response.status).toBe(404);
  });

  it("returns 404 when application belongs to another user", async () => {
    mockPrisma.jobApplication.findUnique.mockResolvedValue(
      createTestApplication({ userId: "user-2" })
    );

    const { POST } = await import("@/app/api/applications/[id]/interviews/route");

    const request = new Request("http://localhost:3000/api/applications/app-1/interviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "VIDEO",
        scheduledDate: "2024-06-20T14:00:00.000Z",
      }),
    });

    const response = await POST(request, { params: Promise.resolve({ id: "app-1" }) });
    expect(response.status).toBe(404);
  });
});

describe("PATCH /api/applications/[id]/interviews", () => {
  it("marks an interview as completed", async () => {
    const app = createTestApplication();
    mockPrisma.jobApplication.findUnique.mockResolvedValue(app);
    mockPrisma.interview.findUnique.mockResolvedValue(
      createTestInterview({ id: "interview-1", applicationId: "app-1" })
    );
    mockPrisma.interview.update.mockResolvedValue(
      createTestInterview({ completed: true })
    );

    const { PATCH } = await import("@/app/api/applications/[id]/interviews/route");

    const request = new Request("http://localhost:3000/api/applications/app-1/interviews", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: "interview-1", completed: true }),
    });

    const response = await PATCH(request, { params: Promise.resolve({ id: "app-1" }) });
    const { status } = await parseResponse(response);

    expect(status).toBe(200);
    expect(mockPrisma.interview.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: "interview-1" },
        data: expect.objectContaining({ completed: true }),
      })
    );
  });

  it("updates interview feedback", async () => {
    const app = createTestApplication();
    mockPrisma.jobApplication.findUnique.mockResolvedValue(app);
    mockPrisma.interview.findUnique.mockResolvedValue(
      createTestInterview({ id: "interview-1", applicationId: "app-1" })
    );
    mockPrisma.interview.update.mockResolvedValue(
      createTestInterview({ completed: true, feedback: "Great candidate" })
    );

    const { PATCH } = await import("@/app/api/applications/[id]/interviews/route");

    const request = new Request("http://localhost:3000/api/applications/app-1/interviews", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: "interview-1", completed: true, feedback: "Great candidate" }),
    });

    await PATCH(request, { params: Promise.resolve({ id: "app-1" }) });

    expect(mockPrisma.interview.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ feedback: "Great candidate" }),
      })
    );
  });
});

describe("POST /api/applications/[id]/follow-ups", () => {
  it("creates a follow-up for an owned application", async () => {
    const app = createTestApplication();
    mockPrisma.jobApplication.findUnique.mockResolvedValue(app);
    mockPrisma.followUp.create.mockResolvedValue(createTestFollowUp());

    const { POST } = await import("@/app/api/applications/[id]/follow-ups/route");

    const request = new Request("http://localhost:3000/api/applications/app-1/follow-ups", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "EMAIL",
        date: "2024-06-22T10:00:00.000Z",
        notes: "Following up on interview",
      }),
    });

    const response = await POST(request, { params: Promise.resolve({ id: "app-1" }) });
    const { status } = await parseResponse(response);

    expect(status).toBe(201);
    expect(mockPrisma.followUp.create).toHaveBeenCalledOnce();
  });

  it("returns 404 when application not found", async () => {
    mockPrisma.jobApplication.findUnique.mockResolvedValue(null);

    const { POST } = await import("@/app/api/applications/[id]/follow-ups/route");

    const request = new Request("http://localhost:3000/api/applications/nonexistent/follow-ups", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "EMAIL",
        date: "2024-06-22T10:00:00.000Z",
      }),
    });

    const response = await POST(request, { params: Promise.resolve({ id: "nonexistent" }) });
    expect(response.status).toBe(404);
  });
});

describe("PATCH /api/applications/[id]/follow-ups", () => {
  it("marks a follow-up as completed", async () => {
    const app = createTestApplication();
    mockPrisma.jobApplication.findUnique.mockResolvedValue(app);
    mockPrisma.followUp.findUnique.mockResolvedValue(
      createTestFollowUp({ id: "followup-1", applicationId: "app-1" })
    );
    mockPrisma.followUp.update.mockResolvedValue(createTestFollowUp({ completed: true }));

    const { PATCH } = await import("@/app/api/applications/[id]/follow-ups/route");

    const request = new Request("http://localhost:3000/api/applications/app-1/follow-ups", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: "followup-1", completed: true }),
    });

    const response = await PATCH(request, { params: Promise.resolve({ id: "app-1" }) });
    const { status } = await parseResponse(response);

    expect(status).toBe(200);
    expect(mockPrisma.followUp.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: "followup-1" },
        data: { completed: true },
      })
    );
  });
});
