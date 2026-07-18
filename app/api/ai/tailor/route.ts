import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { extractKeywords, analyzeATS } from "@/lib/ats";

// ─── POST handler ────────────────────────────────────────────────────────────

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    const json = await request.json();
    const { resumeId, jobDescription, company, roleName, applicationId } = json;

    if (!resumeId || !jobDescription) {
      return NextResponse.json(
        { error: "Resume ID and job description are required" },
        { status: 400 }
      );
    }

    const resume = await prisma.resume.findUnique({
      where: { id: resumeId },
    });

    if (!resume || resume.userId !== user.id) {
      return NextResponse.json(
        { error: "Resume not found" },
        { status: 404 }
      );
    }

    // Extract keywords from the job description
    const keywords = extractKeywords(jobDescription);
    const keywordList = [
      ...keywords.tools,
      ...keywords.hardSkills,
      ...keywords.industryTerms,
    ];

    // Use Groq SDK for AI-powered CV tailoring
    let Groq;
    try {
      Groq = (await import("groq-sdk")).default;
    } catch {
      return NextResponse.json(
        { error: "AI service not configured. Please set GROQ_API_KEY in your environment." },
        { status: 501 }
      );
    }

    const groq = new Groq({
      apiKey: process.env.GROQ_API_KEY,
    });

    const systemPrompt = `You are an expert resume writer and ATS (Applicant Tracking System) optimization specialist. Your job is to tailor a candidate's resume to achieve the highest possible ATS score while remaining truthful and compelling to human readers.

## ATS-Proof Formatting Rules (MANDATORY — follow every rule)

1. SINGLE-COLUMN LAYOUT — Never use tables, columns, text boxes, or grids. Every line reads top-to-bottom in one flow.
2. STANDARD SECTION HEADERS — Use ONLY these exact headers (as Markdown H2 ##):
   - ## Professional Summary
   - ## Skills
   - ## Experience
   - ## Education
   - ## Certifications (optional)
   - ## Projects (optional)
   - ## Languages (optional)
3. CONTACT INFO — Place name, phone, email, LinkedIn URL, and location at the very top (plain text, NOT in headers/footers).
4. FONTS / FORMATTING — Use only plain Markdown (bold/italic, bullet lists). No columns, no graphics, no tables, no emoji, no icons.
5. KEYWORD STRATEGY — Weave keywords from the job description naturally into bullet points. Mirror the EXACT terminology the JD uses.
6. QUANTIFIED ACHIEVEMENTS — Every bullet under Experience must follow: "Action verb + what you did + quantified result (% / $ / time saved / scale)". NO generic duties.
7. TRUTHFULNESS — Never invent experience. Rephrase and re-emphasize existing experience to be more relevant.
8. LENGTH — Maximum 1 page for < 10 years experience, 2 pages for 10+ years. No irrelevant experience older than 15 years.
9. SKILLS SECTION — A dedicated ## Skills section with comma-separated or bulleted relevant technologies and tools.
10. PROFESSIONAL SUMMARY — A 3-4 line summary at the top (under ## Professional Summary) that directly addresses the target role and company. Include key qualifications, years of experience, and top 3 relevant achievements.
11. FIRST-PERSON PRONOUNS — Never use "I", "me", "my", "we", "our". Use implied first-person (e.g., "Led development of..." not "I led development of...").
12. DATE FORMAT — Use consistent date format: "Mon YYYY — Mon YYYY" or "Mon YYYY — Present". Example: "Jan 2020 — Mar 2023" or "Jun 2021 — Present".
13. BULLET CONSISTENCY — Every bullet must start with a strong action verb (past tense for completed roles, present tense for current roles). No bullet should end with a period.

## Output Format

Return ONLY the tailored resume in valid Markdown (no extra commentary). Use this exact structure:

**Full Name**  
Phone | Email | LinkedIn URL | Location

## Professional Summary
[3-4 lines targeting the specific role]

## Skills
[List of relevant technical and soft skills]

## Experience
### Company Name | Job Title | Mon YYYY — Mon YYYY
- [Quantified achievement #1]
- [Quantified achievement #2]
- [Quantified achievement #3]

### Previous Company | Previous Title | Mon YYYY — Mon YYYY
- [Quantified achievement]

## Education
### Degree | University | YYYY

(Optional sections if applicable)`;

    const userPrompt = `Original Resume:
${resume.content}

${company ? `Company: ${company}` : ""}
${roleName ? `Role: ${roleName}` : ""}

Job Description:
${jobDescription}

Key Keywords to Include (extracted from the JD):
${keywordList.join(", ")}

Please produce an ATS-optimized tailored resume following the system rules exactly. ONLY output the resume in Markdown — no commentary before or after.`;

    const completion = await groq.chat.completions.create({
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      model: "llama-3.3-70b-versatile",
      temperature: 0.4,   // Lower temperature for more deterministic, reliable output
      max_tokens: 4000,
    });

    const tailoredContent = completion.choices[0]?.message?.content || "";

    // Run ATS analysis on the tailored output
    const atsAnalysis = analyzeATS(tailoredContent, jobDescription);

    // Save the tailored version
    const versionName = company
      ? `ATS-tailored for ${company}${roleName ? ` - ${roleName}` : ""}`
      : `ATS-tailored ${new Date().toLocaleDateString()}`;

    const resumeVersion = await prisma.resumeVersion.create({
      data: {
        resumeId: resume.id,
        userId: user.id,
        name: versionName,
        content: tailoredContent,
        jobTitle: roleName || null,
        company: company || null,
        prompt: userPrompt,
      },
    });

    // If an applicationId is provided, link the resume to the application
    if (applicationId) {
      const application = await prisma.jobApplication.findUnique({
        where: { id: applicationId },
      });
      if (application && application.userId === user.id) {
        await prisma.jobApplication.update({
          where: { id: applicationId },
          data: { resumeId: resume.id },
        });
      }
    }

    return NextResponse.json({
      ...resumeVersion,
      atsAnalysis,
      extractedKeywords: keywordList,
    });
  } catch (error) {
    console.error("AI Tailor error:", error);
    return NextResponse.json(
      { error: "Failed to tailor resume. Check your GROQ_API_KEY." },
      { status: 500 }
    );
  }
}