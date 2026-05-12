import { test, expect } from '@playwright/test';

test('Master Interface Audit', async ({ page }) => {
  // 1. LOGIN SCREEN AUDIT
  await page.goto('http://localhost:3000');
  console.log('--- SCREEN: LOGIN ---');
  await auditElements(page);

  // 2. DASHBOARD AUDIT
  await page.fill('input[type="email"]', 'admin@vscode-lab.com');
  await page.fill('input[type="password"]', 'admin123');
  await page.click('button:has-text("Sign In")');
  
  try {
    await page.waitForURL('**/dashboard', { timeout: 5000 });
  } catch (e) {
    console.log('Login failed. Full URL:', page.url());
    await page.screenshot({ path: 'login_error.png' });
    throw e;
  }
  console.log('\n--- SCREEN: DASHBOARD ---');
  await auditElements(page);

  // 3. USERS MANAGEMENT AUDIT
  await page.goto('http://localhost:3000/users');
  await page.waitForTimeout(1000);
  console.log('\n--- SCREEN: USER MANAGEMENT ---');
  await auditElements(page);

  // 4. SKILLS LIBRARY AUDIT
  await page.goto('http://localhost:3000/skills');
  console.log('\n--- SCREEN: SKILLS LIBRARY ---');
  await auditElements(page);
  
  // 5. FORGOT PASSWORD AUDIT
  await page.goto('http://localhost:3000/forgot-password');
  console.log('\n--- SCREEN: FORGOT PASSWORD ---');
  await auditElements(page);
});

async function auditElements(page) {
  const buttons = await page.locator('button').all();
  for (const btn of buttons) {
    const text = await btn.innerText();
    const id = await btn.getAttribute('id');
    console.log(`[Button] "${text || 'Icon Only'}" (ID: ${id || 'N/A'})`);
  }

  const inputs = await page.locator('input').all();
  for (const input of inputs) {
    const placeholder = await input.getAttribute('placeholder');
    const type = await input.getAttribute('type');
    console.log(`[Input] Type: ${type}, Placeholder: "${placeholder || 'N/A'}"`);
  }

  const links = await page.locator('a').all();
  for (const link of links) {
    const text = await link.innerText();
    const href = await link.getAttribute('href');
    console.log(`[Link] "${text}" -> ${href}`);
  }
}
