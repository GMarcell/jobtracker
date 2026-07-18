import { test, expect } from "@playwright/test";

test.describe("Dashboard (authenticated)", () => {
  test.use({
    // Pre-set session cookie so we can test dashboard without logging in
    storageState: undefined,
  });

  test("dashboard redirects to login when not authenticated", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveURL(/\/login/);
  });

  test("applications page redirects to login when not authenticated", async ({ page }) => {
    await page.goto("/applications");
    await expect(page).toHaveURL(/\/login/);
  });

  test("resume page redirects to login when not authenticated", async ({ page }) => {
    await page.goto("/resume");
    await expect(page).toHaveURL(/\/login/);
  });

  test("tailor page redirects to login when not authenticated", async ({ page }) => {
    await page.goto("/tailor");
    await expect(page).toHaveURL(/\/login/);
  });
});
