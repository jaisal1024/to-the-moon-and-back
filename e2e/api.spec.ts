import { expect, test } from '@playwright/test';

test.describe('Revalidation API', () => {
  test('revalidateRoute endpoint handles unauthorized requests', async ({ request }) => {
    const response = await request.post('/api/revalidateRoute', {
      headers: { secret: 'wrong-secret', route: '/' },
    });
    expect(response.status()).toBe(401);
  });

  test('revalidateRoute endpoint refuses a missing or empty secret', async ({ request }) => {
    const missing = await request.post('/api/revalidateRoute', { headers: { route: '/' } });
    expect(missing.status()).toBe(401);
    const empty = await request.post('/api/revalidateRoute', { headers: { secret: '', route: '/' } });
    expect(empty.status()).toBe(401);
  });

  test('revalidateRoute endpoint handles valid requests', async ({ request }) => {
    const response = await request.post('/api/revalidateRoute', {
      headers: {
        secret: process.env.REVALIDATE_SECRET || '',
        route: '/',
      },
    });
    // This will pass if the secret matches what the dev server is using
    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body.message).toBe('Revalidated /');
  });
});
