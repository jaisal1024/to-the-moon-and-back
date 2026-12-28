import { expect, test } from '@playwright/test';

// Safari collapses a stretched grid item to 0x0 when only its aspect ratio gives it a size.
test('every photo on the about page takes up space', async ({ page }) => {
  await page.goto('/about');
  const photos = page.locator('main [data-grow] img');
  await expect(photos).toHaveCount(4);
  for (const photo of await photos.all()) {
    const box = await photo.boundingBox();
    expect(box?.width, 'width').toBeGreaterThan(50);
    expect(box?.height, 'height').toBeGreaterThan(50);
  }
});
