import { safePromise } from 'src/utils/safePromise';

import type { Backfill, BackfillContext, Cursor } from './define';
import { isDone, type Ledger } from './ledger';

type Outcome =
  { status: 'succeeded' } | { status: 'paused' } | { status: 'skipped'; reason: string } | { status: 'taken over' };

async function runOne(
  backfill: Backfill,
  context: BackfillContext,
  ledger: Ledger,
  runId: string,
  start: Cursor | null,
  stopAt: number,
) {
  const reason = backfill.skipReason?.();
  if (reason) return { status: 'skipped', reason } satisfies Outcome;

  let cursor = start;
  for (;;) {
    const batch = await backfill.nextBatch(context, cursor);
    if (!batch) break;
    await backfill.applyBatch(context, batch.items);
    cursor = batch.cursor;
    if (!(await ledger.checkpoint(backfill.name, runId, cursor))) return { status: 'taken over' } satisfies Outcome;
    context.payload.logger.info(`Backfill ${backfill.name}: at ${cursor}`);
    if (Date.now() >= stopAt) return { status: 'paused' } satisfies Outcome;
  }
  await backfill.verify?.(context);
  return { status: 'succeeded' } satisfies Outcome;
}

/**
 * Runs every unfinished backfill, oldest first, continuing each from its saved cursor. Stops
 * at one that fails or that another server is running, since later ones may depend on it.
 *
 * After `stopAt` (a Date.now() time) it stops at the next saved cursor, for servers that are
 * only given so long to run.
 */
export async function runBackfills(
  backfills: Backfill[],
  context: BackfillContext,
  ledger: Ledger,
  stopAt = Infinity,
): Promise<void> {
  const { logger } = context.payload;
  await ledger.register(backfills.map(({ name }) => name));
  const done = new Set((await ledger.rows()).filter(isDone).map(({ name }) => name));

  for (const backfill of backfills) {
    const { name } = backfill;
    if (done.has(name)) continue;
    if (Date.now() >= stopAt) return;

    const claim = await ledger.claim(name);
    if (!claim) {
      logger.info(`Backfill ${name}: running elsewhere`);
      return;
    }

    logger.info(`Backfill ${name}: started${claim.cursor === null ? '' : ` from ${claim.cursor}`}`);
    const [err, outcome] = await safePromise<Outcome>(
      runOne(backfill, context, ledger, claim.runId, claim.cursor, stopAt),
    );
    if (err) {
      logger.error({ err }, `Backfill ${name}: failed`);
      await ledger.finish(name, claim.runId, { status: 'failed', error: err.message });
      return;
    }
    if (outcome.status === 'taken over') {
      logger.warn(`Backfill ${name}: another server took over`);
      return;
    }
    if (outcome.status === 'paused') {
      await ledger.release(name, claim.runId);
      logger.info(`Backfill ${name}: out of time, saved for the next run`);
      return;
    }
    await ledger.finish(name, claim.runId, outcome);
    logger.info(`Backfill ${name}: ${outcome.status}`);
  }
}
