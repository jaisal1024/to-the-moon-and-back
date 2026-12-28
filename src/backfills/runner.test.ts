import { beforeEach, describe, expect, it, vi } from 'vitest';

import { type Backfill, type BackfillContext, type Cursor, defineBackfill } from './define';
import type { Ledger, LedgerRow, Result } from './ledger';
import { runBackfills } from './runner';

const context = {
  payload: { logger: { info: vi.fn(), warn: vi.fn(), error: vi.fn() } },
} as unknown as BackfillContext;

type Row = LedgerRow & { cursor: Cursor | null; runId?: string };

/** An in-memory ledger; ledger.db.test.ts covers the SQL one. */
function memoryLedger(rows: Map<string, Row> = new Map()) {
  let runs = 0;
  const ledger: Ledger = {
    register: async (names) =>
      names.forEach((name) => rows.has(name) || rows.set(name, { name, status: 'pending', attempts: 0, cursor: null })),
    rows: async () => [...rows.values()],
    claim: async (name) => {
      const row = rows.get(name)!;
      if (row.status !== 'pending' && row.status !== 'failed') return null;
      Object.assign(row, { status: 'running', runId: `run-${++runs}` });
      return { runId: row.runId!, cursor: row.cursor };
    },
    checkpoint: async (name, runId, cursor) => {
      const row = rows.get(name)!;
      if (row.runId !== runId) return false;
      row.cursor = cursor;
      return true;
    },
    release: async (name) => void Object.assign(rows.get(name)!, { status: 'pending', runId: undefined }),
    finish: async (name, _runId, result: Result) => void Object.assign(rows.get(name)!, result),
  };
  return { ledger, rows };
}

const applied: string[] = [];

/** Applies `items` one per batch, with the index as the cursor. */
const list = (name: string, items: string[], extra: Partial<Backfill<string>> = {}) =>
  defineBackfill<string>({
    name,
    nextBatch: async (_context, cursor) => {
      const index = Number(cursor ?? 0);
      return index < items.length ? { items: [items[index]!], cursor: index + 1 } : null;
    },
    applyBatch: async (_context, batch) => void applied.push(...batch),
    ...extra,
  });

beforeEach(() => void applied.splice(0));

describe('runBackfills', () => {
  it('runs each backfill in order and records it', async () => {
    const { ledger, rows } = memoryLedger();
    await runBackfills([list('a', ['a1', 'a2']), list('b', ['b1'])], context, ledger);
    expect(applied).toEqual(['a1', 'a2', 'b1']);
    expect([...rows.values()].map(({ status }) => status)).toEqual(['succeeded', 'succeeded']);
  });

  it('never repeats a finished backfill', async () => {
    const { ledger } = memoryLedger();
    await runBackfills([list('a', ['a1'])], context, ledger);
    await runBackfills([list('a', ['a1']), list('b', ['b1'])], context, ledger);
    expect(applied).toEqual(['a1', 'b1']);
  });

  it('records a failure, holds back later backfills, then continues from the saved cursor', async () => {
    const { ledger, rows } = memoryLedger();
    let broken = true;
    const flaky = list('a', ['a1', 'a2'], {
      applyBatch: async (_context, [item]) => {
        if (item === 'a2' && broken) throw new Error('a2 is unreachable');
        applied.push(item!);
      },
    });
    await runBackfills([flaky, list('b', ['b1'])], context, ledger);
    expect(applied).toEqual(['a1']);
    expect(rows.get('a')).toMatchObject({ status: 'failed', error: 'a2 is unreachable', cursor: 1 });

    broken = false;
    await runBackfills([flaky, list('b', ['b1'])], context, ledger);
    expect(applied).toEqual(['a1', 'a2', 'b1']);
  });

  it('fails when verify rejects the result', async () => {
    const { ledger, rows } = memoryLedger();
    const verify = async () => Promise.reject(new Error('1 of 2 photos missing'));
    await runBackfills([list('a', ['a1'], { verify })], context, ledger);
    expect(rows.get('a')).toMatchObject({ status: 'failed', error: '1 of 2 photos missing' });
  });

  it('records a skipped backfill without running it, and carries on', async () => {
    const { ledger, rows } = memoryLedger();
    await runBackfills([list('a', ['a1'], { skipReason: () => 'not here' }), list('b', ['b1'])], context, ledger);
    expect(applied).toEqual(['b1']);
    expect(rows.get('a')).toMatchObject({ status: 'skipped', reason: 'not here' });
  });

  it('leaves a backfill another server is running alone, along with the ones after it', async () => {
    const taken: Row = { name: 'a', status: 'running', attempts: 1, cursor: null, runId: 'other' };
    const { ledger } = memoryLedger(new Map([['a', taken]]));
    await runBackfills([list('a', ['a1']), list('b', ['b1'])], context, ledger);
    expect(applied).toEqual([]);
  });

  it('stops without finishing when another server takes over part way', async () => {
    const { ledger, rows } = memoryLedger();
    const slow = list('a', ['a1', 'a2'], {
      applyBatch: async (_context, [item]) => {
        applied.push(item!);
        rows.get('a')!.runId = 'other';
      },
    });
    await runBackfills([slow, list('b', ['b1'])], context, ledger);
    expect(applied).toEqual(['a1']);
    expect(rows.get('a')).toMatchObject({ status: 'running', runId: 'other' });
  });

  it('stops at a saved cursor when its time is up, and the next run carries on', async () => {
    const { ledger, rows } = memoryLedger();
    let late = false;
    const slow = list('a', ['a1', 'a2'], {
      applyBatch: async (_context, [item]) => {
        applied.push(item!);
        late = true;
      },
    });
    // Time runs out while the first item is being applied.
    const clock = vi.spyOn(Date, 'now').mockImplementation(() => (late ? 2 : 0));
    await runBackfills([slow, list('b', ['b1'])], context, ledger, 1);
    clock.mockRestore();
    expect(applied).toEqual(['a1']);
    expect(rows.get('a')).toMatchObject({ status: 'pending', cursor: 1 });

    await runBackfills([slow, list('b', ['b1'])], context, ledger);
    expect(applied).toEqual(['a1', 'a2', 'b1']);
  });
});
