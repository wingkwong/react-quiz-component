import { expect, test } from '@playwright/test';

test('built-in retake starts a fresh shuffled attempt and counts each completion once', async ({ page }) => {
  await page.goto('/react-quiz-component/examples/retake/');
  const demo = page.locator('[data-example="retake"]');
  for (let attempt = 1; attempt <= 2; attempt++) {
    await demo.getByRole('button', { name: 'Start Quiz' }).click();
    await expect(demo.getByRole('progressbar')).toHaveAttribute('value', '0');
    await expect(demo.locator('[aria-pressed="true"]')).toHaveCount(0);
    for (let question = 0; question < 2; question++) {
      if (await demo.getByRole('button', { name: 'useState', exact: true }).count()) {
        await demo.getByRole('button', { name: 'useState', exact: true }).click();
      } else {
        await demo.getByRole('button', { name: 'createRoot', exact: true }).click();
        await demo.getByRole('button', { name: 'renderToString', exact: true }).click();
      }
      await demo.locator('.next-question-btn').click();
    }
    await expect(demo.getByText(`Completed attempts: ${attempt}`)).toBeVisible();
    await expect(demo.getByText('You scored 30 out of 30.', { exact: true })).toBeVisible();
    await demo.getByRole('button', { name: 'Practice again' }).click();
    await expect(demo.getByRole('button', { name: 'Start Quiz' })).toBeFocused();
    await expect(demo.getByText(`Completed attempts: ${attempt}`)).toBeVisible();
  }
});
