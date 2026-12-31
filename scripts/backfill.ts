/**
 * Runs the backfills in src/backfills by hand. The deploy job runs them on production.
 *
 *   pnpm run backfill                       # run every unfinished one
 *   pnpm run backfill --list                # print the ledger
 *   pnpm run backfill --require <names...>  # fail unless these are finished
 */
import config from '@payload-config';
import { Command } from 'commander';
import { getPayload } from 'payload';
import { backfills } from 'src/backfills';
import { postgresLedger } from 'src/backfills/ledger';
import { runBackfills } from 'src/backfills/runner';
import { backfillStatus } from 'src/backfills/status';
import { checkStorageTargets } from 'src/backfills/storageTargets';

type Options = { list?: boolean; require?: string[] };

async function main({ list, require: required }: Options) {
  const payload = await getPayload({ config });
  const ledger = postgresLedger(payload);
  const status = async (names: string[]) => backfillStatus(names, await ledger.rows());

  if (required) {
    const { done, backfills: rows } = await status(required);
    console.table(rows, ['name', 'status']);
    if (!done)
      throw new Error('These backfills must finish before this build can go live. See src/backfills/README.md.');
    return;
  }

  const names = backfills.map(({ name }) => name);
  if (!list) {
    checkStorageTargets(process.env);
    await runBackfills(backfills, { payload }, ledger);
  }
  const { done, backfills: rows } = await status(names);
  console.table(rows, ['name', 'status', 'attempts', 'error', 'skipReason']);
  if (!list && !done) throw new Error('Some backfills are unfinished.');
}

const program = new Command()
  .name('backfill')
  .description('Run unfinished backfills in order, or report on them.')
  .option('--list', 'print the ledger without running anything')
  .option('--require <names...>', 'fail unless the named backfills are finished')
  .action(main);

// A failure rejects here; `payload run` prints it and exits 1.
await program.parseAsync();
process.exit(0);
