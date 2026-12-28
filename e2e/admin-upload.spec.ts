import { expect, test } from '@playwright/test';
import sharp from 'sharp';

import { signIn } from './support/admin';

type MediaDoc = {
  id: number;
  url: string;
  thumbnailURL?: string | null;
  blurDataUrl?: string | null;
  sizes: Record<string, { url?: string | null; width?: number | null; mimeType?: string | null }>;
};

test('admin upload goes browser to Blob storage and generates sizes', async ({ page }) => {
  await signIn(page);

  const alt = `e2e upload ${Date.now()}`;
  const image = await sharp({ create: { width: 1800, height: 1200, channels: 3, background: '#3a7d44' } })
    .jpeg()
    .toBuffer();

  await page.goto('/admin/collections/media/create');
  await page
    .locator('input[type="file"]')
    .setInputFiles({ name: 'e2e-upload.jpg', mimeType: 'image/jpeg', buffer: image });
  await page.locator('input[name="alt"]').fill(alt);
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page).toHaveURL(/\/admin\/collections\/media\/\d+/, { timeout: 30000 });

  const found = await page.request.get(`/api/media?where[alt][equals]=${encodeURIComponent(alt)}&depth=0`);
  const [doc] = ((await found.json()) as { docs: MediaDoc[] }).docs;
  expect(doc, 'uploaded media document').toBeTruthy();

  // With a Blob token set, files are served from Blob (the emulator locally and in
  // CI), not from Payload's own /api/media/file route.
  expect(doc.url).not.toContain('/api/media/file/');
  for (const url of [doc.url, doc.thumbnailURL, doc.sizes.w400?.url, doc.sizes.w1600?.url, doc.sizes.w2560?.url]) {
    expect(url, 'stored URL').toBeTruthy();
    expect((await page.request.get(url!)).status(), url!).toBe(200);
  }

  // Sizes are WebP, and one wider than the original keeps the original's width.
  expect(doc.sizes.w1600).toMatchObject({ width: 1600, mimeType: 'image/webp' });
  expect(doc.sizes.w2560).toMatchObject({ width: 1800, mimeType: 'image/webp' });

  // The blur placeholder is generated server-side even though the file went browser to Blob.
  expect(doc.blurDataUrl).toMatch(/^data:image\/webp;base64,/);

  await page.request.delete(`/api/media/${doc.id}`);
});

test('two uploads with the same filename keep separate files', async ({ page }) => {
  await signIn(page);
  const name = `same-name-${Date.now()}.jpg`;
  const upload = async (background: string) => {
    const buffer = await sharp({ create: { width: 600, height: 400, channels: 3, background } })
      .jpeg()
      .toBuffer();
    await page.goto('/admin/collections/media/create');
    await page.locator('input[type="file"]').setInputFiles({ name, mimeType: 'image/jpeg', buffer });
    await page.locator('input[name="alt"]').fill(`${name} ${background}`);
    await page.getByRole('button', { name: 'Save' }).click();
    await expect(page).toHaveURL(/\/admin\/collections\/media\/\d+/, { timeout: 30000 });
    const doc = (await (
      await page.request.get(`/api/media/${page.url().split('/').pop()}?depth=0`)
    ).json()) as MediaDoc;
    return { doc, buffer };
  };

  const uploads = [await upload('#ff0000'), await upload('#0000ff')];
  for (const { doc, buffer } of uploads) {
    const stored = await page.request.get(doc.url);
    expect(stored.status(), doc.url).toBe(200);
    expect((await stored.body()).equals(buffer), `${doc.url} is the photo that was uploaded`).toBe(true);
  }
  for (const { doc } of uploads) await page.request.delete(`/api/media/${doc.id}`);
});
