# Backfills

A backfill is a one-off data change written in TypeScript: importing content, filling a new
field, regenerating files. It runs once per database, in order, like a schema migration.
The ledger is the `backfills` collection, visible under System in `/admin`.

Schema changes stay in `src/migrations`. Do not put data changes there: an old migration
would run today's code before later columns exist, and each one is a single transaction,
so a failure loses all its progress.

## Writing one

1. Add `YYYYMMDD_HHMMSS_name.ts` exporting `defineBackfill({ name, nextBatch, applyBatch })`,
   and append it to `index.ts`. `registry.test.ts` checks the name, order, and list.
2. `nextBatch` only reads. It gets the saved cursor and returns the next items, or null.
3. `applyBatch` must be safe to repeat, because an interrupted batch runs again. Check for an
   existing result first. Keep a batch to seconds.
4. `verify` throws if the final result is wrong. `skipReason` skips an environment for good.
5. Pass a fresh `context: { skipRevalidate: true }` to every Local API write. `POST /api/backfills`
   refreshes the pages at the end.

Never edit or reorder a backfill that has shipped; correct it with a new one.

If a page needs the result of a backfill, ship the backfill in an earlier release and add
its name to `backfill --require` in the build, so the page cannot go live first.

## How they run

- **Production:** the `backfills` job in `deploy-release.yml` calls `POST /api/backfills` after a
  deploy until everything is finished. Nothing else starts them there. It needs
  `REVALIDATE_SECRET` in Vercel and, with the same value, as an Actions secret.
- **Local dev:** `pnpm run backfill`. Previews run them only if called the same way as production.
- **Turns:** each call works for about 35 seconds, stops at a saved cursor, and gives up its claim.
  Vercel ends a request after 60 seconds (set in `vercel.json`), so a longer run could be cut off
  inside a transaction.
- **Claims:** one run holds a backfill at a time. If it dies, its claim expires after three minutes
  and the next call carries on from the saved cursor.
- **Failure:** the site is unaffected. The error is stored in the ledger, later backfills wait, and
  the job fails. Rerun the job to retry from the saved cursor.
- `DB_TESTS=1 pnpm run test src/backfills` also runs the ledger's tests against the local database.
- `pnpm run backfill --list` prints the ledger for `DATABASE_URL`.
