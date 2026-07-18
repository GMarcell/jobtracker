import { describe, it, expect } from "vitest";
import { classifyLine, extractBoldSegments } from "../resume-export";

describe("classifyLine", () => {
  it('classifies "name" for **Bold Name** on its own line', () => {
    expect(classifyLine("**John Doe**")).toBe("name");
  });

  it('classifies "name" with trailing whitespace', () => {
    expect(classifyLine("  **Jane Smith**  ")).toBe("name");
  });

  it('classifies "heading2" for ## sections', () => {
    expect(classifyLine("## Experience")).toBe("heading2");
    expect(classifyLine("## Professional Summary")).toBe("heading2");
    expect(classifyLine("## Skills")).toBe("heading2");
  });

  it('classifies "heading3" for ### sub-sections', () => {
    expect(classifyLine("### Google | Senior Engineer | Jan 2020 — Present")).toBe("heading3");
    expect(classifyLine("### MIT | B.S. Computer Science")).toBe("heading3");
  });

  it('classifies "bullet" for - items', () => {
    expect(classifyLine("- Led development of a new feature")).toBe("bullet");
    expect(classifyLine("- Reduced latency by 40%")).toBe("bullet");
  });

  it('classifies "empty" for blank lines', () => {
    expect(classifyLine("")).toBe("empty");
    expect(classifyLine("   ")).toBe("empty");
  });

  it('classifies "separator" for ---', () => {
    expect(classifyLine("---")).toBe("separator");
    expect(classifyLine("---   ")).toBe("separator");
  });

  it('classifies "contact" for lines with email', () => {
    expect(classifyLine("john@email.com")).toBe("contact");
  });

  it('classifies "contact" for lines with LinkedIn', () => {
    expect(classifyLine("linkedin.com/in/john")).toBe("contact");
  });

  it('classifies "contact" for lines with phone', () => {
    expect(classifyLine("+1234567890")).toBe("contact");
  });

  it('classifies "contact" for pipe-delimited contact info', () => {
    expect(classifyLine("john@email.com | +1234567890 | linkedin.com/in/john")).toBe("contact");
  });

  it('classifies "body" for regular text lines', () => {
    expect(classifyLine("Experienced engineer with 8 years of experience")).toBe("body");
  });

  it('classifies "bold_body" for **text** mixed with other text', () => {
    expect(classifyLine("**bold** and not bold")).toBe("bold_body");
  });

  it('prefers "name" over "bold_body" when the whole line is bold', () => {
    expect(classifyLine("**Full Name**")).toBe("name");
  });
});

describe("extractBoldSegments", () => {
  it("extracts a single bold segment", () => {
    const result = extractBoldSegments("Hello **world**");
    expect(result).toEqual([
      { text: "Hello ", bold: false },
      { text: "world", bold: true },
    ]);
  });

  it("extracts multiple bold segments", () => {
    const result = extractBoldSegments("**First** and **Second**");
    expect(result).toEqual([
      { text: "First", bold: true },
      { text: " and ", bold: false },
      { text: "Second", bold: true },
    ]);
  });

  it("returns single non-bold segment when no bold", () => {
    const result = extractBoldSegments("plain text");
    expect(result).toEqual([{ text: "plain text", bold: false }]);
  });

  it("handles bold at the start of text", () => {
    const result = extractBoldSegments("**bold start** and then text");
    expect(result).toEqual([
      { text: "bold start", bold: true },
      { text: " and then text", bold: false },
    ]);
  });

  it("handles bold at the end of text", () => {
    const result = extractBoldSegments("text and **bold end**");
    expect(result).toEqual([
      { text: "text and ", bold: false },
      { text: "bold end", bold: true },
    ]);
  });

  it("handles entirely bold text", () => {
    const result = extractBoldSegments("**just bold**");
    expect(result).toEqual([{ text: "just bold", bold: true }]);
  });

  it("returns empty array for empty string wrapped as non-bold", () => {
    const result = extractBoldSegments("");
    expect(result).toEqual([{ text: "", bold: false }]);
  });

  it("handles nested asterisks gracefully", () => {
    const result = extractBoldSegments("**bold ** still bold**");
    // Match returns earliest match: "bold "
    expect(result[0].bold).toBe(true);
    expect(result[0].text).toBe("bold ");
  });
});
