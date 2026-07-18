import { test, expect, type Page } from "@playwright/test";

const TEST_USER = {
  name: "Interview Test User",
  email: `e2e-interviews-${Date.now()}@example.com`,
  password: "testpassword123",
};

async function login(page: Page) {
  await page.goto("/login");
  await page.getByLabel("Email").fill(TEST_USER.email);
  await page.getByLabel("Password").fill(TEST_USER.password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.waitForURL("/", { timeout: 15000 });
}

async function createApp(page: Page, company: string, role: string) {
  await page.goto("/applications/new");
  await page.getByLabel("Company *").fill(company);
  await page.getByLabel("Role *").fill(role);
  await page.getByRole("button", { name: "Save Application" }).click();

  // Wait for redirect to application detail page
  await page.waitForURL(/\/applications\/[^/]+$/, { timeout: 15000 });
}

async function addInterview(
  page: import("@playwright/test").Page,
  dateStr: string
) {
  // Open the dialog
  await page.getByRole("button", { name: "Add Interview" }).click();

  // Fill date/time
  await page.getByLabel("Date & Time *").fill(dateStr);

  // Submit — wait for the POST to complete
  const responsePromise = page.waitForResponse(
    (resp) =>
      resp.url().includes("/interviews") &&
      resp.request().method() === "POST" &&
      resp.status() === 201
  );
  await page.getByRole("button", { name: "Save Interview" }).click();
  await responsePromise;
}

test.describe("Interview Management", () => {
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

  test("interview tab shows empty state", async ({ page }) => {
    await createApp(page, "Empty State Co", "Product Manager");
    await expect(
      page.getByText("No interviews scheduled yet")
    ).toBeVisible();
  });

  test("schedule an interview through the dialog", async ({ page }) => {
    await createApp(page, "Schedule Test Inc", "Frontend Developer");

    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const dateStr = tomorrow.toISOString().slice(0, 16);

    await page.getByRole("button", { name: "Add Interview" }).click();
    await page.getByLabel("Date & Time *").fill(dateStr);
    await page.getByLabel("Duration (min)").fill("45");
    await page.getByLabel("Location / Link").fill("https://meet.google.com/test");
    await page.getByLabel("Interviewer").fill("Jane Smith");
    await page.getByLabel("Notes").fill("Prepare system design questions");

    // Submit and wait for POST response
    const responsePromise = page.waitForResponse(
      (resp) =>
        resp.url().includes("/interviews") &&
        resp.request().method() === "POST" &&
        resp.status() === 201
    );
    await page.getByRole("button", { name: "Save Interview" }).click();
    await responsePromise;

    // Verify interview details render
    await expect(page.getByText("Round 1")).toBeVisible();
    await expect(page.getByText("Video")).toBeVisible();
    await expect(page.getByText("Jane Smith")).toBeVisible();
    await expect(page.getByText("45 minutes")).toBeVisible();
  });

  test("schedule multiple interview rounds", async ({ page }) => {
    await createApp(page, "Multi Round Co", "Data Scientist");

    const nextWeek = new Date();
    nextWeek.setDate(nextWeek.getDate() + 7);
    const twoWeeks = new Date();
    twoWeeks.setDate(twoWeeks.getDate() + 14);

    // Add first interview
    await addInterview(page, nextWeek.toISOString().slice(0, 16));
    await expect(page.getByText("Round 1")).toBeVisible();

    // Add second interview
    await addInterview(page, twoWeeks.toISOString().slice(0, 16));
    await expect(page.getByText("Round 2")).toBeVisible();
  });

  test("mark interview as completed", async ({ page }) => {
    await createApp(page, "Complete Test Co", "QA Engineer");

    const nextMonth = new Date();
    nextMonth.setDate(nextMonth.getDate() + 30);
    await addInterview(page, nextMonth.toISOString().slice(0, 16));

    // Find the interview toggle button by its position in the interview card
    // The toggle is a Button with CheckCircle2 or XCircle icon inside the interview card
    const interviewSection = page.getByText("Round 1").locator("..");
    const toggleButton = interviewSection
      .locator("xpath=../../..")
      .getByRole("button")
      .last();

    // Click to toggle completed state — wait for PATCH response
    const patchResponse = page.waitForResponse(
      (resp) =>
        resp.url().includes("/interviews") &&
        resp.request().method() === "PATCH" &&
        resp.status() === 200
    );
    await toggleButton.click();
    await patchResponse;

    // Should show "Completed" badge
    await expect(page.getByText("Completed")).toBeVisible();
  });

  test("switch between application tabs", async ({ page }) => {
    await createApp(page, "Tab Test Corp", "Full Stack Developer");

    // Add notes
    await page.goto(page.url() + "/edit");
    await page.waitForURL(/\/edit/, { timeout: 10000 });
    await page.getByLabel("Notes").fill("Test notes content");
    await page.getByRole("button", { name: "Save Changes" }).click();
    await page.waitForURL(/\/applications\/[^/]+$/, { timeout: 15000 });

    // Notes tab
    await page.getByRole("tab", { name: "Notes" }).click();
    await expect(page.getByText("Test notes content")).toBeVisible();

    // Job Description tab (should show empty state)
    await page.getByRole("tab", { name: "Job Description" }).click();
    await expect(page.getByText("No job description added")).toBeVisible();

    // Follow-ups tab
    await page.getByRole("tab", { name: "Follow-ups" }).click();
    await expect(page.getByText("No follow-ups yet")).toBeVisible();

    // Interviews tab
    await page.getByRole("tab", { name: "Interviews" }).click();
    await expect(page.getByText("No interviews scheduled yet")).toBeVisible();
  });

  test("schedule a follow-up", async ({ page }) => {
    await createApp(page, "Follow Up Create Co", "Technical Writer");

    // Go to follow-ups tab
    await page.getByRole("tab", { name: "Follow-ups" }).click();

    // Open dialog
    await page.getByRole("button", { name: "Add Follow-up" }).click();

    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    await page.getByLabel("Date *").fill(tomorrow.toISOString().slice(0, 16));
    await page.getByLabel("Notes").fill("Send thank you email after interview");

    // Submit and wait for POST response
    const responsePromise = page.waitForResponse(
      (resp) =>
        resp.url().includes("/follow-ups") &&
        resp.request().method() === "POST" &&
        resp.status() === 201
    );
    await page.getByRole("button", { name: "Save Follow-up" }).click();
    await responsePromise;

    // Verify follow-up displays
    await expect(page.getByText("Email")).toBeVisible();
    await expect(
      page.getByText("Send thank you email after interview")
    ).toBeVisible();
  });
});
