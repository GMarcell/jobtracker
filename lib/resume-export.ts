export type LineType =
  | "name"           // **Bold Name**
  | "contact"        // Phone | Email | ...
  | "heading2"       // ## Section Title
  | "heading3"       // ### Job Title | Company | Dates
  | "bullet"         // - Achievement text
  | "empty"          // blank line
  | "body"           // any other text
  | "separator"      // ---
  | "bold_body";     // **text** (bold inline)

export function classifyLine(line: string): LineType {
  const trimmed = line.trim();
  if (!trimmed) return "empty";
  if (/^---+\s*$/.test(trimmed)) return "separator";
  if (/^\*\*.+\*\*\s*$/.test(trimmed) && !trimmed.includes("\n")) return "name";
  if (/^##\s+.+/.test(trimmed)) return "heading2";
  if (/^###\s+.+/.test(trimmed)) return "heading3";
  if (/^-\s+.+/.test(trimmed)) return "bullet";
  if (/^\*\*.+\*\*/.test(trimmed)) return "bold_body";
  // Contact lines: contain | or email or phone or linkedin
  if (/[@|]/.test(trimmed) || /linkedin\.com/i.test(trimmed) || /^\+\d/.test(trimmed)) return "contact";
  return "body";
}

export function extractBoldSegments(text: string): { text: string; bold: boolean }[] {
  const segments: { text: string; bold: boolean }[] = [];
  const regex = /\*\*(.+?)\*\*/g;
  let lastIndex = 0;
  let match;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      segments.push({ text: text.slice(lastIndex, match.index), bold: false });
    }
    segments.push({ text: match[1], bold: true });
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < text.length) {
    segments.push({ text: text.slice(lastIndex), bold: false });
  }

  return segments.length > 0 ? segments : [{ text, bold: false }];
}

export const RESUME_EXPORT_CONSTANTS = {
  FONT: "Calibri",
  BODY_SIZE: 22,
  NAME_SIZE: 32,
  HEADING_SIZE: 26,
  SUBHEADING_SIZE: 24,
  COLORS: {
    name: "1a1a1a",
    heading: "2d2d2d",
    subheading: "404040",
    body: "333333",
    muted: "666666",
    accent: "1a6f3b",
  },
} as const;
