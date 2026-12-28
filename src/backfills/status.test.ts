import { describe, expect, it } from 'vitest';

import { backfillStatus } from './status';

describe('backfillStatus', () => {
  const row = (name: string, status: 'succeeded' | 'skipped' | 'failed' | 'running') => ({ name, status, attempts: 1 });

  it('is done when every registered backfill succeeded or was skipped', () => {
    expect(backfillStatus(['a', 'b'], [row('a', 'succeeded'), row('b', 'skipped')])).toMatchObject({
      done: true,
      failed: false,
    });
    expect(backfillStatus(['a'], [row('a', 'running')]).done).toBe(false);
    expect(backfillStatus(['a'], [row('a', 'failed')])).toMatchObject({ done: false, failed: true });
  });

  it('counts a backfill with no row yet as unfinished, and ignores rows the code dropped', () => {
    expect(backfillStatus(['a'], []).done).toBe(false);
    expect(backfillStatus([], [row('old', 'failed')])).toMatchObject({ done: true, failed: false });
  });
});
