import { describe, it, expect, vi, beforeEach } from "vitest";
import { mockPrisma, parseResponse } from "./setup";

// The signup route imports prisma, auth, bcrypt — all of which are mocked
// in the setup file via vi.mock calls.

beforeEach(() => {
  vi.clearAllMocks();
});

describe("POST /api/auth/signup", () => {
  it("creates a new user when valid data is provided", async () => {
    // Arrange: mock prisma to return no existing user, then accept the create
    mockPrisma.user.findUnique.mockResolvedValue(null);
    mockPrisma.user.create.mockResolvedValue({
      id: "new-user-1",
      name: "John Doe",
      email: "john@example.com",
      password: "hashed-password",
      createdAt: new Date().toISOString(),
    });

    // Dynamic import so mocks are in place before module evaluation
    const { POST } = await import("@/app/api/auth/signup/route");

    const request = new Request("http://localhost:3000/api/auth/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "John Doe",
        email: "john@example.com",
        password: "password123",
      }),
    });

    const response = await POST(request);
    const { status, body } = await parseResponse(response);

    expect(status).toBe(201);
    expect(body).toEqual({ success: true });
    expect(mockPrisma.user.findUnique).toHaveBeenCalledWith({
      where: { email: "john@example.com" },
    });
    expect(mockPrisma.user.create).toHaveBeenCalled();
  });

  it("returns 400 when name is missing", async () => {
    const { POST } = await import("@/app/api/auth/signup/route");

    const request = new Request("http://localhost:3000/api/auth/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "john@example.com",
        password: "password123",
      }),
    });

    const response = await POST(request);
    const { status } = await parseResponse(response);

    expect(status).toBe(400);
  });

  it("returns 400 when name is empty string", async () => {
    const { POST } = await import("@/app/api/auth/signup/route");

    const request = new Request("http://localhost:3000/api/auth/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "",
        email: "john@example.com",
        password: "password123",
      }),
    });

    const response = await POST(request);
    const { status, body } = await parseResponse(response);

    expect(status).toBe(400);
    expect(body.error).toContain("Name");
  });

  it("returns 400 when email is invalid", async () => {
    const { POST } = await import("@/app/api/auth/signup/route");

    const request = new Request("http://localhost:3000/api/auth/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "John",
        email: "not-an-email",
        password: "password123",
      }),
    });

    const response = await POST(request);
    const { status, body } = await parseResponse(response);

    expect(status).toBe(400);
    expect(body.error).toContain("email");
  });

  it("returns 400 when password is too short", async () => {
    const { POST } = await import("@/app/api/auth/signup/route");

    const request = new Request("http://localhost:3000/api/auth/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "John",
        email: "john@example.com",
        password: "12345",
      }),
    });

    const response = await POST(request);
    const { status, body } = await parseResponse(response);

    expect(status).toBe(400);
    expect(body.error).toContain("8 characters");
  });

  it("returns 409 when email already exists", async () => {
    mockPrisma.user.findUnique.mockResolvedValue({
      id: "existing-user",
      email: "john@example.com",
    });

    const { POST } = await import("@/app/api/auth/signup/route");

    const request = new Request("http://localhost:3000/api/auth/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "John",
        email: "john@example.com",
        password: "password123",
      }),
    });

    const response = await POST(request);
    const { status, body } = await parseResponse(response);

    expect(status).toBe(409);
    expect(body.error).toContain("already exists");
  });

  it("returns 500 when an unexpected error occurs", async () => {
    mockPrisma.user.findUnique.mockRejectedValue(new Error("DB connection failed"));

    const { POST } = await import("@/app/api/auth/signup/route");

    const request = new Request("http://localhost:3000/api/auth/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "John",
        email: "john@example.com",
        password: "password123",
      }),
    });

    const response = await POST(request);
    const { status, body } = await parseResponse(response);

    expect(status).toBe(500);
    expect(body.error).toBeDefined();
  });
});
