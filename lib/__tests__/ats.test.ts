import { describe, it, expect } from "vitest";
import { extractKeywords, analyzeATS } from "../ats";

describe("extractKeywords", () => {
  it("extracts uppercase tokens (technologies, acronyms)", () => {
    const jd = "We need experience with React, TypeScript, AWS, and Node.js";
    const result = extractKeywords(jd);
    expect(result.tools).toContain("React");
    expect(result.tools).toContain("TypeScript");
    expect(result.tools).toContain("AWS");
    expect(result.hardSkills).toContain("React");
  });

  it("extracts phrases from the job description", () => {
    const jd = "Experience with machine learning and agile development";
    const result = extractKeywords(jd);
    expect(result.hardSkills.length).toBeGreaterThan(0);
  });

  it("handles empty input", () => {
    const result = extractKeywords("");
    expect(result.hardSkills).toEqual([]);
    expect(result.tools).toEqual([]);
    expect(result.softSkills).toEqual([]);
  });

  it("skips common English words", () => {
    const jd = "The A An For And Or But In On At";
    const result = extractKeywords(jd);
    expect(result.hardSkills).not.toContain("The");
    expect(result.hardSkills).not.toContain("And");
  });

  it("extracts keywords from a realistic JD", () => {
    const jd = `
      We are looking for a Senior Frontend Engineer with expertise in React,
      TypeScript, and CSS. You'll work on our AWS infrastructure and collaborate
      with the team on machine learning projects. Experience with Docker and
      Kubernetes is a plus.
    `;
    const result = extractKeywords(jd);
    expect(result.tools).toContain("React");
    expect(result.tools).toContain("TypeScript");
    expect(result.tools).toContain("AWS");
    expect(result.tools).toContain("Docker");
  });

  it("filters short tokens (under 2 chars)", () => {
    const jd = "a b c React";
    const result = extractKeywords(jd);
    expect(result.tools).not.toContain("a");
    expect(result.tools).toContain("React");
  });
});

describe("analyzeATS", () => {
  const goodResume = `
**John Doe**
john@email.com | +1234567890 | linkedin.com/in/john

## Professional Summary
Experienced engineer with 8 years of experience in full-stack development.

## Skills
React, TypeScript, Node.js, AWS, Python

## Experience
### Google | Senior Engineer | Jan 2020 — Present
- Led development of a new microservice that reduced latency by 40%
- Managed a team of 5 engineers, improving sprint velocity by 25%
- Built automated testing pipeline saving $200k annually

## Education
### MIT | B.S. Computer Science | 2015
  `;

  const badResume = `
Hello I am John.
I did some work.
  `;

  it("gives a high score to a well-structured resume", () => {
    const jd = "Looking for a Senior Engineer with React and TypeScript experience who has led teams and reduced costs by 40%";
    const result = analyzeATS(goodResume, jd);
    expect(result.score).toBeGreaterThan(50);
    expect(result.passed.length).toBeGreaterThanOrEqual(3);
  });

  it("gives a low score to a poorly structured resume", () => {
    const jd = "Looking for a Senior Engineer";
    const result = analyzeATS(badResume, jd);
    expect(result.score).toBeLessThan(60);
    expect(result.issues.length).toBeGreaterThan(0);
  });

  it("detects quantified achievements", () => {
    const result = analyzeATS(goodResume, "test job description");
    const hasQuantified = result.passed.some(p => p.includes("quantified"));
    expect(hasQuantified).toBe(true);
  });

  it("reports issues when quantified achievements are missing", () => {
    const result = analyzeATS(badResume, "test job description");
    const hasQuantifiedIssue = result.issues.some(i => i.includes("quantified"));
    expect(hasQuantifiedIssue).toBe(true);
  });

  it("detects missing section headers", () => {
    const result = analyzeATS(badResume, "test job description");
    const hasSectionIssue = result.issues.some(i => i.includes("section headers"));
    expect(hasSectionIssue).toBe(true);
  });

  it("file format note is in the passed array", () => {
    const result = analyzeATS(goodResume, "test");
    expect(result.passed).toContain("Export as .docx or text-based PDF (not scanned/image)");
  });

  it("computes keywordScore correctly", () => {
    const jd = "Experience with React TypeScript Node";
    const resume = "I use React and TypeScript";
    const result = analyzeATS(resume, jd);
    expect(result.keywordScore).toBeGreaterThan(0);
    expect(result.keywordScore).toBeLessThanOrEqual(100);
  });

  it("returns empty arrays for no inputs", () => {
    const result = analyzeATS("", "");
    expect(result.foundSections).toEqual([]);
    expect(result.issues.length).toBeGreaterThan(0);
  });
});
