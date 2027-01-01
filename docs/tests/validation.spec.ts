import { expect, test } from '@playwright/test';

test('invalid quiz shows preflight and reported errors, then recovers with corrected data', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/react-quiz-component/examples/validation/');
  const demo = page.locator('[data-example="validation"]');
  await expect(demo.getByText('Preflight errors: 1')).toBeVisible();
  await expect(demo.getByText('Reported errors: 1')).toBeVisible();
  await expect(demo.getByRole('alert')).toContainText('Quiz must contain at least one question.');
  await demo.getByRole('button', { name: 'Load valid quiz' }).click();
  await expect(demo.getByRole('alert')).toHaveCount(0);
  await expect(demo.getByText('Preflight errors: 0')).toBeVisible();
  await expect(demo.getByText('Reported errors: 0')).toBeVisible();
  await demo.getByRole('button', { name: 'Start Quiz' }).click();
  await expect(demo.getByRole('button', { name: 'useState', exact: true })).toBeVisible();
  expect(errors).toEqual([]);
});
