import { describe, it, expect } from "vitest";
import { cn, formatDate, formatDateShort, formatDateRelative, statusColor, statusLabel } from "../utils";

describe("cn", () => {
  it("merges class names", () => {
    expect(cn("foo", "bar")).toBe("foo bar");
  });

  it("handles conditional classes", () => {
    expect(cn("base", false && "hidden", "visible")).toBe("base visible");
  });

  it("resolves tailwind conflicts", () => {
    expect(cn("px-4", "px-2")).toBe("px-2");
  });

  it("handles empty inputs", () => {
    expect(cn()).toBe("");
  });
});

describe("formatDate", () => {
  it("formats a date string", () => {
    const result = formatDate("2024-06-15");
    expect(result).toBe("Jun 15, 2024");
  });

  it("formats a Date object", () => {
    const result = formatDate(new Date("2024-06-15"));
    expect(result).toBe("Jun 15, 2024");
  });

  it("handles end of year", () => {
    const result = formatDate("2024-12-31");
    expect(result).toBe("Dec 31, 2024");
  });
});

describe("formatDateShort", () => {
  it("formats without year", () => {
    const result = formatDateShort("2024-06-15");
    expect(result).toBe("Jun 15");
  });
});

describe("formatDateRelative", () => {
  it('returns "Today" for today', () => {
    const result = formatDateRelative(new Date());
    expect(result).toBe("Today");
  });

  it('returns "Tomorrow" for tomorrow', () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const result = formatDateRelative(tomorrow);
    expect(result).toBe("Tomorrow");
  });

  it('returns "Yesterday" for yesterday', () => {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const result = formatDateRelative(yesterday);
    expect(result).toBe("Yesterday");
  });

  it('returns "In N days" for future dates', () => {
    const future = new Date();
    future.setDate(future.getDate() + 5);
    const result = formatDateRelative(future);
    expect(result).toBe("In 5 days");
  });

  it('returns "N days ago" for past dates', () => {
    const past = new Date();
    past.setDate(past.getDate() - 3);
    const result = formatDateRelative(past);
    expect(result).toBe("3 days ago");
  });

  it('returns "N days ago" for far past dates', () => {
    const far = new Date("2023-01-01");
    const result = formatDateRelative(far);
    expect(result).toMatch(/days ago/);
  });
});

describe("statusColor", () => {
  it("returns correct color for APPLIED", () => {
    expect(statusColor("APPLIED")).toContain("bg-blue-100");
  });

  it("returns correct color for REJECTED", () => {
    expect(statusColor("REJECTED")).toContain("bg-red-100");
  });

  it("returns correct color for ACCEPTED", () => {
    expect(statusColor("ACCEPTED")).toContain("bg-green-100");
  });

  it("returns default for unknown status", () => {
    expect(statusColor("UNKNOWN")).toBe("bg-muted text-muted-foreground");
  });

  it("returns correct color for GHOSTED", () => {
    expect(statusColor("GHOSTED")).toContain("bg-rose-100");
  });
});

describe("statusLabel", () => {
  it('converts SAVED to "SAVED" (uppercases first letter of each word)', () => {
    const result = statusLabel("SAVED");
    // \b\w matches the first letter 'S' which is already uppercase
    // so the result remains "SAVED"
    expect(result).toBe("SAVED");
  });

  it('converts PHONE_SCREEN with underscores replaced by spaces', () => {
    const result = statusLabel("PHONE_SCREEN");
    expect(result).toBe("PHONE SCREEN");
  });

  it('converts ONSITE_INTERVIEW with underscores replaced by spaces', () => {
    const result = statusLabel("ONSITE_INTERVIEW");
    expect(result).toBe("ONSITE INTERVIEW");
  });

  it('converts OFFER_RECEIVED with underscores replaced by spaces', () => {
    const result = statusLabel("OFFER_RECEIVED");
    expect(result).toBe("OFFER RECEIVED");
  });

  it('converts REJECTED to "REJECTED" (already uppercase)', () => {
    const result = statusLabel("REJECTED");
    expect(result).toBe("REJECTED");
  });
});
