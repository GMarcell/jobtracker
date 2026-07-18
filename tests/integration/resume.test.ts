import { describe, it, expect, vi, beforeEach } from "vitest";
import { mockPrisma, parseResponse, createTestApplication, createTestResume } from "./setup";

beforeEach(() => {
  vi.clearAllMocks();
});

describe("POST /api/resume", () => {
  it("creates a new resume", async () => {
    mockPrisma.resume.create.mockResolvedValue(createTestResume());

    const { POST } = await import("@/app/api/resume/route");

    const request = new Request("http://localhost:3000/api/resume", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "My Resume",
        content: "## Experience\n### Google\n- Did stuff",
        skills: ["TypeScript", "React"],
      }),
    });

    const response = await POST(request);
    const { status, body } = await parseResponse(response);

    expect(status).toBe(201);
    expect(body.name).toBe("My Resume");
    expect(mockPrisma.resume.create).toHaveBeenCalledOnce();
  });

  it("defaults name to 'My Resume' when not provided", async () => {
    mockPrisma.resume.create.mockImplementation(({ data }: any) =>
      Promise.resolve(createTestResume({ name: data.name }))
    );

    const { POST } = await import("@/app/api/resume/route");

    const request = new Request("http://localhost:3000/api/resume", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        content: "## Experience",
      }),
    });

    const response = await POST(request);
    const { body } = await parseResponse(response);

    expect(body.name).toBe("My Resume");
  });
});

describe("GET /api/resume", () => {
  it("returns all resumes for the current user", async () => {
    const resumes = [
      createTestResume(),
      createTestResume({ id: "resume-2", name: "Second Resume" }),
    ];
    mockPrisma.resume.findMany.mockResolvedValue(resumes);

    const { GET } = await import("@/app/api/resume/route");

    const request = new Request("http://localhost:3000/api/resume");
    const response = await GET(request);
    const { status, body } = await parseResponse(response);

    expect(status).toBe(200);
    expect(body).toHaveLength(2);
    expect(mockPrisma.resume.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { userId: "user-1" },
      })
    );
  });

  it("returns empty array when no resumes exist", async () => {
    mockPrisma.resume.findMany.mockResolvedValue([]);

    const { GET } = await import("@/app/api/resume/route");

    const request = new Request("http://localhost:3000/api/resume");
    const response = await GET(request);
    const { body } = await parseResponse(response);

    expect(body).toEqual([]);
  });
});

describe("PATCH /api/resume", () => {
  it("updates an owned resume", async () => {
    const existingResume = createTestResume();
    mockPrisma.resume.findUnique.mockResolvedValue(existingResume);
    mockPrisma.resume.update.mockResolvedValue({
      ...existingResume,
      name: "Updated Resume",
    });

    const { PATCH } = await import("@/app/api/resume/route");

    const request = new Request("http://localhost:3000/api/resume", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: "resume-1",
        name: "Updated Resume",
        content: "## Updated content",
        skills: ["Go", "Rust"],
      }),
    });

    const response = await PATCH(request);
    const { status, body } = await parseResponse(response);

    expect(status).toBe(200);
    expect(body.name).toBe("Updated Resume");
  });

  it("returns 404 when resume not found", async () => {
    mockPrisma.resume.findUnique.mockResolvedValue(null);

    const { PATCH } = await import("@/app/api/resume/route");

    const request = new Request("http://localhost:3000/api/resume", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: "nonexistent", name: "Updated" }),
    });

    const response = await PATCH(request);
    expect(response.status).toBe(404);
  });

  it("returns 404 when resume belongs to another user", async () => {
    mockPrisma.resume.findUnique.mockResolvedValue(
      createTestResume({ userId: "user-2" })
    );

    const { PATCH } = await import("@/app/api/resume/route");

    const request = new Request("http://localhost:3000/api/resume", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: "resume-1", name: "Updated" }),
    });

    const response = await PATCH(request);
    expect(response.status).toBe(404);
  });
});

describe("DELETE /api/resume", () => {
  it("deletes an owned resume", async () => {
    const existingResume = createTestResume();
    mockPrisma.resume.findUnique.mockResolvedValue(existingResume);
    mockPrisma.resume.delete.mockResolvedValue(existingResume);

    const { DELETE } = await import("@/app/api/resume/route");

    const request = new Request("http://localhost:3000/api/resume?id=resume-1", {
      method: "DELETE",
    });

    const response = await DELETE(request);
    const { status, body } = await parseResponse(response);

    expect(status).toBe(200);
    expect(body.success).toBe(true);
  });

  it("returns 400 when no id is provided", async () => {
    const { DELETE } = await import("@/app/api/resume/route");

    const request = new Request("http://localhost:3000/api/resume", {
      method: "DELETE",
    });

    const response = await DELETE(request);
    const { status } = await parseResponse(response);
    expect(status).toBe(400);
  });

  it("returns 404 when resume not found", async () => {
    mockPrisma.resume.findUnique.mockResolvedValue(null);

    const { DELETE } = await import("@/app/api/resume/route");

    const request = new Request("http://localhost:3000/api/resume?id=nonexistent", {
      method: "DELETE",
    });

    const response = await DELETE(request);
    expect(response.status).toBe(404);
  });
});
