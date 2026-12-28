import { beforeEach, expect, it, vi } from 'vitest';

import { POST } from './route';

const env = vi.hoisted(() => ({ REVALIDATE_SECRET: undefined as string | undefined }));
const runBackfills = vi.hoisted(() => vi.fn(async () => {}));
const revalidatePath = vi.hoisted(() => vi.fn());
const rows = vi.hoisted(() => vi.fn());
vi.mock('src/env.schema', () => ({ env }));
vi.mock('@payload-config', () => ({ default: {} }));
vi.mock('payload', () => ({ getPayload: async () => ({}) }));
vi.mock('next/cache', () => ({ revalidatePath }));
vi.mock('src/backfills', () => ({ backfills: [{ name: 'a' }] }));
vi.mock('src/backfills/storageTargets', () => ({ checkStorageTargets: () => {} }));
vi.mock('src/backfills/runner', () => ({ runBackfills }));
vi.mock('src/backfills/ledger', async (original) => ({
  ...(await original<typeof import('src/backfills/ledger')>()),
  postgresLedger: () => ({ rows }),
}));

const post = (headers: Record<string, string>) =>
  POST(new Request('http://localhost/api/backfills', { method: 'POST', headers }));

beforeEach(() => {
  runBackfills.mockClear();
  revalidatePath.mockClear();
  env.REVALIDATE_SECRET = 'right';
});

it('refuses a wrong, blank or missing secret without running anything', async () => {
  for (const headers of [{ secret: 'wrong' }, { secret: '' }, {}] as Record<string, string>[]) {
    expect((await post(headers)).status).toBe(401);
  }
  expect(runBackfills).not.toHaveBeenCalled();
});

it('refuses every request when no secret is configured', async () => {
  env.REVALIDATE_SECRET = undefined;
  expect((await post({ secret: '' })).status).toBe(401);
  expect(runBackfills).not.toHaveBeenCalled();
});

it('runs a turn and reports unfinished work without refreshing the pages', async () => {
  rows.mockResolvedValue([{ name: 'a', status: 'pending', attempts: 1 }]);
  const response = await post({ secret: 'right' });
  expect(response.status).toBe(200);
  expect(await response.json()).toMatchObject({ done: false, failed: false });
  expect(runBackfills).toHaveBeenCalledOnce();
  expect(revalidatePath).not.toHaveBeenCalled();
});

it('refreshes every page once everything is done', async () => {
  rows.mockResolvedValue([{ name: 'a', status: 'succeeded', attempts: 1 }]);
  expect(await (await post({ secret: 'right' })).json()).toMatchObject({ done: true });
  expect(revalidatePath).toHaveBeenCalledWith('/', 'layout');
});
