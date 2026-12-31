import { afterEach, beforeEach, expect, it, vi } from 'vitest';

const load = async (vars: Record<string, string>) => {
  Object.entries(vars).forEach(([key, value]) => vi.stubEnv(key, value));
  return (await import('./env.schema')).env;
};

beforeEach(() => {
  vi.resetModules();
  vi.stubEnv('DATABASE_URL', 'postgres://localhost:5432/test');
  vi.stubEnv('PAYLOAD_SECRET', 'p'.repeat(32));
});
afterEach(() => vi.unstubAllEnvs());

it('rejects a short REVALIDATE_SECRET on Vercel', async () => {
  await expect(load({ VERCEL: '1', REVALIDATE_SECRET: 'local-dev-revalidate-secret' })).rejects.toThrow(
    'REVALIDATE_SECRET must be at least 32 characters',
  );
});

it('accepts a long REVALIDATE_SECRET, or none, on Vercel', async () => {
  expect((await load({ VERCEL: '1', REVALIDATE_SECRET: 'r'.repeat(32) })).REVALIDATE_SECRET).toBe('r'.repeat(32));
  vi.resetModules();
  expect((await load({ VERCEL: '1', REVALIDATE_SECRET: '' })).REVALIDATE_SECRET).toBeUndefined();
});

it('accepts the .env.example value locally', async () => {
  const env = await load({ VERCEL: '', REVALIDATE_SECRET: 'local-dev-revalidate-secret' });
  expect(env.REVALIDATE_SECRET).toBe('local-dev-revalidate-secret');
});
