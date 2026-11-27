import { test, expect } from '@playwright/test';

test.use({ video: 'on' });

test('The folded sheet starts inside the pocket and clears it before the greeting', async ({ page }, info) => {
  await page.goto('./');
  await page.getByRole('button', { name: 'Открыть письмо', exact: true }).click();
  const scene = page.locator('#envelope');
  const seatedFrame = await page.waitForFunction(() => {
    if (document.querySelector('#envelope')?.getAttribute('data-opening-step') !== 'seated') return false;
    const paper = document.querySelector('.extracted-sheet')!.getBoundingClientRect();
    const pocket = document.querySelector('.envelope-front')!.getBoundingClientRect();
    return { paperTop: paper.top, paperBottom: paper.bottom, pocketTop: pocket.top, pocketBottom: pocket.bottom, height: pocket.height };
  });
  const seated = await seatedFrame.jsonValue();
  if (!seated) throw new Error('The resting sheet was not observed');
  expect(seated.paperTop).toBeGreaterThan(seated.pocketTop);
  expect(seated.paperBottom).toBeLessThan(seated.pocketBottom);
  await page.screenshot({ path: `test-results/${info.project.name}-envelope-seated.png` });

  // Sample actual positions during the pull: paper rises while the shell moves down.
  await page.waitForFunction(start => {
    const paper = document.querySelector('.extracted-sheet')?.getBoundingClientRect();
    const pocket = document.querySelector('.envelope-front')?.getBoundingClientRect();
    return paper && pocket && paper.top < start.paperTop - start.height * .12 && pocket.top > start.pocketTop + start.height * .12;
  }, seated);
  await page.screenshot({ path: `test-results/${info.project.name}-envelope-extracting.png` });

  await expect(scene).toHaveAttribute('data-opening-step', 'free');
  const gap = await page.evaluate(() => {
    const paper = document.querySelector('.extracted-sheet')!.getBoundingClientRect();
    const pocket = document.querySelector('.envelope-front')!.getBoundingClientRect();
    return pocket.top - paper.bottom;
  });
  expect(gap).toBeGreaterThan(10);
  await page.screenshot({ path: `test-results/${info.project.name}-envelope-free.png` });
  await expect(page.locator('.personal-letter')).toBeVisible();
  await expect(page.locator('.album-invitation')).toBeEnabled();

  // Restart in the middle of the opposing movements, not just before they begin.
  await page.locator('.experience-settings > summary').click();
  await page.getByRole('button', { name: 'Открыть подарок заново', exact: true }).click();
  await page.locator('.experience-settings > summary').click();
  await page.getByRole('button', { name: 'Открыть письмо', exact: true }).click();
  await expect(scene).toHaveAttribute('data-opening-step', 'extracting');
  await page.locator('.experience-settings > summary').click();
  await page.getByRole('button', { name: 'Открыть подарок заново', exact: true }).click();
  await expect(scene).toHaveAttribute('data-opening-step', 'sealed');
  await expect(page.locator('.experience')).toHaveAttribute('data-sequence-busy', 'false');
  const restored = await page.evaluate(() => {
    const pocket = document.querySelector('.envelope-front')!.getBoundingClientRect();
    const rear = document.querySelector('.envelope-rear')!.getBoundingClientRect();
    return Math.abs(pocket.top - rear.top);
  });
  expect(restored).toBeLessThan(1);
});
