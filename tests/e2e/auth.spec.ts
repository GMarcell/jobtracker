import { test, expect, type Page } from "@playwright/test";

const TEST_USER = {
  name: "Test User",
  email: `e2e-test-${Date.now()}@example.com`,
  password: "testpassword123",
};

async function signout(page: Page) {
  // NextAuth v5 requires POST to sign out
  await page.evaluate(() =>
    fetch("/api/auth/signout", { method: "POST" })
  );
  await page.goto("/login");
  await expect(page).toHaveURL("/login");
}

test.describe("Authentication", () => {
  test("login page loads with form elements", async ({ page }) => {
    await page.goto("/login");

    await expect(page.getByText("Welcome back")).toBeVisible();
    await expect(
      page.getByText("Sign in to your JobTracker account")
    ).toBeVisible();
    await expect(page.getByLabel("Email")).toBeVisible();
    await expect(page.getByLabel("Password")).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Sign in" })
    ).toBeVisible();
    await expect(page.getByRole("link", { name: "Sign up" })).toBeVisible();
  });

  test("signup page loads with form elements", async ({ page }) => {
    await page.goto("/signup");

    await expect(page.getByText("Create account")).toBeVisible();
    await expect(
      page.getByText("Start tracking your job applications")
    ).toBeVisible();
    await expect(page.getByLabel("Name")).toBeVisible();
    await expect(page.getByLabel("Email")).toBeVisible();
    await expect(page.getByLabel("Password")).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Create account" })
    ).toBeVisible();
    await expect(page.getByRole("link", { name: "Sign in" })).toBeVisible();
  });

  test("redirects unauthenticated users to login", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveURL(/\/login/);
  });

  test("navigation between login and signup works", async ({ page }) => {
    await page.goto("/login");
    await page.getByRole("link", { name: "Sign up" }).click();
    await expect(page).toHaveURL("/signup");
    await page.getByRole("link", { name: "Sign in" }).click();
    await expect(page).toHaveURL("/login");
  });

  test("full signup and login flow", async ({ page }) => {
    await page.goto("/signup");

    await page.getByLabel("Name").fill(TEST_USER.name);
    await page.getByLabel("Email").fill(TEST_USER.email);
    await page.getByLabel("Password").fill(TEST_USER.password);
    await page.getByRole("button", { name: "Create account" }).click();

    // Wait for POST to complete and redirect to login
    await page.waitForURL("/login", { timeout: 15000 });

    await page.getByLabel("Email").fill(TEST_USER.email);
    await page.getByLabel("Password").fill(TEST_USER.password);
    await page.getByRole("button", { name: "Sign in" }).click();

    // Wait for successful redirect to dashboard
    await page.waitForURL("/", { timeout: 15000 });
    await expect(page.getByText(/Welcome back/)).toBeVisible();
    await expect(page.getByText("Dashboard")).toBeVisible();
  });

  test("login fails with wrong password", async ({ page }) => {
    // Create a unique test user
    const uniqueEmail = `wrong-pw-${Date.now()}@example.com`;
    await page.goto("/signup");
    await page.getByLabel("Name").fill("Wrong PW User");
    await page.getByLabel("Email").fill(uniqueEmail);
    await page.getByLabel("Password").fill("correctpassword123");
    await page.getByRole("button", { name: "Create account" }).click();
    await page.waitForURL("/login", { timeout: 15000 });

    // Try wrong password
    await page.getByLabel("Email").fill(uniqueEmail);
    await page.getByLabel("Password").fill("wrongpassword123");
    await page.getByRole("button", { name: "Sign in" }).click();

    // Wait for error toast and verify we stay on login page
    await expect(page.getByText("Invalid email or password")).toBeVisible({
      timeout: 10000,
    });
    await expect(page).toHaveURL("/login");
  });

  test("logout clears session", async ({ page }) => {
    // Sign up and login
    const logoutEmail = `logout-test-${Date.now()}@example.com`;
    await page.goto("/signup");
    await page.getByLabel("Name").fill("Logout User");
    await page.getByLabel("Email").fill(logoutEmail);
    await page.getByLabel("Password").fill("testpassword123");
    await page.getByRole("button", { name: "Create account" }).click();
    await page.waitForURL("/login", { timeout: 15000 });

    await page.getByLabel("Email").fill(logoutEmail);
    await page.getByLabel("Password").fill("testpassword123");
    await page.getByRole("button", { name: "Sign in" }).click();
    await page.waitForURL("/", { timeout: 15000 });

    // Sign out via POST
    await signout(page);

    // Should redirect to login and block access to dashboard
    await page.goto("/");
    await expect(page).toHaveURL(/\/login/);
  });
});
