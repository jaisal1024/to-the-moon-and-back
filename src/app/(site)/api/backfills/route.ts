import config from '@payload-config';
import { revalidatePath } from 'next/cache';
import { getPayload } from 'payload';
import { backfills } from 'src/backfills';
import { postgresLedger } from 'src/backfills/ledger';
import { runBackfills } from 'src/backfills/runner';
import { backfillStatus } from 'src/backfills/status';
import { checkStorageTargets } from 'src/backfills/storageTargets';
import { env } from 'src/env.schema';
import { safeCompare } from 'src/utils/safeCompare';

export const dynamic = 'force-dynamic';

/**
 * How long one call works before it stops at a saved cursor. Vercel ends a request after 60
 * seconds (vercel.json); the gap leaves time to load Payload and finish a batch.
 */
const RUN_MS = 35_000;

/**
 * Runs unfinished backfills for one turn, then reports the ledger. The `backfills` job in
 * deploy-release.yml calls it until `done`, and is the only thing that runs them on a deployed site.
 */
export async function POST(req: Request) {
  if (!safeCompare(req.headers.get('secret'), env.REVALIDATE_SECRET)) {
    return Response.json({ message: 'Invalid token' }, { status: 401 });
  }

  const stopAt = Date.now() + RUN_MS;
  // Without this, a deployment missing its Blob token would save photos to a disk that disappears.
  checkStorageTargets(process.env);
  const payload = await getPayload({ config });
  const ledger = postgresLedger(payload);
  await runBackfills(backfills, { payload }, ledger, stopAt);

  const status = backfillStatus(
    backfills.map(({ name }) => name),
    await ledger.rows(),
  );
  // Backfill writes skip revalidation, so refresh the pages once at the end.
  if (status.done) revalidatePath('/', 'layout');
  return Response.json(status);
}
