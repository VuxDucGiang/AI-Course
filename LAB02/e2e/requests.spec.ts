import { expect, test } from '@playwright/test';

test('resident can create a maintenance request and delete it', async ({ page }) => {
  await page.goto('/');

  await page.getByLabel(/title/i).fill('E2E Test Light');
  await page.getByLabel(/room/i).fill('D-404');
  await page.getByLabel(/description/i).fill('Flickering bulb');
  await page.getByRole('button', { name: /submit request/i }).click();

  await expect(page.getByRole('heading', { name: 'E2E Test Light' })).toBeVisible();

  const card = page.locator('article', { hasText: 'E2E Test Light' });
  await card.getByRole('button', { name: /delete/i }).click();

  await expect(page.getByRole('heading', { name: 'E2E Test Light' })).toHaveCount(0);
});
