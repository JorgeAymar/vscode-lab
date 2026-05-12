import { test, expect } from '@playwright/test';

test.describe('Dashboard Design Parity Audit', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:3000/login');
    // Clear localStorage to reset theme
    await page.evaluate(() => localStorage.clear());
    await page.reload();
    const body = await page.innerText('body');
    if (body.includes('Sign In')) {
      await page.fill('input[type="email"]', 'admin@vscode-lab.com');
      await page.fill('input[type="password"]', 'admin123');
      await page.click('button:has-text("Sign In")');
      await page.waitForURL('**/dashboard');
    }
  });

  test('should match the Arctic Platform reference design', async ({ page }) => {
    // Debug: Check theme
    const theme = await page.getAttribute('html', 'data-theme');
    console.log('Current Theme:', theme);

    // 1. Sidebar Validation
    const sidebar = page.locator('aside').first();
    await expect(sidebar).toBeVisible();
    
    // Check lavender background
    const sidebarBg = await sidebar.evaluate(el => {
      const style = window.getComputedStyle(el);
      return style.backgroundColor;
    });
    console.log('Sidebar BG:', sidebarBg);
    // rgb(243, 244, 255) is #f3f4ff
    // If it fails, we will see what it actually is
    expect(sidebarBg).toBe('rgb(243, 244, 255)');

    // Check brand text
    await expect(page.locator('h1', { hasText: 'Arctic Platform' })).toBeVisible();
    await expect(page.locator('p', { hasText: 'Enterprise Suite' })).toBeVisible();

    // 2. Top Header Validation
    const header = page.locator('header');
    await expect(header).toBeVisible();
    await expect(page.locator('input[placeholder*="Search systems"]')).toBeVisible();
    await expect(page.locator('nav >> text=Overview')).toBeVisible();
    await expect(page.locator('button:has-text("Deploy")')).toBeVisible();

    // 3. Main Content Titles
    await expect(page.locator('h1', { hasText: 'System Dashboard' })).toBeVisible();
    await expect(page.locator('text=Live Updates')).toBeVisible();

    // 4. Card Validation: Health Monitor
    await expect(page.locator('text=System Health Monitor')).toBeVisible();
    await expect(page.locator('text=CPU Usage')).toBeVisible();

    // 5. Card Validation: Build Smarter
    const buildSmarter = page.locator('#build-smarter-card');
    await expect(buildSmarter).toBeVisible();
    const buildSmarterBg = await buildSmarter.evaluate(el => window.getComputedStyle(el).backgroundColor);
    // Indigo-600 or #4f46e5 is rgb(79, 70, 229)
    expect(buildSmarterBg).toBe('rgb(79, 70, 229)');

    // 6. Active Generations
    await expect(page.locator('h3', { hasText: 'Aurora CRM' })).toBeVisible();
    await expect(page.locator('h3', { hasText: 'Zenith Analytics' })).toBeVisible();
    await expect(page.locator('h3', { hasText: 'Titan Logistics' })).toBeVisible();

    // 7. Activity & Usage
    await expect(page.locator('text=Recent Infrastructure Activity')).toBeVisible();
    await expect(page.locator('text=Global Usage')).toBeVisible();
    await expect(page.locator('text=1,284,092')).toBeVisible();
  });
});
