import { test, expect } from "@playwright/test";

const BASE = "http://localhost:3000";

test.describe("Skills Page", () => {
  test("loads skills library with categories", async ({ page }) => {
    await page.goto(`${BASE}/skills`);
    await page.waitForLoadState("networkidle");

    await expect(page.getByText("Skills Library")).toBeVisible();
    await expect(page.getByText(/Engineering/)).toBeVisible();
    await expect(page.getByText(/Design/)).toBeVisible();
    await expect(page.getByText(/Marketing/)).toBeVisible();
  });
});

test.describe("AI Lab", () => {
  test("loads and shows chat interface", async ({ page }) => {
    await page.goto(`${BASE}/ai-lab`);
    await page.waitForLoadState("networkidle");

    await expect(page.getByText("AI Lab")).toBeVisible();
    await expect(page.getByText("Ready to help")).toBeVisible();
  });
});

test.describe("Login Flow", () => {
  test("successful login shows dashboard content", async ({ page }) => {
    await page.goto(`${BASE}/login`);
    await page.waitForLoadState("networkidle");

    await page.locator('input[type="email"]').fill("admin@vscode-lab.com");
    await page.locator('input[type="password"]').fill("admin123");
    await page.getByRole("button", { name: "Sign In" }).click();
    await page.waitForTimeout(3000);

    // Login uses client-side redirect with router.push
    await expect(page.locator("body")).toContainText("VSCode Lab");
    await expect(page.locator("body")).toContainText("Dashboard");
  });

  test("navbar shows after login", async ({ page }) => {
    await page.goto(`${BASE}/login`);
    await page.waitForLoadState("networkidle");

    await page.locator('input[type="email"]').fill("admin@vscode-lab.com");
    await page.locator('input[type="password"]').fill("admin123");
    await page.getByRole("button", { name: "Sign In" }).click();
    await page.waitForTimeout(3000);

    await expect(page.getByText("VSCode Lab")).toBeVisible();
    await expect(page.getByText("Dashboard")).toBeVisible();
    await expect(page.getByText("Projects")).toBeVisible();
    await expect(page.getByText("Activity")).toBeVisible();
    await expect(page.getByText("AI Lab")).toBeVisible();
    await expect(page.getByText("Sign out")).toBeVisible();
  });

  test("can navigate to projects page after login", async ({ page }) => {
    await page.goto(`${BASE}/login`);
    await page.waitForLoadState("networkidle");

    await page.locator('input[type="email"]').fill("admin@vscode-lab.com");
    await page.locator('input[type="password"]').fill("admin123");
    await page.getByRole("button", { name: "Sign In" }).click();
    await page.waitForTimeout(3000);

    await page.goto(`${BASE}/projects`);
    await page.waitForLoadState("networkidle");

    await expect(page.getByText("Your development environments")).toBeVisible();
  });

  test("project creation flow works", async ({ page }) => {
    await page.goto(`${BASE}/login`);
    await page.waitForLoadState("networkidle");

    await page.locator('input[type="email"]').fill("admin@vscode-lab.com");
    await page.locator('input[type="password"]').fill("admin123");
    await page.getByRole("button", { name: "Sign In" }).click();
    await page.waitForTimeout(3000);

    await page.goto(`${BASE}/projects`);
    await page.waitForLoadState("networkidle");

    // Use JS click to bypass Playwright navbar hit-test detection
    await page.evaluate('document.querySelector("button.btn-primary")?.click()');
    await expect(page.getByPlaceholder("Project name (e.g. my-api, frontend-v2)")).toBeVisible();

    await page.locator('input[placeholder*="Project name"]').fill("e2e-test-project");
    await page.getByRole("button", { name: "Create" }).click();
    await page.waitForTimeout(2000);

    await expect(page.locator("body")).toContainText("e2e-test-project");
  });

  test("admin can access admin panel", async ({ page }) => {
    await page.goto(`${BASE}/login`);
    await page.waitForLoadState("networkidle");

    await page.locator('input[type="email"]').fill("admin@vscode-lab.com");
    await page.locator('input[type="password"]').fill("admin123");
    await page.getByRole("button", { name: "Sign In" }).click();
    await page.waitForTimeout(3000);

    await page.goto(`${BASE}/admin`);
    await page.waitForLoadState("networkidle");

    await expect(page.getByText("System Administration")).toBeVisible();
  });
});
