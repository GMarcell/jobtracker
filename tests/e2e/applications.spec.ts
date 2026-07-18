import { test, expect, type Page } from "@playwright/test";

const TEST_USER = {
  name: "App Test User",
  email: `e2e-apps-${Date.now()}@example.com`,
  password: "testpassword123",
};

async function login(page: Page) {
  await page.goto("/login");
  await page.getByLabel("Email").fill(TEST_USER.email);
  await page.getByLabel("Password").fill(TEST_USER.password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.waitForURL("/", { timeout: 15000 });
}

test.describe("Applications", () => {
  test.beforeAll(async ({ browser }) => {
    const page = await browser.newPage();
    await page.goto("/signup");
    await page.getByLabel("Name").fill(TEST_USER.name);
    await page.getByLabel("Email").fill(TEST_USER.email);
    await page.getByLabel("Password").fill(TEST_USER.password);
    await page.getByRole("button", { name: "Create account" }).click();
    await expect(page).toHaveURL("/login", { timeout: 15000 });
    await page.close();
  });

  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test("applications page shows login redirect when not authenticated", async ({
    page,
  }) => {
    // Sign out via POST
    await page.evaluate(() =>
      fetch("/api/auth/signout", { method: "POST" })
    );
    await page.waitForTimeout(500);

    await page.goto("/applications");
    await expect(page).toHaveURL(/\/login/);
  });

  test("applications list page loads correctly when authenticated", async ({
    page,
  }) => {
    await page.goto("/applications");
    await expect(page.getByText("Applications")).toBeVisible();
    await expect(page.getByText("New Application")).toBeVisible();
  });

  test("create a new application through the UI", async ({ page }) => {
    await page.goto("/applications/new");

    await page.getByLabel("Company *").fill("Test Company Inc.");
    await page.getByLabel("Role *").fill("Senior Software Engineer");
    await page.getByLabel("Location").fill("San Francisco, CA");
    await page.getByLabel("Salary Range").fill("$150k - $200k");
    await page.getByLabel("Source").fill("LinkedIn");
    await page.getByLabel("Notes").fill("Exciting opportunity with great team");

    // Wait for POST to complete and redirect
    await page.getByRole("button", { name: "Save Application" }).click();
    await page.waitForURL(/\/applications\//, { timeout: 15000 });

    // Verify details render
    await expect(page.getByText("Senior Software Engineer")).toBeVisible();
    await expect(page.getByText("Test Company Inc.")).toBeVisible();
    await expect(page.getByText("San Francisco, CA")).toBeVisible();
    await expect(page.getByText("$150k - $200k")).toBeVisible();
    await expect(page.getByText("LinkedIn")).toBeVisible();
    await expect(page.getByText("Saved")).toBeVisible();
  });

  test("create application with job description", async ({ page }) => {
    await page.goto("/applications/new");

    const jd = `We are looking for a Senior Software Engineer to join our team.\n\nRequirements:\n- 5+ years experience with TypeScript\n- Experience with React and Next.js\n- Strong problem-solving skills`;

    await page.getByLabel("Company *").fill("JD Test Corp");
    await page.getByLabel("Role *").fill("Full Stack Engineer");
    await page.getByLabel("Job Description").fill(jd);
    await page.getByRole("button", { name: "Save Application" }).click();
    await page.waitForURL(/\/applications\//, { timeout: 15000 });

    // Navigate to job description tab and verify content
    await page.getByRole("tab", { name: "Job Description" }).click();
    await expect(page.getByText("TypeScript")).toBeVisible();
    await expect(page.getByText("Next.js")).toBeVisible();
  });

  test("update application status from detail page", async ({ page }) => {
    // Create an application first
    await page.goto("/applications/new");
    await page.getByLabel("Company *").fill("Status Test Inc");
    await page.getByLabel("Role *").fill("Backend Engineer");
    await page.getByRole("button", { name: "Save Application" }).click();
    await page.waitForURL(/\/applications\//, { timeout: 15000 });

    // Wait for the page to fully render
    await expect(page.getByText("Status Test Inc")).toBeVisible();

    // Click "Applied" status button — intercept the PATCH response
    const statusResponse = page.waitForResponse(
      (resp) =>
        resp.url().includes("/api/applications/") &&
        resp.url().includes("/interviews") === false &&
        resp.status() === 200
    );
    await page.getByRole("button", { name: "Applied" }).click();
    await statusResponse;

    // Wait for router.refresh() to re-render
    await expect(page.getByText("Applied")).toBeVisible({ timeout: 10000 });
  });

  test("navigate to edit application form", async ({ page }) => {
    await page.goto("/applications/new");
    await page.getByLabel("Company *").fill("Edit Test Corp");
    await page.getByLabel("Role *").fill("DevOps Engineer");
    await page.getByRole("button", { name: "Save Application" }).click();
    await page.waitForURL(/\/applications\//, { timeout: 15000 });

    // Click edit button
    await page.getByRole("link", { name: "Edit" }).click();
    await page.waitForURL(/\/applications\/.+\/edit/, { timeout: 10000 });

    await expect(page.getByText("Edit Application")).toBeVisible();
    await expect(
      page.getByText("DevOps Engineer at Edit Test Corp")
    ).toBeVisible();
  });
});
