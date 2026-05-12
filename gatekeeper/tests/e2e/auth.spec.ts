import { test, expect } from "@playwright/test";

const BASE = "http://localhost:3000";

test.describe("Login Page", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(`${BASE}/login`);
    await page.waitForLoadState("networkidle");
  });

  test("renders login form with all elements", async ({ page }) => {
    await expect(page.locator("h1")).toContainText("Welcome back");
    await expect(page.locator('input[type="email"]')).toBeVisible();
    await expect(page.locator('input[type="password"]')).toBeVisible();
    await expect(page.getByRole("button", { name: "Sign In" })).toBeVisible();
    await expect(page.getByText("RECOVER")).toBeVisible();
    await expect(page.getByText("Request Invitation")).toBeVisible();
  });

  test("password show/hide toggle works", async ({ page }) => {
    const passwordInput = page.locator('input[type="password"]');
    const toggle = page.getByText("Show");

    await expect(passwordInput).toBeVisible();
    await toggle.click();
    await expect(page.locator('input[type="text"]')).toBeVisible();
    await page.getByText("Hide").click();
    await expect(passwordInput).toBeVisible();
  });

  test("shows error on invalid credentials", async ({ page }) => {
    await page.locator('input[type="email"]').fill("wrong@test.com");
    await page.locator('input[type="password"]').fill("wrongpass");
    await page.getByRole("button", { name: "Sign In" }).click();
    await expect(page.getByText("Invalid credentials")).toBeVisible({ timeout: 5000 });
  });

  test("forgot password link navigates correctly", async ({ page }) => {
    await page.getByText("RECOVER").click();
    await expect(page).toHaveURL(/\/forgot-password/);
    await expect(page.getByText("Recover Password")).toBeVisible();
  });
});

test.describe("Forgot Password Page", () => {
  test("renders forgot password form", async ({ page }) => {
    await page.goto(`${BASE}/forgot-password`);
    await page.waitForLoadState("networkidle");

    await expect(page.getByText("Recover Password")).toBeVisible();
    await expect(page.locator('input[type="email"]')).toBeVisible();
    await expect(page.getByRole("button", { name: "Send Recovery Link" })).toBeVisible();
  });
});

test.describe("Protected Routes", () => {
  const protectedRoutes = [
    { path: "/dashboard", name: "Dashboard" },
    { path: "/projects", name: "Projects" },
    { path: "/activity", name: "Activity" },
    { path: "/admin", name: "Admin" },
    { path: "/admin/dashboard", name: "Admin Dashboard" },
  ];

  for (const route of protectedRoutes) {
    test(`redirects unauthenticated users from ${route.name}`, async ({ page }) => {
      await page.goto(`${BASE}${route.path}`);
      await page.waitForLoadState("networkidle");
      await expect(page).toHaveURL(/\/login/);
    });
  }
});

test.describe("Register Page", () => {
  test("shows invalid invitation without token", async ({ page }) => {
    await page.goto(`${BASE}/register`);
    await page.waitForLoadState("networkidle");

    await expect(page.getByText("Invalid Invitation")).toBeVisible();
    await expect(page.getByText("Go to Login")).toBeVisible();
  });
});
