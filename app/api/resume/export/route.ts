import { NextResponse } from "next/server";
import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  AlignmentType,
  BorderStyle,
  convertInchesToTwip,
} from "docx";
import { classifyLine, extractBoldSegments, RESUME_EXPORT_CONSTANTS } from "@/lib/resume-export";

// ─── Style constants ──────────────────────────────────────────────────────

const FONT = RESUME_EXPORT_CONSTANTS.FONT;
const BODY_SIZE = RESUME_EXPORT_CONSTANTS.BODY_SIZE;
const NAME_SIZE = RESUME_EXPORT_CONSTANTS.NAME_SIZE;
const HEADING_SIZE = RESUME_EXPORT_CONSTANTS.HEADING_SIZE;
const SUBHEADING_SIZE = RESUME_EXPORT_CONSTANTS.SUBHEADING_SIZE;
const MARGIN = convertInchesToTwip(0.75);

const COLORS = RESUME_EXPORT_CONSTANTS.COLORS;

function buildTextRuns(
  text: string,
  options: {
    size?: number;
    color?: string;
    bold?: boolean;
    italics?: boolean;
    font?: string;
  } = {}
): TextRun[] {
  const segments = extractBoldSegments(text);
  return segments.map(
    (seg) =>
      new TextRun({
        text: seg.text,
        size: options.size ?? BODY_SIZE,
        color: options.color ?? COLORS.body,
        bold: options.bold || seg.bold,
        italics: options.italics ?? false,
        font: options.font ?? FONT,
      })
  );
}

function buildNameParagraph(line: string): Paragraph {
  const name = line.replace(/\*\*/g, "").trim();
  return new Paragraph({
    children: [
      new TextRun({
        text: name,
        bold: true,
        size: NAME_SIZE,
        color: COLORS.name,
        font: FONT,
      }),
    ],
    alignment: AlignmentType.CENTER,
    spacing: { after: 60 },
  });
}

function buildContactParagraph(line: string): Paragraph {
  return new Paragraph({
    children: buildTextRuns(line, { size: 20, color: COLORS.muted }),
    alignment: AlignmentType.CENTER,
    spacing: { after: 200 },
  });
}

function buildHeading2(line: string): Paragraph {
  const title = line.replace(/^##\s+/, "").trim();
  return new Paragraph({
    children: [
      new TextRun({
        text: title.toUpperCase(),
        bold: true,
        size: HEADING_SIZE,
        color: COLORS.heading,
        font: FONT,
      }),
    ],
    spacing: { before: 240, after: 120 },
    border: {
      bottom: { style: BorderStyle.SINGLE, size: 6, color: COLORS.accent },
    },
  });
}

function buildHeading3(line: string): Paragraph {
  const content = line.replace(/^###\s+/, "").trim();
  // Split on | to separate company, title, dates
  const parts = content.split("|").map((s) => s.trim());

  const children: TextRun[] = [];

  if (parts.length >= 2) {
    // Company or role name in bold
    children.push(
      new TextRun({
        text: parts[0],
        bold: true,
        size: SUBHEADING_SIZE,
        color: COLORS.subheading,
        font: FONT,
      })
    );
    children.push(
      new TextRun({
        text: ` | ${parts[1]}`,
        size: SUBHEADING_SIZE,
        color: COLORS.subheading,
        font: FONT,
      })
    );
    if (parts.length >= 3) {
      children.push(
        new TextRun({
          text: ` | ${parts.slice(2).join(" | ")}`,
          size: 20,
          color: COLORS.muted,
          font: FONT,
          italics: true,
        })
      );
    }
  } else {
    children.push(
      new TextRun({
        text: content,
        bold: true,
        size: SUBHEADING_SIZE,
        color: COLORS.subheading,
        font: FONT,
      })
    );
  }

  return new Paragraph({
    children,
    spacing: { before: 160, after: 60 },
  });
}

function buildBulletParagraph(line: string): Paragraph {
  const text = line.replace(/^-\s+/, "").trim();
  return new Paragraph({
    children: buildTextRuns(text, { size: BODY_SIZE, color: COLORS.body }),
    spacing: { after: 40, before: 20 },
    indent: { left: convertInchesToTwip(0.25), hanging: convertInchesToTwip(0.15) },
    bullet: { level: 0 },
  });
}

function buildBodyParagraph(line: string): Paragraph {
  const trimmed = line.trim();
  return new Paragraph({
    children: buildTextRuns(trimmed, { size: BODY_SIZE, color: COLORS.body }),
    spacing: { after: 80 },
  });
}

function buildEmptyParagraph(): Paragraph {
  return new Paragraph({ spacing: { after: 60 }, children: [] });
}

function buildSeparator(): Paragraph {
  return new Paragraph({
    children: [
      new TextRun({
        text: "─────────────────────────────────",
        size: 16,
        color: COLORS.muted,
        font: FONT,
      }),
    ],
    alignment: AlignmentType.CENTER,
    spacing: { before: 120, after: 120 },
  });
}

function buildBoldBodyParagraph(line: string): Paragraph {
  const trimmed = line.trim();
  return new Paragraph({
    children: buildTextRuns(trimmed, { size: BODY_SIZE, color: COLORS.body, bold: true }),
    spacing: { after: 80 },
  });
}

// ─── Main converter ────────────────────────────────────────────────────────

function markdownToDocx(markdown: string): Paragraph[] {
  const lines = markdown.split("\n");
  const paragraphs: Paragraph[] = [];

  for (const line of lines) {
    const type = classifyLine(line);

    switch (type) {
      case "name":
        paragraphs.push(buildNameParagraph(line));
        break;
      case "contact":
        paragraphs.push(buildContactParagraph(line));
        break;
      case "heading2":
        paragraphs.push(buildHeading2(line));
        break;
      case "heading3":
        paragraphs.push(buildHeading3(line));
        break;
      case "bullet":
        paragraphs.push(buildBulletParagraph(line));
        break;
      case "empty":
        paragraphs.push(buildEmptyParagraph());
        break;
      case "separator":
        paragraphs.push(buildSeparator());
        break;
      case "bold_body":
        paragraphs.push(buildBoldBodyParagraph(line));
        break;
      case "body":
      default:
        paragraphs.push(buildBodyParagraph(line));
        break;
    }
  }

  return paragraphs;
}

// ─── POST handler ──────────────────────────────────────────────────────────

export async function POST(request: Request) {
  try {
    const { content, filename = "resume.docx" } = await request.json();

    if (!content || typeof content !== "string" || content.length > 100000) {
      return NextResponse.json(
        { error: "Resume content is required and must be under 100KB" },
        { status: 400 }
      );
    }

    // Sanitize filename
    const safeFilename = (filename || "resume.docx")
      .replace(/[^a-zA-Z0-9._-]/g, "_")
      .replace(/\.\./g, ".");

    const paragraphs = markdownToDocx(content);

    const doc = new Document({
      creator: "JobTracker",
      title: "ATS-Optimized Resume",
      description: "Generated by JobTracker - AI-powered resume tailoring",
      styles: {
        default: {
          document: {
            run: {
              font: FONT,
              size: BODY_SIZE,
              color: COLORS.body,
            },
            paragraph: {
              spacing: { after: 80, line: 276 }, // 1.15 line spacing
            },
          },
        },
      },
      sections: [
        {
          properties: {
            page: {
              margin: {
                top: MARGIN,
                bottom: MARGIN,
                left: MARGIN,
                right: MARGIN,
              },
            },
          },
          children: paragraphs,
        },
      ],
    });

    const buffer = await Packer.toBuffer(doc);
    // Convert Buffer to a plain Uint8Array that satisfies BodyInit type constraints
    const uint8 = new Uint8Array(buffer);

    return new NextResponse(uint8 as unknown as BodyInit, {
      status: 200,
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "Content-Disposition": `attachment; filename="${safeFilename}"`,
      },
    });
  } catch (error) {
    console.error("Export error:", error);
    return NextResponse.json(
      { error: "Failed to generate document" },
      { status: 500 }
    );
  }
}
