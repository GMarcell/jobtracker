# JobTracker — Product Requirements Document (PRD)

---

## 1. Overview

**JobTracker** is a full-stack web application that helps job seekers manage their entire job search pipeline — from tracking applications and interviews to tailoring resumes with AI for maximum ATS compatibility. It replaces scattered spreadsheets, email threads, and notes with a single source of truth for the job hunt.

**One-line pitch:** An AI-powered job application tracker with ATS-optimized resume tailoring.

---

## 2. Background & Problem Statement

Job searching today is fragmented and overwhelming:

- **No unified pipeline view.** Candidates juggle spreadsheets, email, LinkedIn messages, and notes across multiple tools — with no single place to see where every application stands.
- **Loss of momentum.** Without reminders and structured follow-ups, opportunities go cold after interviews or unanswered applications.
- **Resume–job mismatch.** Sending the same generic resume to every posting hurts ATS (Applicant Tracking System) scores and callback rates. Tailoring manually is slow and error-prone.
- **Hard to learn from the process.** There is no analytics on what stages candidates drop off at, how many interviews lead to offers, or which sources convert best.

JobTracker centralizes the pipeline, automates the tedious parts of resume tailoring, and gives candidates visibility into their own process through dashboards and analytics.

---

## 3. Goals & Success Metrics

| Goal | How we measure it |
|------|-------------------|
| Centralize pipeline tracking | Users can create, update, and delete applications with 12 status stages and rich metadata; search and filter work across company, role, and location. |
| Keep candidates prepared | Interview and follow-up management with due dates, round tracking, and completion marking. |
| Improve resume response rates | AI CV tailoring generates ATS-optimized variants; ATS analysis gives a 0–100 score with actionable feedback. |
| Export ready-to-send resumes | Markdown resumes export to professionally formatted `.docx` files. |
| Provide insight into the search | Dashboard with 6 key metrics, status distribution pie chart, weekly activity bar chart, upcoming interviews, and recent applications. |
| Trust & privacy | Every record is scoped to the authenticated user; passwords are hashed; all API routes validate ownership. |

---

## 4. Target Users

- **Primary:** Individual job seekers (software engineers, product, design, data, and other knowledge workers) actively applying to roles.
- **Secondary:** Career coaches and resume reviewers who want a shareable view of a candidate's pipeline (future).

---

## 5. Feature Specification

### 5.1 Application Tracking

- **Full CRUD** for job applications.
- **12 status stages:**
  `SAVED → APPLIED → PHONE_SCREEN → TECHNICAL → ONSITE_INTERVIEW → BEHAVIORAL → OFFER_NEGOTIATION → OFFER_RECEIVED → ACCEPTED / REJECTED / WITHDRAWN / GHOSTED`
- **Rich metadata** per application:
  - Company, role, location (optional)
  - Salary range (optional)
  - Job URL (optional)
  - Source (e.g., LinkedIn, Referral, Indeed, Company site)
  - Full job description text
  - Key requirements (extracted or entered as a list)
  - Notes
  - Applied date
- **Search & filter:**
  - Full-text-like search across company, role, location
  - Filter by status
- **Bulk status updates:** One-click status changes with visual indicators.

### 5.2 Interview Management

- **Schedule & track** upcoming interviews tied to an application.
- **10 interview types:** Phone, Video, Onsite, Technical, Behavioral, Panel, Case Study, Coding, Take Home, Other.
- **Round tracking:** Automatically increments round numbers for multi-stage processes.
- **Interview fields:** scheduled date, duration (minutes), location/URL, contact person, notes, feedback, follow-up flag, completed flag.
- **Completion marking:** Distinguish pending vs. completed interviews.

### 5.3 Follow-up Management

- **7 follow-up types:** Email, Phone Call, LinkedIn Message, Referral, Thank You, Check In, Other.
- **Due-date tracking:** Schedule follow-ups with a date; mark them complete when done.
- **Pipeline integration:** Every follow-up is tied to a specific application.

### 5.4 Resume Management

- **Upload & manage** multiple resume versions stored as Markdown content.
- **Skill extraction:** Tag resumes with relevant skills (string array).
- **Version history:** Keep all tailored versions; each version stores the AI prompt used.
- **Link to applications:** Associate a resume with each job application.

### 5.5 AI-Powered CV Tailoring

- **Keyword extraction** from job descriptions:
  - Identifies uppercase proper nouns (tools, technologies, acronyms)
  - Extracts 2-word n-grams that look like named concepts
  - Filters common stop words
  - Returns sorted, deduplicated keyword lists
- **Groq-powered generation** using `llama-3.3-70b-versatile`:
  - Sends resume + job description to the model
  - Uses a detailed system prompt with ATS-proof formatting rules
  - Requests structured Markdown output with standard section headers
  - Generates quantified achievement bullets that mirror JD terminology
- **Versioned results:** Each tailoring creates a new `ResumeVersion` with the original prompt stored.

### 5.6 ATS Compliance Analysis

- **Score:** 0–100 ATS compatibility score.
- **Checks performed:**
  1. **Section detection:** Validates standard headers (Summary, Experience, Education, Skills, etc.).
  2. **Keyword density:** Measures overlap between resume and job description terms.
  3. **Quantified achievement detection:** Looks for percentages, dollar amounts, and numeric metrics.
  4. **Layout validation:** Identifies single-column vs. table-based layouts.
  5. **Contact info presence:** Confirms email/phone/LinkedIn appear in the body.
  6. **File format guidance:** Recommends `.docx` or text-based PDF.
- **Actionable suggestions:** Pass/fail breakdown with specific improvement tips.

### 5.7 Dashboard & Analytics

- **6 key metrics:** Total applications, Applied, Interviews, Offers, Rejected, Pending follow-ups.
- **Status distribution pie chart:** Visual breakdown of application statuses.
- **Weekly activity bar chart:** Application volume over time.
- **Upcoming interviews widget:** Quick view of scheduled interviews.
- **Recent applications widget:** Latest activity at a glance.

### 5.8 Resume Export (.docx)

- **Markdown → DOCX** conversion.
- **ATS-friendly output:** Single-column layout, standard fonts (Calibri).
- **Formatting preserved:** Bold/italic, H2/H3 section headers, bullet lists, indentation.
- **Contact info:** Centered and styled name, email, phone, LinkedIn.

### 5.9 Authentication & Authorization

- **Signup:** Name, email, password (min 8 chars, max 128). Rate-limited to 5 signups/minute per IP.
- **Login / session:** NextAuth.js with JWT strategy (Credentials provider).
- **Ownership scoping:** Every API route checks that the requesting user owns the resource.
- **Password hashing:** bcrypt with 10 salt rounds.

### 5.10 Design & UX

- **Dark & light themes** via `next-themes`.
- **Responsive layout:**
  - Desktop: sidebar navigation
  - Mobile: bottom navigation + top bar + sidebar sheet
- **Custom color system:** OKLCH-based green palette.
- **Custom scrollbars** and subtle radial gradient background accents.
- **Toast notifications** via Sonner.

---

## 6. Tech Stack

| Layer | Technology |
|-------|-------------|
| **Framework** | Next.js 16 (App Router) |
| **Language** | TypeScript |
| **Database** | PostgreSQL |
| **ORM** | Prisma |
| **Auth** | NextAuth.js v5 (Credentials provider, JWT) |
| **Styling** | Tailwind CSS v4 + tw-animate-css |
| **UI components** | Radix UI + shadcn/ui primitives |
| **Charts** | Recharts |
| **AI / LLM** | Groq SDK (`llama-3.3-70b-versatile`) |
| **Document generation** | docx |
| **Forms / validation** | Native FormData + Zod |
| **Icons** | Lucide React |
| **Notifications** | Sonner |
| **Theming** | next-themes |
| **Testing** | Vitest (unit) + Playwright (E2E) |
| **Fonts** | Geist |

**Key libraries (from `package.json`):**
- `@auth/core`, `@auth/prisma-adapter`, `next-auth`
- `@prisma/client`, `prisma`
- `bcryptjs`, `zod`, `class-variance-authority`, `clsx`, `tailwind-merge`
- `date-fns`, `groq-sdk`, `lucide-react`, `recharts`, `sharp`, `sonner`

---

## 7. Data Model

### 7.1 Entities

| Model | Description | Key fields |
|-------|-------------|------------|
| **User** | Authenticated user | `id`, `email` (unique), `name`, `password` (bcrypt), `createdAt` |
| **Resume** | CV document | `userId`, `name`, `content` (Markdown), `skills[]` (string array), `createdAt`, `updatedAt` |
| **ResumeVersion** | AI-tailored variant | `resumeId`, `userId`, `name` (e.g. "Tailored for Google - SDE"), `content`, `jobTitle?`, `company?`, `prompt?`, `createdAt` |
| **JobApplication** | Job tracking entry | `userId`, `company`, `role`, `location?`, `url?`, `salaryRange?`, `status` (enum, default SAVED), `jobDescription?`, `requirements[]` (string array), `notes?`, `appliedDate?`, `source?`, `resumeId?`, `createdAt`, `updatedAt` |
| **Interview** | Interview round | `applicationId`, `userId`, `round` (default 1), `type` (enum, default VIDEO), `scheduledDate`, `durationMinutes?`, `location?`, `contactPerson?`, `notes?`, `feedback?`, `followUpNeeded` (default true), `completed` (default false), `createdAt` |
| **FollowUp** | Follow-up action | `applicationId`, `userId`, `type` (enum, default EMAIL), `date`, `notes?`, `completed` (default false), `createdAt` |

### 7.2 Enums

**ApplicationStatus** (12 values):
`SAVED`, `APPLIED`, `PHONE_SCREEN`, `TECHNICAL`, `ONSITE_INTERVIEW`, `BEHAVIORAL`, `OFFER_NEGOTIATION`, `OFFER_RECEIVED`, `ACCEPTED`, `REJECTED`, `WITHDRAWN`, `GHOSTED`

**InterviewType** (10 values):
`PHONE`, `VIDEO`, `ONSITE`, `TECHNICAL`, `BEHAVIORAL`, `PANEL`, `CASE_STUDY`, `CODING`, `TAKE_HOME`, `OTHER`

**FollowUpType** (7 values):
`EMAIL`, `PHONE_CALL`, `LINKEDIN_MESSAGE`, `REFERRAL`, `THANK_YOU`, `CHECK_IN`, `OTHER`

### 7.3 Relationships

- `User` 1 → N `JobApplication`, `Interview`, `FollowUp`, `Resume`, `ResumeVersion`
- `Resume` 1 → N `ResumeVersion`, `JobApplication`
- `JobApplication` 1 → N `Interview`, `FollowUp`
- Cascade deletes: removing a user or application removes its related records.

### 7.4 Key Indexes

- `(userId, status)` on JobApplication
- `(userId, company)` on JobApplication
- `(userId, appliedDate)` on JobApplication
- `(applicationId)` on Interview and FollowUp
- `(userId)` on Interview
- `(userId, date)` on FollowUp
- `(resumeId)`, `(userId)` on ResumeVersion

---

## 8. API Surface

All routes require authentication (JWT session via NextAuth). Inputs are validated with Zod.

### Authentication

| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/api/auth/signup` | Create account (name, email, password). Rate limited 5/min/IP. Returns 201 on success, 409 on duplicate email, 429 when rate-limited. |
| `POST` | `/api/auth/[...nextauth]` | NextAuth sign-in / sign-out handler. |

### Applications

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/applications` | List applications. Query params: `status`, `search`. |
| `POST` | `/api/applications` | Create application. |
| `GET` | `/api/applications/[id]` | Get detail (includes interviews, follow-ups, linked resume). |
| `PATCH` | `/api/applications/[id]` | Update application fields. |
| `DELETE` | `/api/applications/[id]` | Delete application. |

### Interviews & Follow-ups

| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/api/applications/[id]/interviews` | Schedule an interview. |
| `PATCH` | `/api/applications/[id]/interviews` | Update interview (e.g. mark completed, add feedback). |
| `POST` | `/api/applications/[id]/follow-ups` | Add a follow-up. |
| `PATCH` | `/api/applications/[id]/follow-ups` | Update follow-up (e.g. mark completed). |

### Resumes

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/resume` | List resumes (includes recent versions). |
| `POST` | `/api/resume` | Create resume. |
| `PATCH` | `/api/resume` | Update resume (name, content, skills). |
| `DELETE` | `/api/resume?id=[id]` | Delete resume. |

### AI & Export

| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/api/ai/tailor` | Tailor a resume with AI. Body: `resumeId`, `jobDescription`, optional `company?`, `roleName?`, `applicationId?`. Returns a new `ResumeVersion` + ATS analysis. |
| `POST` | `/api/resume/export` | Export resume as `.docx`. Body: `content`, optional `filename?`. Returns a downloadable Word document. |

---

## 9. Non-Functional Requirements

### 9.1 Security

- Passwords hashed with bcrypt (10 rounds).
- JWT sessions via NextAuth; no raw credentials stored or logged.
- Ownership checks on every API route — users only access their own data.
- Zod validation on all POST/PATCH endpoints.
- HTTP security headers: `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `X-XSS-Protection`, strict `Referrer-Policy`.
- All secrets via environment variables (never hardcoded).
- Signup rate limiting (5/minute per IP) with `Retry-After` headers.
- Structured logging with redacted sensitive fields (passwords never logged).

### 9.2 Reliability & Performance

- Prisma singleton client to avoid connection churn.
- Database indexes on `(userId, status)`, `(userId, company)`, `(userId, appliedDate)`, and foreign keys.
- Next.js App Router with server-side rendering for dashboard and list pages.

### 9.3 Observability

- Request logging via `morgan`-style middleware (method, path, status, duration, IP).
- Structured JSON logs in development with `logger.info` / `logger.warn` / `logger.error`.
- Test coverage for utility functions, ATS analysis, and resume export logic.

---

## 10. Testing Strategy

| Suite | Tool | Scope | Count |
|-------|------|-------|-------|
| Unit | Vitest | `lib/__tests__/utils.test.ts` — `cn`, `formatDate`, `formatDateShort`, `formatDateRelative`, `statusColor`, `statusLabel`, etc. | 21 |
| Unit | Vitest | `lib/__tests__/ats.test.ts` — `extractKeywords`, `analyzeATS` with varied resume/JD inputs | 14 |
| Unit | Vitest | `lib/__tests__/resume-export.test.ts` — `classifyLine`, `extractBoldSegments` | 25 |
| E2E | Playwright | End-to-end flows (auth, applications, tailoring, export) | configured via `playwright.config.ts` |

**Run commands:**
```bash
npm test              # all unit tests
npm run test:watch    # unit tests in watch mode
npm run test:e2e      # Playwright E2E
```

---

## 11. Project Structure

```
jobtracker/
├── app/
│   ├── (auth)/
│   │   ├── login/page.tsx
│   │   ├── signup/page.tsx
│   │   └── layout.tsx
│   ├── (dashboard)/
│   │   ├── page.tsx              # Dashboard
│   │   ├── layout.tsx            # Sidebar + mobile nav
│   │   ├── applications/
│   │   │   ├── page.tsx          # List
│   │   │   ├── new/page.tsx      # Create form
│   │   │   └── [id]/
│   │   │       ├── page.tsx      # Detail view (tabs)
│   │   │       └── edit/page.tsx # Edit form
│   │   ├── resume/page.tsx       # Resume manager
│   │   └── tailor/page.tsx       # AI tailor + ATS report
│   ├── api/
│   │   ├── auth/
│   │   │   ├── signup/route.ts
│   │   │   └── [...nextauth]/route.ts
│   │   ├── applications/
│   │   │   ├── route.ts
│   │   │   └── [id]/
│   │   │       ├── route.ts
│   │   │       ├── interviews/route.ts
│   │   │       └── follow-ups/route.ts
│   │   ├── resume/
│   │   │   ├── route.ts
│   │   │   └── export/route.ts
│   │   └── ai/tailor/route.ts
│   ├── providers.tsx
│   ├── globals.css
│   └── layout.tsx
├── components/
│   ├── ui/                       # shadcn/ui primitives
│   ├── applications-list.tsx
│   ├── application-detail.tsx
│   ├── edit-application-form.tsx
│   ├── dashboard-charts.tsx
│   ├── resume-manager.tsx
│   ├── tailor-page.tsx
│   ├── theme-toggle.tsx
│   ├── logout-button.tsx
│   └── mobile-nav.tsx
├── lib/
│   ├── auth.ts
│   ├── prisma.ts
│   ├── utils.ts
│   ├── ats.ts
│   ├── resume-export.ts
│   ├── api-utils.ts             # rate limiting, IP, error helpers
│   ├── logger.ts
│   └── __tests__/
│       ├── utils.test.ts
│       ├── ats.test.ts
│       └── resume-export.test.ts
├── prisma/
│   ├── schema.prisma
│   └── migrations/
├── public/
├── types/
├── middleware.ts
├── next.config.ts
├── tsconfig.json
├── vitest.config.ts
├── playwright.config.ts
├── docker-compose.yml
├── Dockerfile
└── package.json
```

---

## 12. Future Improvements

### 12.1 Pipeline & Workflow

- **Kanban / board view** of applications by status (drag-and-drop transitions).
- **Application timelines** — visual history of status changes, interviews, and follow-ups on a single timeline.
- **Email integration** — connect an inbox to automatically log applied jobs and follow-up reminders.
- **Calendar sync** — two-way sync with Google Calendar / Outlook for interviews and follow-ups.
- **Reminders & notifications** — email or push reminders for upcoming interviews and due follow-ups.

### 12.2 AI & Resume Tailoring

- **Multiple LLMs / providers** — allow switching between Groq, OpenAI, Anthropic, or local models.
- **Iterative refinement** — chat-based edits to a tailored resume instead of one-shot generation.
- **Job description summarization** — short AI summary of responsibilities, requirements, and nice-to-haves.
- **Cover letter generation** — AI-crafted cover letters tailored to each application.
- **Interview prep** — generate likely questions and talking points from the job description and resume.
- **Better keyword extraction** — NER-based extraction with confidence scores, support for soft skills and certifications.

### 12.3 Analytics & Insights

- **Funnel analysis** — conversion rates between each stage (Applied → Phone Screen → Technical → Onsite → Offer).
- **Source performance** — which sources (LinkedIn, Referral, Indeed, etc.) yield the most interviews and offers.
- **Time-to-response** — average days between application and first response, by status and source.
- **Exportable reports** — CSV / PDF summaries of the pipeline for personal review or sharing with a coach.

### 12.4 Collaboration & Sharing

- **Shareable pipeline views** — read-only links for mentors, recruiters, or career coaches.
- **Feedback threads** — allow others to leave notes on applications or interviews.
- **Multi-resume profiles** — separate resume "personas" for different target roles.

### 12.5 Platform & Reliability

- ** backups & data export** — full JSON/PDF export of the entire pipeline for portability.
- **Mobile app** — native or PWA with offline support for tracking on the go.
- **i18n** — internationalization for non-English job markets.
- **Accessibility hardening** — broader WCAG audit across custom components.
- **E2E test coverage expansion** — cover auth flows, tailor pipeline, and export flows with Playwright.
- **Load testing** — validate API behavior under concurrent use, especially the AI tailor endpoint.
- **Rate limiting & quotas for AI** — per-user quotas and cost guards on the Groq-backed tailor endpoint.

### 12.6 Integrations

- **LinkedIn / job board scraping** — one-click import of job postings into the pipeline.
- **ATS simulators** — deeper parsing checks (e.g. how a specific ATS parses the DOCX).
- **Webhooks** — notify external tools when an application status changes.
- **CRM-style tagging & custom fields** — let users define custom tags and fields per application.

---

## 13. Acceptance Criteria (Current Release)

- [ ] A new user can sign up and log in; sessions persist via JWT.
- [ ] Authenticated users can create, read, update, and delete job applications with all 12 status stages and rich metadata.
- [ ] Users can search applications by company/role/location and filter by status.
- [ ] Users can schedule interviews (10 types) and follow-ups (7 types), mark them complete, and see them on the dashboard.
- [ ] Users can manage multiple resumes (Markdown) with skill tags and version history.
- [ ] The AI tailor endpoint produces a new `ResumeVersion` with ATS-optimized Markdown and stores the prompt used.
- [ ] The ATS analyzer returns a 0–100 score with pass/fail items and suggestions.
- [ ] Resumes export to `.docx` with preserved formatting and ATS-friendly layout.
- [ ] The dashboard shows 6 key metrics, a status pie chart, a weekly bar chart, upcoming interviews, and recent applications.
- [ ] All API routes enforce ownership and validate input with Zod.
- [ ] Passwords are bcrypt-hashed; no credentials appear in logs.
- [ ] The UI supports dark/light mode, is responsive (desktop sidebar + mobile nav), and uses the OKLCH green palette.
- [ ] Unit tests pass for `utils`, `ats`, and `resume-export` (60 tests total).

---

*Generated from the JobTracker codebase (Next.js 16, TypeScript, PostgreSQL, Prisma, NextAuth v5, Groq, Recharts, docx).*
