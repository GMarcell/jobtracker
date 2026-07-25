import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("⏳ Seeding database...");

  // Clean existing data
  await prisma.followUp.deleteMany();
  await prisma.interview.deleteMany();
  await prisma.resumeVersion.deleteMany();
  await prisma.resume.deleteMany();
  await prisma.jobApplication.deleteMany();
  await prisma.user.deleteMany();

  // Create demo user
  const password = await bcrypt.hash("password123", 10);
  const user = await prisma.user.create({
    data: {
      name: "Alex Hunter",
      email: "demo@jobtracker.app",
      password,
    },
  });
  console.log(`  ✓ Created demo user: demo@jobtracker.app / password123`);

  // Create a sample resume
  const resume = await prisma.resume.create({
    data: {
      userId: user.id,
      name: "My Resume",
      content: `**Alex Hunter**\nalex@example.com | linkedin.com/in/alexhunter | San Francisco, CA\n\n## Professional Summary\nSenior full-stack engineer with 6+ years of experience building scalable web applications. Proven track record of leading cross-functional teams and delivering high-impact features that drive user engagement and revenue growth.\n\n## Skills\nTypeScript, React, Next.js, Node.js, PostgreSQL, Prisma, Docker, AWS, GraphQL, CI/CD, Testing (Vitest, Playwright), System Design\n\n## Experience\n### TechCorp | Senior Software Engineer | Jan 2022 — Present\n- Led migration of legacy monolith to microservices architecture, reducing deployment time by 80%\n- Designed and implemented real-time collaboration features serving 50k+ daily active users\n- Mentored 4 junior engineers through structured code reviews and pair programming sessions\n- Reduced API response times by 60% through query optimization and caching strategy\n\n### StartupXYZ | Full-Stack Developer | Mar 2020 — Dec 2021\n- Built customer-facing dashboard using React and TypeScript, improving user engagement by 35%\n- Architected RESTful API layer handling 1M+ requests/day with 99.9% uptime\n- Implemented automated CI/CD pipeline reducing release cycle from 2 weeks to daily deployments\n\n### WebAgency | Junior Developer | Jun 2018 — Feb 2020\n- Developed responsive web applications for 10+ clients using React and Node.js\n- Created reusable component library adopted across 5 project teams\n\n## Education\n### BS Computer Science | University of California, Berkeley | 2018`,
      skills: [
        "TypeScript",
        "React",
        "Next.js",
        "Node.js",
        "PostgreSQL",
        "Prisma",
        "Docker",
        "AWS",
        "GraphQL",
        "CI/CD",
      ],
    },
  });
  console.log(`  ✓ Created sample resume: "${resume.name}"`);

  // Create sample applications
  const applications = [
    {
      company: "Stripe",
      role: "Senior Frontend Engineer",
      location: "San Francisco, CA (Remote)",
      url: "https://stripe.com/jobs",
      salaryRange: "$180k - $220k",
      status: "TECHNICAL" as const,
      source: "LinkedIn",
      jobDescription: `We're looking for a Senior Frontend Engineer to join our Dashboard team. You'll build and maintain the Stripe Dashboard, used by millions of businesses worldwide.`,
      appliedDate: new Date("2026-06-20"),
    },
    {
      company: "Vercel",
      role: "Software Engineer - Platform",
      location: "San Francisco, CA",
      url: "https://vercel.com/careers",
      salaryRange: "$170k - $210k",
      status: "PHONE_SCREEN" as const,
      source: "Referral",
      jobDescription: `Join the Vercel platform team to build the next generation of frontend infrastructure. Work on Next.js, Edge Functions, and serverless deployments.`,
      appliedDate: new Date("2026-06-25"),
    },
    {
      company: "Linear",
      role: "Full-Stack Engineer",
      location: "Remote (US/EU)",
      url: "https://linear.app/careers",
      salaryRange: "$160k - $200k",
      status: "APPLIED" as const,
      source: "Company site",
      appliedDate: new Date("2026-06-28"),
    },
    {
      company: "Notion",
      role: "Software Engineer - Growth",
      location: "San Francisco, CA",
      status: "SAVED" as const,
      source: "LinkedIn",
    },
    {
      company: "Render",
      role: "Backend Engineer",
      location: "San Francisco, CA",
      status: "REJECTED" as const,
      source: "LinkedIn",
      appliedDate: new Date("2026-06-15"),
    },
  ];

  const createdApps = [];
  for (const app of applications) {
    const created = await prisma.jobApplication.create({
      data: {
        ...app,
        userId: user.id,
        resumeId: resume.id,
        appliedDate: app.appliedDate || undefined,
      },
    });
    createdApps.push(created);
    console.log(`  ✓ Created application: ${created.company} - ${created.role} (${created.status})`);
  }

  // Add an interview for Stripe
  const stripeInterview = await prisma.interview.create({
    data: {
      applicationId: createdApps[0].id,
      userId: user.id,
      round: 1,
      type: "TECHNICAL",
      scheduledDate: new Date("2026-07-08T14:00:00Z"),
      durationMinutes: 60,
      location: "https://meet.google.com/abc-defg-hij",
      contactPerson: "Sarah Chen - Engineering Manager",
      notes: "Prepare system design for payment processing pipelines. Review distributed systems concepts.",
    },
  });
  console.log(`  ✓ Created interview: ${stripeInterview.type} round ${stripeInterview.round}`);

  const stripeInterview2 = await prisma.interview.create({
    data: {
      applicationId: createdApps[0].id,
      userId: user.id,
      round: 2,
      type: "CODING",
      scheduledDate: new Date("2026-07-10T10:00:00Z"),
      durationMinutes: 45,
      location: "https://stripe.hire.tech/coding",
      contactPerson: "Mike Rodriguez - Senior Engineer",
      notes: "LeetCode-style algorithms. Focus on arrays, strings, and dynamic programming.",
    },
  });
  console.log(`  ✓ Created interview: ${stripeInterview2.type} round ${stripeInterview2.round}`);

  // Add an interview for Vercel
  const vercelInterview = await prisma.interview.create({
    data: {
      applicationId: createdApps[1].id,
      userId: user.id,
      round: 1,
      type: "PHONE",
      scheduledDate: new Date("2026-07-03T11:00:00Z"),
      durationMinutes: 30,
      contactPerson: "Lee Robinson - VP of Engineering",
      notes: "Intro call. Be prepared to discuss past experience with Next.js and edge computing.",
    },
  });
  console.log(`  ✓ Created interview: ${vercelInterview.type} round ${vercelInterview.round}`);

  // Add follow-ups
  const followUps = [
    {
      applicationId: createdApps[0].id,
      userId: user.id,
      type: "THANK_YOU" as const,
      date: new Date("2026-07-08T15:00:00Z"),
      notes: "Send thank-you email to Sarah after technical interview",
    },
    {
      applicationId: createdApps[2].id,
      userId: user.id,
      type: "CHECK_IN" as const,
      date: new Date("2026-07-05T09:00:00Z"),
      notes: "Follow up on application status - its been a week since applying",
    },
  ];

  for (const fu of followUps) {
    await prisma.followUp.create({ data: fu });
  }
  console.log(`  ✓ Created ${followUps.length} follow-ups`);

  // Create a tailored resume version
  await prisma.resumeVersion.create({
    data: {
      resumeId: resume.id,
      userId: user.id,
      name: "Tailored for Stripe - Senior Frontend Engineer",
      content: `**Alex Hunter**\nalex@example.com | linkedin.com/in/alexhunter | San Francisco, CA\n\n## Professional Summary\nSenior frontend-focused engineer with 6+ years of experience building high-scale web applications and developer tools. Proven track record of leading migrations, improving performance, and shipping features used by millions.\n\n## Skills\nTypeScript, React, Next.js, Node.js, PostgreSQL, Prisma, Docker, AWS, GraphQL, CI/CD, Testing, Frontend Performance Optimization\n\n## Experience\n### TechCorp | Senior Software Engineer | Jan 2022 — Present\n- Led migration of legacy monolith to microservices, reducing deployment time by 80% and improving developer velocity\n- Built real-time collaboration features serving 50k+ daily active users with React and WebSockets\n- Reduced frontend bundle size by 45% through code splitting and lazy loading strategies\n- Mentored 4 engineers through structured code reviews and pair programming\n\n### StartupXYZ | Full-Stack Developer | Mar 2020 — Dec 2021\n- Built customer-facing dashboard in React/TypeScript, improving user engagement by 35%\n- Architected RESTful API layer handling 1M+ requests/day with 99.9% uptime\n- Implemented automated CI/CD pipeline reducing release cycle from 2 weeks to daily\n\n### WebAgency | Junior Developer | Jun 2018 — Feb 2020\n- Developed responsive web applications for 10+ clients using React\n- Created reusable component library adopted by 5 project teams\n\n## Education\n### BS Computer Science | University of California, Berkeley | 2018`,
      jobTitle: "Senior Frontend Engineer",
      company: "Stripe",
      prompt: "Optimize for frontend engineering role at Stripe",
    },
  });
  console.log(`  ✓ Created tailored resume version`);

  console.log("\n✅ Seed complete!");
  console.log(`\n📋 Login: demo@jobtracker.app`);
  console.log(`🔑 Password: password123`);
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error("Seed failed:", e);
    await prisma.$disconnect();
    process.exit(1);
  });
