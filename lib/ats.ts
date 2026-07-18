/** Extract important keywords and phrases from a job description */
export function extractKeywords(jd: string): {
  hardSkills: string[];
  softSkills: string[];
  tools: string[];
  certifications: string[];
  industryTerms: string[];
} {
  // Common hard-skill / tool indicators (uppercase or camelCase tokens)
  const wordList = jd.split(/[\s,;.()\[\]{}<>!?@#$%^&*+=|\\\/:~`"'\n\r]+/).filter(Boolean);

  const upperCaseTokens = new Set<string>();
  const allTokens = new Set<string>();

  for (const w of wordList) {
    const clean = w.replace(/^[^a-zA-Z0-9]+|[^a-zA-Z0-9]+$/g, "");
    if (clean.length < 2) continue;
    allTokens.add(clean);
    // Track proper nouns / acronyms (AWS, React, TypeScript …)
    if (/^[A-Z]/.test(clean) && !/^(The|A|An|For|And|Or|But|In|On|At|To|With|By|Our|Your|Their|This|That|These|Those)$/.test(clean)) {
      upperCaseTokens.add(clean);
    }
  }

  // Phrases (2-3 word n-grams that look like named concepts)
  const words = jd.split(/[\s]+/).filter(w => /[a-zA-Z]/.test(w));
  const phrases = new Set<string>();
  for (let i = 0; i < words.length - 1; i++) {
    const bigram = (words[i] + " " + words[i + 1]).replace(/[^a-zA-Z0-9\s-]/g, "").trim();
    if (bigram.split(/\s+/).length === 2 && /[a-z]/.test(bigram)) {
      phrases.add(bigram);
    }
  }

  // Deduplicate & return sorted by length (longer = more specific)
  const sorted = [...new Set([...upperCaseTokens, ...phrases])].sort((a, b) => b.length - a.length);

  return {
    hardSkills: sorted.filter(t => !/^[a-z]/.test(t) && t.length > 1),
    softSkills: [],
    tools: sorted.filter(t => /^[A-Z][a-z]/.test(t) || /^[A-Z]{2,}$/.test(t)),
    certifications: [],
    industryTerms: [],
  };
}

// ─── ATS Compliance Analyzer ─────────────────────────────────────────────────

export function analyzeATS(resumeContent: string, jobDescription: string) {
  const sections = [
    "PROFESSIONAL SUMMARY", "SUMMARY", "EXPERIENCE", "WORK EXPERIENCE",
    "EMPLOYMENT HISTORY", "EDUCATION", "SKILLS", "TECHNICAL SKILLS",
    "CORE COMPETENCIES", "PROJECTS", "CERTIFICATIONS", "LANGUAGES",
  ];

  const foundSections = sections.filter(s =>
    new RegExp(`^#+\\s*${s}\\s*$`, "im").test(resumeContent)
  );

  const issues: string[] = [];
  const passed: string[] = [];

  // 1. Section headers
  if (foundSections.length >= 3) {
    passed.push("Uses standard section headers (Experience, Education, Skills)");
  } else {
    issues.push("Add standard section headers: Work Experience, Education, Skills");
  }

  // 2. Keyword density from JD
  const jdWords = new Set(
    jobDescription
      .toLowerCase()
      .split(/[^a-zA-Z]+/)
      .filter(w => w.length > 3 && !["with", "this", "that", "have", "from", "your", "will", "work", "team", "role", "about", "other", "also", "more", "than", "been", "what", "their", "them"].includes(w))
  );
  const resumeLower = resumeContent.toLowerCase();
  let keywordHits = 0;
  for (const word of jdWords) {
    if (resumeLower.includes(word)) keywordHits++;
  }
  const keywordScore = jdWords.size > 0 ? Math.round((keywordHits / jdWords.size) * 100) : 0;
  if (keywordScore >= 60) {
    passed.push(`Strong keyword match (${keywordScore}% of JD terms found)`);
  } else if (keywordScore >= 30) {
    passed.push(`Moderate keyword match (${keywordScore}% of JD terms found)`);
    issues.push("Incorporate more job-description keywords into bullet points");
  } else {
    issues.push(`Low keyword density (only ${keywordScore}% match) — weave in more JD terms`);
  }

  // 3. Quantified achievements
  const hasPercentages = /\d+%/.test(resumeContent);
  const hasDollar = /\$[\d,]+/.test(resumeContent);
  const hasNumbers = /\d+/.test(resumeContent);
  if (hasPercentages && (hasDollar || hasNumbers)) {
    passed.push("Includes quantified achievements (%, $, metrics)");
  } else {
    issues.push("Add quantified results — use percentages, dollar amounts, or metrics");
  }

  // 4. Single-column layout check (crude proxy: no tabular patterns)
  if (!/[|]\s*[A-Za-z]/.test(resumeContent)) {
    passed.push("Single-column layout — easy for ATS to parse");
  } else {
    issues.push("Avoid table/column layouts — they confuse ATS parsers");
  }

  // 5. Contact info in body (not just header/footer)
  if (/[@]/.test(resumeContent) || /\+\d/.test(resumeContent) || /linkedin\.com/i.test(resumeContent)) {
    passed.push("Contact information present in main body");
  } else {
    issues.push("Ensure email/phone/LinkedIn are in the body, not headers/footers");
  }

  // 6. File format note
  passed.push("Export as .docx or text-based PDF (not scanned/image)");

  return {
    score: Math.max(0, Math.min(100, 100 - issues.length * 14 + passed.length * 5)),
    issues,
    passed,
    foundSections,
    keywordScore,
    suggestions: [
      ...issues,
      "Use standard fonts (Calibri, Arial, Georgia)",
      "Avoid icons, graphics, and text boxes",
      "Run the Plain Text Test: copy your resume into Notepad — if it reads logically, the ATS will parse it correctly",
      "Keep to 1-2 pages based on experience level",
    ],
  };
}
