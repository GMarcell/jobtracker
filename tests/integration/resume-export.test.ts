import { describe, it, expect, vi, beforeEach } from "vitest";
import { parseResponse } from "./setup";

beforeEach(() => {
  vi.clearAllMocks();
});

describe("POST /api/resume/export", () => {
  it("returns a docx file for valid markdown content", async () => {
    const { POST } = await import("@/app/api/resume/export/route");

    const request = new Request("http://localhost:3000/api/resume/export", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        content: "**John Doe**\njohn@email.com | +12345\n\n## Experience\n- Built stuff",
      }),
    });

    const response = await POST(request);

    expect(response.status).toBe(200);
    expect(response.headers.get("Content-Type")).toBe(
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    );
    expect(response.headers.get("Content-Disposition")).toContain(".docx");
  });

  it("returns 400 when content is missing", async () => {
    const { POST } = await import("@/app/api/resume/export/route");

    const request = new Request("http://localhost:3000/api/resume/export", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });

    const response = await POST(request);
    const { status, body } = await parseResponse(response);

    expect(status).toBe(400);
    expect(body.error).toContain("content");
  });

  it("returns 400 when content is not a string", async () => {
    const { POST } = await import("@/app/api/resume/export/route");

    const request = new Request("http://localhost:3000/api/resume/export", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: 123 }),
    });

    const response = await POST(request);
    const { status } = await parseResponse(response);
    expect(status).toBe(400);
  });

  it("uses the provided filename in the Content-Disposition header", async () => {
    const { POST } = await import("@/app/api/resume/export/route");

    const request = new Request("http://localhost:3000/api/resume/export", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        content: "**John Doe**",
        filename: "my-resume.docx",
      }),
    });

    const response = await POST(request);
    expect(response.headers.get("Content-Disposition")).toContain("my-resume.docx");
  });

  it("generates a valid docx binary response (non-empty)", async () => {
    const { POST } = await import("@/app/api/resume/export/route");

    const request = new Request("http://localhost:3000/api/resume/export", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        content: "**John Doe**\n\n## Experience\n- Worked hard",
      }),
    });

    const response = await POST(request);
    const buffer = await response.arrayBuffer();

    // DOCX files are ZIP archives that start with PK\x03\x04
    const header = new Uint8Array(buffer, 0, 4);
    expect(header).toEqual(new Uint8Array([0x50, 0x4b, 0x03, 0x04]));
    expect(buffer.byteLength).toBeGreaterThan(100);
  });
});
