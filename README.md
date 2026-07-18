# JobTracker

> AI-powered job application tracker with ATS-optimized resume tailoring.

**JobTracker** is a full-stack web application that helps you manage your entire job search pipeline — from tracking applications and interviews to tailoring resumes with AI for maximum ATS compatibility.

## Features

### 📋 Application Tracking
- **Full CRUD** — Create, read, update, and delete job applications
- **12 Status Stages** — Track every phase from Saved → Applied → Phone Screen → Technical → Onsite → Offer → Accepted/Rejected
- **Rich Metadata** — Store company, role, location, salary range, job description, source (LinkedIn, referral, etc.), and notes
- **Search & Filter** — Search by company/role/location, filter by status
- **Bulk Status Updates** — One-click status changes with visual indicators

### 🎯 Interview Management
- **Schedule & Track** — Log upcoming interviews with type, date, location, and interviewer info
- **10 Interview Types** — Phone, Video, Onsite, Technical, Behavioral, Panel, Case Study, Coding, Take Home, Other
- **Round Tracking** — Automatically increments round numbers for multi-stage processes
- **Completion Marking** — Track which interviews are done vs. pending

### 📬 Follow-up Management
- **7 Follow-up Types** — Email, Phone Call, LinkedIn Message, Referral, Thank You, Check In, Other
- **Due Date Tracking** — Schedule follow-ups and mark them complete
- **Pipeline Integration** — Follow-ups are tied to specific applications

### 📄 Resume Management
- **Upload & Manage** — Store multiple resume versions with Markdown content
- **Skill Extraction** — Tag resumes with relevant skills
- **Version History** — Keep track of all tailored versions with AI prompts used
- **Linked to Applications** — Associate a resume with each application

### 🤖 AI-Powered CV Tailoring
- **Keyword Extraction** — Automatically extracts tools, technologies, and hard skills from job descriptions
- **Groq-Powered Generation** — Uses `llama-3.3-70b-versatile` for ATS-optimized resume rewriting
- **Structured Output** — Produces clean Markdown with standard section headers
- **Versioned Results** — Each tailoring generates a new version with the original prompt stored

### ✅ ATS Compliance Analysis
- **Score Calculation** — 0–100 ATS compatibility score based on multiple checks
- **Section Detection** — Validates standard headers (Summary, Experience, Education, Skills)
- **Keyword Density** — Measures how well your resume covers JD terms
- **Quantified Achievement Detection** — Checks for percentages, dollar amounts, and metrics
- **Layout Validation** — Identifies single-column vs. table-based layouts
- **Actionable Suggestions** — Pass/fail breakdown with specific improvement tips

### 📊 Dashboard & Analytics
- **6 Key Metrics** — Total, Applied, Interviews, Offers, Rejected, Pending Follow-ups
- **Status Distribution Pie Chart** — Visual breakdown of application statuses
- **Weekly Activity Bar Chart** — Track application volume over time
- **Upcoming Interviews** — Quick-view widget for scheduled interviews
- **Recent Applications** — At-a-glance list of latest activity

### 📎 Resume Export (.docx)
- **Markdown to DOCX** — Converts Markdown resumes to professionally formatted Word documents
- **ATS-Friendly Output** — Produces single-column layouts with standard fonts (Calibri)
- **Bold/Italic Support** — Preserves formatting from the Markdown source
- **Section Headers** — Properly formats H2 and H3 headers with styling
- **Bullet Points** — Correctly indents and formats bullet lists
- **Contact Info** — Centers and styles name, email, phone, LinkedIn

### 🎨 Design
- **Dark & Light Themes** — Full dark/light mode with next-themes
- **Responsive Layout** — Desktop sidebar + mobile bottom-nav + top bar
- **Custom Color System** — Built on OKLCH with a green-based palette
- **Custom Scrollbars** — Styled scrollbar for a polished experience
- **Background Effects** — Subtle radial gradient accents
- **Toast Notifications** — Rich toast feedback via sonner

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Framework** | [Next.js 16](https://nextjs.org/) (App Router) |
| **Language** | [TypeScript](https://www.typescriptlang.org/) |
| **Database** | [PostgreSQL](https://www.postgresql.org/) |
| **ORM** | [Prisma](https://www.prisma.io/) |
| **Auth** | [NextAuth.js v5](https://next-auth.js.org/) (Credentials provider, JWT) |
| **Styling** | [Tailwind CSS v4](https://tailwindcss.com/) + [tw-animate-css](https://github.com/tailwindlabs/tailwindcss-animate) |
| **UI Components** | [Radix UI](https://www.radix-ui.com/) + [shadcn/ui](https://ui.shadcn.com/) primitives |
| **Charts** | [Recharts](https://recharts.org/) |
| **AI / LLM** | [Groq SDK](https://groq.com/) (`llama-3.3-70b-versatile`) |
| **Document Generation** | [docx](https://docx.js.org/) |
| **Forms** | Native FormData + [Zod](https://zod.dev/) validation |
| **Icons** | [Lucide React](https://lucide.dev/) |
| **Notifications** | [Sonner](https://sonner.emilkowal.ski/) |
| **Testing** | [Vitest](https://vitest.dev/) |
| **Fonts** | [Geist](https://vercel.com/font) |

---

## Project Structure

```
.
├── app/
│   ├── (auth)/
│   │   ├── login/page.tsx        # Login page
│   │   ├── signup/page.tsx       # Signup page
│   │   └── layout.tsx
│   ├── (dashboard)/
│   │   ├── page.tsx              # Dashboard with stats + charts
│   │   ├── layout.tsx            # Sidebar + mobile nav layout
│   │   ├── applications/
│   │   │   ├── page.tsx          # List all applications
│   │   │   ├── new/page.tsx      # Create application form
│   │   │   └── [id]/
│   │   │       ├── page.tsx      # Application detail view
│   │   │       └── edit/page.tsx # Edit application form
│   │   ├── resume/page.tsx       # Resume manager
│   │   └── tailor/page.tsx       # AI CV tailor
│   ├── api/
│   │   ├── auth/
│   │   │   ├── signup/route.ts   # POST - create account
│   │   │   └── [...nextauth]/route.ts  # NextAuth handler
│   │   ├── applications/
│   │   │   ├── route.ts          # GET (list), POST (create)
│   │   │   └── [id]/
│   │   │       ├── route.ts      # GET, PATCH, DELETE
│   │   │       ├── interviews/route.ts  # POST, PATCH
│   │   │       └── follow-ups/route.ts  # POST, PATCH
│   │   ├── resume/
│   │   │   ├── route.ts          # GET, POST, PATCH, DELETE
│   │   │   └── export/route.ts   # POST - .docx generation
│   │   └── ai/tailor/route.ts    # POST - AI CV tailoring
│   ├── providers.tsx             # Session + Theme providers
│   ├── globals.css               # Tailwind + theme variables
│   └── layout.tsx                # Root layout
├── components/
│   ├── ui/                       # shadcn/ui primitives
│   │   ├── button.tsx, card.tsx, input.tsx, label.tsx
│   │   ├── select.tsx, textarea.tsx, badge.tsx, tabs.tsx
│   │   └── dialog.tsx
│   ├── applications-list.tsx     # Filterable application list
│   ├── application-detail.tsx    # Full application view with tabs
│   ├── edit-application-form.tsx # Edit application form
│   ├── dashboard-charts.tsx      # Pie chart + bar chart
│   ├── resume-manager.tsx        # Resume CRUD + version list
│   ├── tailor-page.tsx           # AI tailor with ATS report
│   ├── theme-toggle.tsx          # Dark/light toggle
│   ├── logout-button.tsx         # Sign out button
│   └── mobile-nav.tsx            # Mobile sidebar sheet
├── lib/
│   ├── auth.ts                   # NextAuth config + getCurrentUser
│   ├── prisma.ts                 # Prisma singleton client
│   ├── utils.ts                  # cn(), formatDate(), statusLabel(), etc.
│   ├── ats.ts                    # extractKeywords(), analyzeATS()
│   ├── resume-export.ts          # classifyLine(), extractBoldSegments()
│   └── __tests__/                # Unit tests
│       ├── utils.test.ts         # 21 tests
│       ├── ats.test.ts           # 14 tests
│       └── resume-export.test.ts # 25 tests
├── prisma/
│   ├── schema.prisma             # Database schema (5 models)
│   └── migrations/               # Database migrations
├── vitest.config.ts              # Vitest configuration
├── next.config.ts                # Next.js configuration
├── tsconfig.json                 # TypeScript configuration
└── package.json
```

---

## Database Schema

### Models

| Model | Description | Key Fields |
|-------|-------------|------------|
| `User` | Authenticated user | id, email, name, password (bcrypt) |
| `Resume` | CV document | id, name, content (Markdown), skills[] |
| `ResumeVersion` | AI-tailored variant | id, name, content, jobTitle, company, prompt |
| `JobApplication` | Job tracking entry | company, role, location, status (enum), salaryRange, url, source, jobDescription, notes |
| `Interview` | Interview round | round, type (enum), scheduledDate, durationMinutes, contactPerson, completed |
| `FollowUp` | Follow-up action | type (enum), date, notes, completed |

### Enums

- **ApplicationStatus**: `SAVED`, `APPLIED`, `PHONE_SCREEN`, `TECHNICAL`, `ONSITE_INTERVIEW`, `BEHAVIORAL`, `OFFER_NEGOTIATION`, `OFFER_RECEIVED`, `ACCEPTED`, `REJECTED`, `WITHDRAWN`, `GHOSTED`
- **InterviewType**: `PHONE`, `VIDEO`, `ONSITE`, `TECHNICAL`, `BEHAVIORAL`, `PANEL`, `CASE_STUDY`, `CODING`, `TAKE_HOME`, `OTHER`
- **FollowUpType**: `EMAIL`, `PHONE_CALL`, `LINKEDIN_MESSAGE`, `REFERRAL`, `THANK_YOU`, `CHECK_IN`, `OTHER`

---

## Getting Started

### Prerequisites

- **Node.js** 20+
- **PostgreSQL** 14+
- A [Groq](https://groq.com/) API key (for AI tailoring)

### Installation

```bash
# Clone the repository
git clone <repo-url> && cd jobtracker

# Install dependencies
npm install

# Copy environment variables
cp .env.example .env
```

Edit `.env`:

```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/jobtracker"

# Auth (generate with: openssl rand -base64 32)
AUTH_SECRET="your-secret-here"

# AI (Groq)
GROQ_API_KEY="gsk_your-groq-api-key"
```

### Setup

```bash
# Generate Prisma client
npm run prisma:generate

# Run database migrations
npm run prisma:migrate

# Start the dev server
npm run dev
```

Visit **http://localhost:3000** — create an account and start tracking!

### Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start Next.js development server |
| `npm run build` | Generate Prisma client + build for production |
| `npm start` | Start production server |
| `npm test` | Run all unit tests (Vitest) |
| `npm run test:watch` | Run tests in watch mode |
| `npm run lint` | Run ESLint |
| `npm run prisma:generate` | Generate Prisma client |
| `npm run prisma:migrate` | Run pending migrations |
| `npm run prisma:studio` | Open Prisma Studio (GUI database browser) |
| `npm run prisma:seed` | Run database seed script |

---

## API Reference

All API routes require authentication (JWT session via NextAuth).

### Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/auth/signup` | Create account (name, email, password) |
| `POST` | `/api/auth/[...nextauth]` | NextAuth sign-in/sign-out |

### Applications

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/applications` | List applications (query: `status`, `search`) |
| `POST` | `/api/applications` | Create application |
| `GET` | `/api/applications/[id]` | Get application detail (includes interviews, follow-ups, resume) |
| `PATCH` | `/api/applications/[id]` | Update application fields |
| `DELETE` | `/api/applications/[id]` | Delete application |

### Interviews & Follow-ups

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/applications/[id]/interviews` | Schedule interview |
| `PATCH` | `/api/applications/[id]/interviews` | Update interview (mark completed) |
| `POST` | `/api/applications/[id]/follow-ups` | Add follow-up |
| `PATCH` | `/api/applications/[id]/follow-ups` | Update follow-up (mark completed) |

### Resumes

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/resume` | List resumes (includes recent versions) |
| `POST` | `/api/resume` | Create resume |
| `PATCH` | `/api/resume` | Update resume (name, content, skills) |
| `DELETE` | `/api/resume?id=[id]` | Delete resume |

### AI & Export

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/ai/tailor` | Tailor resume with AI (resumeId, jobDescription, company?, roleName?, applicationId?) |
| `POST` | `/api/resume/export` | Export resume as .docx (content, filename?) |

---

## Testing

60 unit tests across 3 test suites:

```
✓ lib/__tests__/utils.test.ts        21 tests  (cn, formatDate, statusColor, statusLabel, etc.)
✓ lib/__tests__/ats.test.ts          14 tests  (extractKeywords, analyzeATS)
✓ lib/__tests__/resume-export.test.ts 25 tests  (classifyLine, extractBoldSegments)
```

```bash
# Run all tests
npm test

# Run in watch mode (during development)
npm run test:watch
```

Tests cover:
- **Utility functions**: `cn`, `formatDate`, `formatDateShort`, `formatDateRelative`, `statusColor`, `statusLabel`
- **ATS analysis**: Keyword extraction from job descriptions, ATS compliance scoring with various resume quality inputs
- **Markdown parsing**: Line classification (headings, bullets, contact info, separators) and bold segment extraction

---

## ATS Tailoring Details

The AI CV tailor uses a two-stage pipeline:

### 1. Keyword Extraction (`extractKeywords`)
- Splits the job description into tokens
- Identifies uppercase proper nouns (technologies, tools, acronyms)
- Extracts 2-word n-grams that look like named concepts
- Filters out common English stop words
- Returns sorted, deduplicated keyword lists

### 2. AI Generation (`POST /api/ai/tailor`)
- Sends the resume + job description to Groq's `llama-3.3-70b-versatile`
- Uses a detailed system prompt with 13 ATS-proof formatting rules
- Requests structured Markdown output with specific section headers
- Generates quantified achievement bullets mirroring JD terminology

### 3. ATS Analysis (`analyzeATS`)
- Checks for standard section headers (Experience, Education, Skills)
- Measures keyword overlap between resume and job description
- Detects quantified achievements (%, $, metrics)
- Validates single-column layout
- Confirms contact information presence
- Returns a 0–100 score with actionable pass/fail feedback

---

## Security

- **Password hashing** via bcrypt (10 salt rounds)
- **JWT sessions** with NextAuth.js (strategy: jwt)
- **Ownership checks** on every API route — users can only access their own data
- **Input validation** via Zod schemas on all POST/PATCH endpoints
- **HTTP security headers**: `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `X-XSS-Protection`, strict `Referrer-Policy`
- **Environment variables** for all secrets (never hardcoded)
- **No password logging** — credentials are never logged in error paths

---

## License

MIT
