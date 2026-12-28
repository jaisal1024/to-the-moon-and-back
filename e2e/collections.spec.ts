import { expect, type Locator, test } from '@playwright/test';

// Works against seeded (CI) or migrated (local) content: it follows whatever
// collections the homepage lists instead of hardcoding slugs.

async function expectImagesLoaded(images: Locator) {
  await expect(images.first()).toBeVisible();
  await expect
    .poll(() => images.first().evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0))
    .toBe(true);
}

test('homepage shows collection covers from Payload', async ({ page }) => {
  await page.goto('/');

  const covers = page.locator('main a[href^="/collections/"]');
  await expect(covers.first()).toBeVisible();
  await expectImagesLoaded(page.locator('main img'));
});

test('a collection page renders its title and photos', async ({ page }) => {
  await page.goto('/');
  const href = await page.locator('main a[href^="/collections/"]').first().getAttribute('href');
  expect(href).toBeTruthy();

  const response = await page.goto(href!);
  expect(response?.status()).toBe(200);
  await expect(page.locator('main h1')).toBeVisible();
  await expectImagesLoaded(page.locator('main img'));
});

test('unknown collection slugs return 404', async ({ page }) => {
  const response = await page.goto('/collections/this-collection-does-not-exist');
  expect(response?.status()).toBe(404);
});

test('the about page lists collections', async ({ page }) => {
  await page.goto('/about');
  await expect(page.locator('a[href^="/collections/"]').first()).toBeAttached();
});

test('photos are stored files, never resized by the image optimizer', async ({ page }) => {
  for (const path of ['/', '/about', '/collections/seed-coast']) {
    await page.goto(path);
    const images = page.locator('main img');
    await expect(images.first()).toBeVisible();
    for (const img of await images.all()) {
      const name = `${path} ${await img.getAttribute('src')}`;
      // Lazy photos only load near the viewport.
      await img.scrollIntoViewIfNeeded();
      await expect
        .poll(() => img.evaluate((el: HTMLImageElement) => el.naturalWidth), { message: name })
        .toBeGreaterThan(0);
      expect(await img.evaluate((el: HTMLImageElement) => el.src + el.srcset), name).not.toContain('/_next/image');
    }
  }
});

test('photos ship a blur placeholder in the server HTML', async ({ request }) => {
  // The stored placeholder is inlined, so a preview paints before the photo downloads.
  for (const path of ['/', '/collections/seed-coast']) {
    const html = await (await request.get(path)).text();
    expect(html, path).toContain('data:image/webp;base64,');
  }
});
