import { chromium } from '@playwright/test';

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.setViewportSize({ width: 1280, height: 800 });
  
  console.log('Logging in...');
  await page.goto('http://localhost:3000/login');
  await page.fill('input[type="email"]', 'admin@vscode-lab.com');
  await page.fill('input[type="password"]', 'admin123');
  await page.click('button[type="submit"]');
  
  console.log('Waiting for Dashboard...');
  await page.waitForURL(/.*admin\/dashboard/);
  await page.waitForTimeout(2000); // Wait for animations
  
  await page.screenshot({ path: 'admin_dashboard_forensic.png', fullPage: true });
  console.log('Screenshot captured: admin_dashboard_forensic.png');
  
  await browser.close();
})();
