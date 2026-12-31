// @vitest-environment node
import { sql } from '@payloadcms/db-postgres';
import { getPayload, type Payload } from 'payload';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';

import { type Ledger, postgresLedger } from './ledger';

const NAME = '19700101_000000_ledger_test';

// Needs a migrated database, so it runs in CI, and elsewhere only with DB_TESTS=1 (after
// `pnpm run migrate`). The hostname check keeps it away from any other database.
const local = /@(localhost|127\.0\.0\.1)[:/]/.test(process.env.DATABASE_URL ?? '');
const enabled = Boolean(process.env.CI || process.env.DB_TESTS);

describe.skipIf(!local || !enabled)('postgresLedger', () => {
  let payload: Payload;
  let ledger: Ledger;
  const db = () => (payload.db as unknown as { drizzle: { execute: (q: unknown) => Promise<unknown> } }).drizzle;
  const clear = () => db().execute(sql`DELETE FROM backfills WHERE name = ${NAME}`);
  const expireClaim = () =>
    db().execute(sql`UPDATE backfills SET locked_until = now() - interval '1 second' WHERE name = ${NAME}`);
  const row = async () => (await ledger.rows()).find(({ name }) => name === NAME);

  beforeAll(async () => {
    // Imported here because loading the config needs env values that a skipped run may not have.
    const { default: config } = await import('@payload-config');
    payload = await getPayload({ config });
    ledger = postgresLedger(payload);
  }, 60_000);
  beforeEach(async () => {
    await clear();
    await ledger.register([NAME, NAME]);
  });
  afterAll(async () => {
    await clear();
    await payload.destroy();
  });

  it('lets only one of several servers starting together claim a backfill', async () => {
    const claims = await Promise.all(Array.from({ length: 8 }, () => ledger.claim(NAME)));
    expect(claims.filter(Boolean)).toHaveLength(1);
    expect(await row()).toMatchObject({ status: 'running', attempts: 1 });
  });

  it('hands an abandoned backfill to the next server at its saved cursor, and shuts the first one out', async () => {
    const first = (await ledger.claim(NAME))!;
    expect(first.cursor).toBeNull();
    expect(await ledger.checkpoint(NAME, first.runId, 'photo-3')).toBe(true);
    expect(await ledger.claim(NAME)).toBeNull();

    await expireClaim();
    const second = (await ledger.claim(NAME))!;
    expect(second.cursor).toBe('photo-3');
    expect(await ledger.checkpoint(NAME, first.runId, 'photo-9')).toBe(false);
    await ledger.finish(NAME, first.runId, { status: 'failed', error: 'too late' });
    expect(await row()).toMatchObject({ status: 'running', attempts: 2 });
  });

  it('hands a released backfill straight to the next server at its saved cursor', async () => {
    const { runId } = (await ledger.claim(NAME))!;
    await ledger.checkpoint(NAME, runId, 'photo-3');
    await ledger.release(NAME, runId);
    expect(await row()).toMatchObject({ status: 'pending' });
    expect((await ledger.claim(NAME))?.cursor).toBe('photo-3');
  });

  it('hands a failed backfill to the next run at its saved cursor', async () => {
    const { runId } = (await ledger.claim(NAME))!;
    await ledger.checkpoint(NAME, runId, 'photo-3');
    await ledger.finish(NAME, runId, { status: 'failed', error: 'boom' });
    expect(await row()).toMatchObject({ status: 'failed', error: 'boom' });
    expect((await ledger.claim(NAME))?.cursor).toBe('photo-3');
    expect((await row())?.error).toBeNull();
  });

  it('never hands out a finished backfill', async () => {
    const { runId } = (await ledger.claim(NAME))!;
    await ledger.finish(NAME, runId, { status: 'succeeded' });
    expect(await ledger.claim(NAME)).toBeNull();
  });
});
