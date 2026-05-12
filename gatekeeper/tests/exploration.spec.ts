import { test, expect } from '@playwright/test';

test('forensic exploration of vscodelab enterprise suite', async ({ page }) => {
  // 1. Authentication
  console.log('🏁 Starting Forensic Audit...');
  await page.goto('http://localhost:3000/login');
  
  await page.fill('input[type="email"]', 'admin@vscode-lab.com');
  await page.fill('input[type="password"]', 'admin123');
  await page.click('button[type="submit"]');

  await page.waitForURL(/.*dashboard/, { timeout: 60000 });
  console.log('✅ Auth: Command Center accessed');

  // 2. Accessibility: Skip Link (Post-Login)
  console.log('🔍 Testing Accessibility Landmarks...');
  await page.keyboard.press('Tab');
  // Wait for it to become visible via focus
  const skipLink = page.locator('a:has-text("Skip to Content")');
  await expect(skipLink).toBeFocused();
  console.log('✅ Accessibility: Skip Link focus verified');

  // 3. Multi-Theme Audit
  console.log('🎨 Auditing Visual Systems...');
  const themeSwitcher = page.locator('button[aria-label*="theme"]');
  await expect(themeSwitcher).toHaveCount(3);
  
  // Test Slate (Intermediate) Theme
  await page.click('button[aria-label="Switch to Slate theme"]');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'intermediate');
  await page.screenshot({ path: 'audit_slate_theme.png' });
  
  // Test Arctic (Light) Theme
  await page.click('button[aria-label="Switch to Arctic theme"]');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.screenshot({ path: 'audit_arctic_theme.png' });

  // 4. Bento Dashboard & Quick Operations Audit
  console.log('📊 Auditing Bento Dashboard...');
  await page.waitForSelector('text=Quick Operations');
  const quickActions = page.locator('.glass-card >> a, .glass-card >> button');
  console.log(`📊 Found interactive elements in Bento Grid`);
  await page.screenshot({ path: 'audit_dashboard_bento.png' });

  // 5. AI Agency Hub Audit (Full Screen)
  console.log('🧠 Auditing AI Agency Hub (Full Screen Mode)...');
  await page.click('button:has-text("AI Lab")');
  await page.waitForSelector('text=AI LABS SUPERCORE');
  await expect(page.locator('text=Agency Hub Active')).toBeVisible();
  await page.screenshot({ path: 'audit_ai_labs.png' });
  
  // Test Escape Key
  await page.keyboard.press('Escape');
  await expect(page.locator('text=AI LABS SUPERCORE')).not.toBeVisible();
  console.log('✅ UX: AI Escape handling verified');

  // 6. Specialized Roles Audit
  console.log('👥 Auditing User Management & Roles...');
  await page.click('nav >> text=User Access');
  await page.waitForSelector('text=User Management');
  
  const roleSelect = page.locator('select');
  await expect(roleSelect).toContainText('QA Engineer');
  await expect(roleSelect).toContainText('Release Deployer');
  console.log('✅ RBAC: Specialized roles verified in UI');

  console.log('🚀 Forensic audit complete. Generating Comprehensive Test Plan...');
});
