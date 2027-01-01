import { expect, test } from '@playwright/test';

for (const width of [1280, 390]) {
  test(`question image controls persist into results at viewport width ${width}`, async ({ page }, testInfo) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/react-quiz-component/examples/photos/');
    const demo = page.locator('[data-example="photos"]');
    await demo.getByRole('button', { name: 'Start Quiz' }).click();
    const picture = demo.getByRole('img', { name: 'A purple square' });
    await expect(picture).toHaveCSS('height', '160px');
    await expect(picture).toHaveCSS('object-fit', 'contain');
    await expect.poll(() => picture.evaluate((image) => {
      const box = image.getBoundingClientRect();
      return box.width <= 320 && box.width <= image.parentElement!.getBoundingClientRect().width;
    })).toBe(true);
    await demo.getByLabel('Question image fit').selectOption('cover');
    await expect(picture).toHaveCSS('object-fit', 'cover');
    const before = await picture.boundingBox();
    await demo.getByRole('button', { name: 'Square', exact: true }).click();
    await demo.locator('.next-question-btn').click();
    const photoAnswer = demo.getByRole('img', { name: 'Blue circle' });
    await expect(photoAnswer).toHaveCSS('object-fit', 'contain');
    expect(await photoAnswer.evaluate((image) => image.classList.contains('question-image'))).toBe(false);
    await demo.getByRole('button', { name: 'Blue circle', exact: true }).click();
    await demo.locator('.next-question-btn').click();
    await expect(demo.getByText('You scored 20 out of 20.', { exact: true })).toBeVisible();
    await expect(picture).toHaveCSS('height', '160px');
    await expect(picture).toHaveCSS('object-fit', 'cover');
    expect((await picture.boundingBox())!.width).toBe(before!.width);
    await demo.getByLabel('Question image fit').selectOption('contain');
    await expect(picture).toHaveCSS('object-fit', 'contain');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await demo.screenshot({ path: testInfo.outputPath(`image-sizing-${width}.png`) });
  });
}

test('question image defaults preserve natural ratio and respect a smaller width cap', async ({ page }) => {
  await page.goto('/react-quiz-component/examples/photos/');
  const demo = page.locator('[data-example="photos"]');
  await demo.getByRole('button', { name: 'Start Quiz' }).click();
  await demo.locator('[style]').evaluate((wrapper) => wrapper.removeAttribute('style'));
  const picture = demo.getByRole('img', { name: 'A purple square' });
  await expect(picture).toHaveCSS('object-fit', 'contain');
  await expect.poll(() => picture.evaluate((element) => {
    const image = element as HTMLImageElement;
    const box = image.getBoundingClientRect();
    return Math.abs(box.width / box.height - image.naturalWidth / image.naturalHeight) < 0.01;
  })).toBe(true);
  await demo.locator('.react-quiz-container').evaluate((container) => {
    (container as HTMLElement).style.setProperty('--quiz-question-image-width', '500px');
    (container as HTMLElement).style.setProperty('--quiz-question-image-max-width', '120px');
  });
  await expect(picture).toHaveCSS('width', '120px');
  await expect(picture).toHaveCSS('height', '75px');
});
