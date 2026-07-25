import { describe, it, expect, vi, beforeEach } from "vitest";
import { mockPrisma, parseResponse, createTestApplication, createTestInterview, createTestFollowUp, createTestResume } from "./setup";

beforeEach(() => {
  vi.clearAllMocks();
});

describe("POST /api/applications", () => {
  it("creates a new application with valid data", async () => {
    const testApp = createTestApplication();
    mockPrisma.jobApplication.create.mockResolvedValue(testApp);

    const { POST } = await import("@/app/api/applications/route");

    const request = new Request("http://localhost:3000/api/applications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        company: "Google",
        role: "Software Engineer",
        location: "Mountain View, CA",
      }),
    });

    const response = await POST(request);
    const { status, body } = await parseResponse(response);

    expect(status).toBe(201);
    expect(body.company).toBe("Google");
    expect(body.role).toBe("Software Engineer");
    expect(mockPrisma.jobApplication.create).toHaveBeenCalledOnce();
  });

  it("returns 400 when company is missing", async () => {
    const { POST } = await import("@/app/api/applications/route");

    const request = new Request("http://localhost:3000/api/applications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        role: "Software Engineer",
      }),
    });

    const response = await POST(request);
    const { status } = await parseResponse(response);

    expect(status).toBe(400);
  });

  it("returns 400 when company is empty string", async () => {
    const { POST } = await import("@/app/api/applications/route");

    const request = new Request("http://localhost:3000/api/applications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        company: "",
        role: "Engineer",
      }),
    });

    const response = await POST(request);
    const { status, body } = await parseResponse(response);

    expect(status).toBe(400);
    expect(body.error).toContain("Company");
  });

  it("returns 400 when role is missing", async () => {
    const { POST } = await import("@/app/api/applications/route");

    const request = new Request("http://localhost:3000/api/applications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        company: "Google",
      }),
    });

    const response = await POST(request);
    const { status } = await parseResponse(response);

    expect(status).toBe(400);
  });

  it("returns 400 when role is empty string", async () => {
    const { POST } = await import("@/app/api/applications/route");

    const request = new Request("http://localhost:3000/api/applications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        company: "Google",
        role: "",
      }),
    });

    const response = await POST(request);
    const { status, body } = await parseResponse(response);

    expect(status).toBe(400);
    expect(body.error).toContain("Role");
  });

  it("returns 500 on unexpected error", async () => {
    mockPrisma.jobApplication.create.mockRejectedValue(new Error("DB error"));

    const { POST } = await import("@/app/api/applications/route");

    const request = new Request("http://localhost:3000/api/applications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        company: "Google",
        role: "Engineer",
      }),
    });

    const response = await POST(request);
    expect(response.status).toBe(500);
  });

  it("defaults status to SAVED when not provided", async () => {
    mockPrisma.jobApplication.create.mockImplementation(({ data }: any) =>
      Promise.resolve(createTestApplication({ status: data.status }))
    );

    const { POST } = await import("@/app/api/applications/route");

    const request = new Request("http://localhost:3000/api/applications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        company: "Google",
        role: "Engineer",
      }),
    });

    const response = await POST(request);
    const { body } = await parseResponse(response);
    expect(body.status).toBe("SAVED");
  });
});

describe("GET /api/applications", () => {
  it("returns all applications for the current user", async () => {
    const apps = [createTestApplication(), createTestApplication({ id: "app-2", company: "Meta" })];
    mockPrisma.jobApplication.findMany.mockResolvedValue(apps);
    mockPrisma.jobApplication.count.mockResolvedValue(2);

    const { GET } = await import("@/app/api/applications/route");

    const request = new Request("http://localhost:3000/api/applications");
    const response = await GET(request);
    const { status, body } = await parseResponse(response);

    expect(status).toBe(200);
    expect(body.applications).toHaveLength(2);
    expect(body.total).toBe(2);
  });

  it("filters by status when provided", async () => {
    mockPrisma.jobApplication.findMany.mockResolvedValue([]);

    const { GET } = await import("@/app/api/applications/route");

    const request = new Request("http://localhost:3000/api/applications?status=APPLIED");
    await GET(request);

    expect(mockPrisma.jobApplication.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({ status: "APPLIED" }),
      })
    );
  });

  it("searches by company/role/location", async () => {
    const apps = [createTestApplication()];
    mockPrisma.jobApplication.findMany.mockResolvedValue(apps);
    mockPrisma.jobApplication.count.mockResolvedValue(1);

    const { GET } = await import("@/app/api/applications/route");

    const request = new Request("http://localhost:3000/api/applications?search=Google");
    const response = await GET(request);
    const { body } = await parseResponse(response);

    expect(body.applications).toHaveLength(1);
    expect(body.applications[0].company).toBe("Google");
  });

  it("returns empty array when search matches nothing", async () => {
    mockPrisma.jobApplication.findMany.mockResolvedValue([]);
    mockPrisma.jobApplication.count.mockResolvedValue(0);

    const { GET } = await import("@/app/api/applications/route");

    const request = new Request("http://localhost:3000/api/applications?search=Nonexistent");
    const response = await GET(request);
    const { body } = await parseResponse(response);

    expect(body.applications).toHaveLength(0);
  });
});

describe("PATCH /api/applications/[id]", () => {
  it("updates allowed fields on the application", async () => {
    const existingApp = createTestApplication();
    mockPrisma.jobApplication.findUnique.mockResolvedValue(existingApp);
    mockPrisma.jobApplication.update.mockResolvedValue({
      ...existingApp,
      company: "Alphabet",
    });

    const { PATCH } = await import("@/app/api/applications/[id]/route");

    const request = new Request("http://localhost:3000/api/applications/app-1", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ company: "Alphabet" }),
    });

    const response = await PATCH(request, { params: Promise.resolve({ id: "app-1" }) });
    const { status, body } = await parseResponse(response);

    expect(status).toBe(200);
    expect(body.company).toBe("Alphabet");
  });

  it("returns 404 when application is not found", async () => {
    mockPrisma.jobApplication.findUnique.mockResolvedValue(null);

    const { PATCH } = await import("@/app/api/applications/[id]/route");

    const request = new Request("http://localhost:3000/api/applications/nonexistent", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ company: "Alphabet" }),
    });

    const response = await PATCH(request, { params: Promise.resolve({ id: "nonexistent" }) });
    const { status, body } = await parseResponse(response);

    expect(status).toBe(404);
    expect(body.error).toContain("not found");
  });

  it("returns 404 when application belongs to another user", async () => {
    const otherApp = createTestApplication({ userId: "user-2" });
    mockPrisma.jobApplication.findUnique.mockResolvedValue(otherApp);

    const { PATCH } = await import("@/app/api/applications/[id]/route");

    const request = new Request("http://localhost:3000/api/applications/app-1", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ company: "Alphabet" }),
    });

    const response = await PATCH(request, { params: Promise.resolve({ id: "app-1" }) });
    expect(response.status).toBe(404);
  });

  it("converts appliedDate string to Date object", async () => {
    const existingApp = createTestApplication();
    mockPrisma.jobApplication.findUnique.mockResolvedValue(existingApp);
    mockPrisma.jobApplication.update.mockResolvedValue(existingApp);

    const { PATCH } = await import("@/app/api/applications/[id]/route");

    const request = new Request("http://localhost:3000/api/applications/app-1", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ appliedDate: "2024-07-01" }),
    });

    await PATCH(request, { params: Promise.resolve({ id: "app-1" }) });

    expect(mockPrisma.jobApplication.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          appliedDate: expect.any(Date),
        }),
      })
    );
  });
});

describe("DELETE /api/applications/[id]", () => {
  it("deletes an application that belongs to the user", async () => {
    const existingApp = createTestApplication();
    mockPrisma.jobApplication.findUnique.mockResolvedValue(existingApp);
    mockPrisma.jobApplication.delete.mockResolvedValue(existingApp);

    const { DELETE } = await import("@/app/api/applications/[id]/route");

    const request = new Request("http://localhost:3000/api/applications/app-1", {
      method: "DELETE",
    });

    const response = await DELETE(request, { params: Promise.resolve({ id: "app-1" }) });
    const { status, body } = await parseResponse(response);

    expect(status).toBe(200);
    expect(body.success).toBe(true);
  });

  it("returns 404 when application not found", async () => {
    mockPrisma.jobApplication.findUnique.mockResolvedValue(null);

    const { DELETE } = await import("@/app/api/applications/[id]/route");

    const request = new Request("http://localhost:3000/api/applications/nonexistent", {
      method: "DELETE",
    });

    const response = await DELETE(request, { params: Promise.resolve({ id: "nonexistent" }) });
    expect(response.status).toBe(404);
  });

  it("returns 404 when application belongs to another user", async () => {
    const otherApp = createTestApplication({ userId: "user-2" });
    mockPrisma.jobApplication.findUnique.mockResolvedValue(otherApp);

    const { DELETE } = await import("@/app/api/applications/[id]/route");

    const request = new Request("http://localhost:3000/api/applications/app-1", {
      method: "DELETE",
    });

    const response = await DELETE(request, { params: Promise.resolve({ id: "app-1" }) });
    expect(response.status).toBe(404);
  });
});

describe("GET /api/applications/[id]", () => {
  it("returns the application with full details", async () => {
    const detailApp = createTestApplication({
      interviews: [createTestInterview()],
      followUps: [createTestFollowUp()],
      resume: createTestResume(),
    });
    mockPrisma.jobApplication.findUnique.mockResolvedValue(detailApp);

    const { GET } = await import("@/app/api/applications/[id]/route");

    const request = new Request("http://localhost:3000/api/applications/app-1");
    const response = await GET(request, { params: Promise.resolve({ id: "app-1" }) });
    const { status, body } = await parseResponse(response);

    expect(status).toBe(200);
    expect(body.company).toBe("Google");
    expect(body.interviews).toHaveLength(1);
    expect(body.followUps).toHaveLength(1);
    expect(body.resume).toBeDefined();
  });

  it("returns 404 for another user's application", async () => {
    mockPrisma.jobApplication.findUnique.mockResolvedValue(
      createTestApplication({ userId: "user-2" })
    );

    const { GET } = await import("@/app/api/applications/[id]/route");

    const request = new Request("http://localhost:3000/api/applications/app-1");
    const response = await GET(request, { params: Promise.resolve({ id: "app-1" }) });
    expect(response.status).toBe(404);
  });
});


