import { test, expect } from '@playwright/test';
import { attachConsoleCapture, login, uniq } from './helpers';

test.describe('Users (admin)', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test('users page lists seeded members', async ({ page }) => {
    const errors = attachConsoleCapture(page);
    await page.goto('/users');
    await expect(page.getByText('admin@vscode-lab.com').first()).toBeVisible({ timeout: 5000 });
    await expect(page.getByText('coder@vscode-lab.com').first()).toBeVisible();
    expect(errors).toEqual([]);
  });

  test('Invite by Email modal: role select has no legacy "user" option', async ({ page }) => {
    await page.goto('/users');
    await page.getByRole('button', { name: /^invite by email$/i }).click();
    const modal = page.locator('form').last();
    await expect(modal.locator('h2', { hasText: /invite by email/i })).toBeVisible();
    const opts = await modal.locator('select option').allTextContents();
    expect(opts.map((o) => o.toLowerCase().trim())).toEqual(
      expect.arrayContaining(['developer', 'qa', 'deployer', 'admin']),
    );
    expect(opts.map((o) => o.toLowerCase().trim())).not.toContain('user');
  });

  test('Invite by Email surfaces inviteLink when SMTP is unset', async ({ page }) => {
    const inviteEmail = uniq('invitee') + '@example.com';
    await page.goto('/users');
    await page.getByRole('button', { name: /^invite by email$/i }).click();
    const modal = page.locator('form').last();
    await modal.locator('input[type=email]').fill(inviteEmail);
    await Promise.all([
      page.waitForResponse((r) => r.url().endsWith('/api/admin/invitations') && r.request().method() === 'POST'),
      modal.getByRole('button', { name: /send invitation/i }).click(),
    ]);
    await expect(modal.getByText(/register\?token=|smtp not configured/i)).toBeVisible({ timeout: 5000 });
  });

  test('Invite by Email rejects invalid email', async ({ page }) => {
    await page.goto('/users');
    await page.getByRole('button', { name: /^invite by email$/i }).click();
    const modal = page.locator('form').last();
    await modal.locator('input[type=email]').fill('not-an-email');
    await modal.getByRole('button', { name: /send invitation/i }).click();
    // HTML5 validation will block; check that we are still on the modal.
    await expect(modal).toBeVisible();
  });
});
