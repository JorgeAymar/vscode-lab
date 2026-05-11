import { test, expect } from '@playwright/test';

test('audit app structure', async ({ page }) => {
  // 1. Audit Login
  await page.goto('http://localhost:3000');
  console.log('--- AUDIT: LOGIN PAGE ---');
  const loginInputs = await page.locator('input').all();
  for (const input of loginInputs) {
    console.log(`Input found: ${await input.getAttribute('type')} - ${await input.getAttribute('placeholder')}`);
  }
  const loginButtons = await page.locator('button').all();
  for (const btn of loginButtons) {
    console.log(`Button found: ${await btn.innerText()}`);
  }

  // 2. Login
  await page.fill('input[type="email"]', 'admin@vscode-lab.com');
  await page.fill('input[type="password"]', 'admin123');
  await page.click('button');
  await page.waitForURL('**/dashboard');

  // 3. Audit Dashboard
  console.log('\n--- AUDIT: DASHBOARD ---');
  const dashboardButtons = await page.locator('button').all();
  for (const btn of dashboardButtons) {
     console.log(`Dashboard Button: ${await btn.innerText()}`);
  }

  // 4. Audit Users
  await page.goto('http://localhost:3000/users');
  await page.waitForTimeout(1000);
  console.log('\n--- AUDIT: USERS ADMIN ---');
  const userRows = await page.locator('tr').count();
  console.log(`User rows detected: ${userRows}`);
  const userActions = await page.locator('button').all();
  for (const btn of userActions) {
     console.log(`User Action: ${await btn.innerText()}`);
  }

  // 5. Audit Skills
  await page.goto('http://localhost:3000/skills');
  console.log('\n--- AUDIT: SKILLS LIBRARY ---');
  const skillCategories = await page.locator('aside button').all();
  for (const cat of skillCategories) {
     console.log(`Skill Category: ${await cat.innerText()}`);
  }
});
