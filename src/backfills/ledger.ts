import { randomUUID } from 'node:crypto';

import { sql } from '@payloadcms/db-postgres';
import type { Payload } from 'payload';
import type { Backfill as LedgerDoc } from 'src/payload-types';

import type { Cursor } from './define';

/** How long a run owns a backfill without saving progress before another server may take over. */
const CLAIM_MINUTES = 3;

export type LedgerRow = Pick<LedgerDoc, 'name' | 'status' | 'attempts' | 'error' | 'skipReason'>;
type Claim = { runId: string; cursor: Cursor | null };
export type Result =
  { status: 'succeeded' } | { status: 'skipped'; reason: string } | { status: 'failed'; error: string };

export type Ledger = {
  /** Adds a pending row for every name that has none. */
  register: (names: string[]) => Promise<void>;
  rows: () => Promise<LedgerRow[]>;
  /** Takes a backfill for one run, or null when it is done or taken. */
  claim: (name: string) => Promise<Claim | null>;
  /** Saves progress and extends the claim. False when another run has taken over. */
  checkpoint: (name: string, runId: string, cursor: Cursor) => Promise<boolean>;
  /** Gives up the claim but keeps the cursor, so any server can carry on at once. */
  release: (name: string, runId: string) => Promise<void>;
  finish: (name: string, runId: string, result: Result) => Promise<void>;
};

export const isDone = ({ status }: Pick<LedgerRow, 'status'>) => status === 'succeeded' || status === 'skipped';

type Db = { execute: (query: ReturnType<typeof sql>) => Promise<{ rows: Record<string, unknown>[] }> };

/**
 * The ledger in Postgres. Claims are single UPDATE statements rather than Local API calls,
 * because two servers starting together must not both win one.
 */
export function postgresLedger(payload: Payload): Ledger {
  const db = (payload.db as unknown as { drizzle: Db }).drizzle;
  const minutes = (count: number) => sql`now() + make_interval(mins => ${count}::int)`;

  return {
    async register(names) {
      for (const name of names) {
        await db.execute(sql`INSERT INTO backfills (name) VALUES (${name}) ON CONFLICT (name) DO NOTHING`);
      }
    },

    async rows() {
      const { docs } = await payload.find({ collection: 'backfills', pagination: false, sort: 'name' });
      return docs;
    },

    async claim(name) {
      const runId = randomUUID();
      const { rows } = await db.execute(sql`
        UPDATE backfills
        SET status = 'running', run_id = ${runId}, attempts = attempts + 1, locked_until = ${minutes(CLAIM_MINUTES)},
            started_at = now(), finished_at = NULL, error = NULL, updated_at = now()
        WHERE name = ${name}
          AND status NOT IN ('succeeded', 'skipped')
          AND (locked_until IS NULL OR locked_until < now())
        RETURNING cursor`);
      return rows[0] ? { runId, cursor: (rows[0].cursor as Cursor | null) ?? null } : null;
    },

    async checkpoint(name, runId, cursor) {
      const { rows } = await db.execute(sql`
        UPDATE backfills
        SET cursor = ${JSON.stringify(cursor)}::jsonb, locked_until = ${minutes(CLAIM_MINUTES)}, updated_at = now()
        WHERE name = ${name} AND run_id = ${runId}
        RETURNING id`);
      return rows.length > 0;
    },

    async release(name, runId) {
      await db.execute(sql`
        UPDATE backfills
        SET status = 'pending', locked_until = NULL, run_id = NULL, updated_at = now()
        WHERE name = ${name} AND run_id = ${runId}`);
    },

    async finish(name, runId, result) {
      const error = result.status === 'failed' ? result.error.slice(0, 2000) : null;
      const reason = result.status === 'skipped' ? result.reason : null;
      await db.execute(sql`
        UPDATE backfills
        SET status = ${result.status}::enum_backfills_status, error = ${error}, skip_reason = ${reason},
            locked_until = NULL, run_id = NULL, finished_at = now(), updated_at = now()
        WHERE name = ${name} AND run_id = ${runId}`);
    },
  };
}
