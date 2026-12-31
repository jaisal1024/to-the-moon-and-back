import type { Payload } from 'payload';

/** A small JSON value saying how far a backfill got, usually the last item's id. */
export type Cursor = string | number;

export type BackfillContext = { payload: Payload };

type Batch<Item> = {
  items: Item[];
  /** Saved once the items are applied; the next `nextBatch` call receives it. */
  cursor: Cursor;
};

export type Backfill<Item = unknown> = {
  /** `YYYYMMDD_HHMMSS_snake_case`, and the file name. */
  name: string;
  /**
   * The work after `cursor` (null at the start), or null when nothing is left. Called again
   * with the same cursor after an interruption, so it must only read.
   */
  nextBatch: (context: BackfillContext, cursor: Cursor | null) => Promise<Batch<Item> | null>;
  /**
   * Does the work. An interrupted batch runs again, so repeating one must change nothing
   * more. Keep a batch to seconds: the claim lasts CLAIM_MINUTES (ledger.ts).
   */
  applyBatch: (context: BackfillContext, items: Item[]) => Promise<void>;
  /** Throws when the finished result is wrong, which records the backfill as failed. */
  verify?: (context: BackfillContext) => Promise<void>;
  /** A reason to record it as skipped in this environment. Skipped is final. */
  skipReason?: () => string | null;
};

export function defineBackfill<Item>(backfill: Backfill<Item>): Backfill {
  // The registry holds backfills of different item types; each one's own methods agree on theirs.
  return backfill as unknown as Backfill;
}

const NAME = /^\d{8}_\d{6}_[a-z0-9]+(?:_[a-z0-9]+)*$/;

/** Every problem with the registry: bad names, duplicates, and entries out of order. */
export function registryProblems(names: string[]): string[] {
  return names.flatMap((name, index) => {
    if (!NAME.test(name)) return [`${name}: name must be YYYYMMDD_HHMMSS_snake_case`];
    const previous = names[index - 1];
    if (previous === name) return [`${name}: listed twice`];
    return previous && previous > name ? [`${name}: out of order after ${previous}`] : [];
  });
}
