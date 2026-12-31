import { isDone, type LedgerRow } from './ledger';

export type BackfillStatus = {
  /** Every registered backfill has succeeded or been skipped. */
  done: boolean;
  failed: boolean;
  backfills: LedgerRow[];
};

/** Reads the ledger against the registry, so a backfill that has no row yet counts as unfinished. */
export function backfillStatus(names: string[], rows: LedgerRow[]): BackfillStatus {
  const byName = new Map(rows.map((row) => [row.name, row]));
  const listed = names.map(
    (name): LedgerRow => byName.get(name) ?? { name, status: 'pending', attempts: 0, error: null, skipReason: null },
  );
  return {
    done: listed.every(isDone),
    failed: listed.some(({ status }) => status === 'failed'),
    backfills: listed.map(({ name, status, attempts, error, skipReason }) => ({
      name,
      status,
      attempts,
      error,
      skipReason,
    })),
  };
}
