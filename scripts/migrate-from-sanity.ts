/**
 * Copies published Sanity content into Payload by hand, overwriting what was imported before.
 *
 *   pnpm run migrate:sanity --dataset development --dry-run   # fetch + convert, no writes
 *   pnpm run migrate:sanity --dataset production              # write into DATABASE_URL
 *
 * Production is loaded once by the sanity_* backfills (src/backfills). Use this to load a local
 * database, or to pull Sanity edits made after that; it replaces edits made in Payload.
 *
 * The dataset has no default: a forgotten one must stop the run, not read `development`
 * into a production database.
 */
import config from '@payload-config';
import { Command, Option } from 'commander';
import { getPayload } from 'payload';
import {
  convertBody,
  importCollection,
  importPhoto,
  importPost,
  verifyContent,
  verifyImported,
} from 'src/backfills/sanity/import';
import { fetchSanityContent, photosIn } from 'src/backfills/sanity/source';
import { checkStorageTargets } from 'src/backfills/storageTargets';

type Options = { dataset: string; dryRun: boolean };

async function main({ dataset, dryRun }: Options) {
  const content = await fetchSanityContent({
    dataset,
    token: process.env.SANITY_API_TOKEN,
  });
  const { collections, posts } = content;
  const photos = photosIn(collections);
  console.log(`Sanity ${dataset}: ${collections.length} collections, ${photos.length} photos, ${posts.length} posts.`);

  // Check the rich text conversion before writing anything.
  posts.forEach(convertBody);
  if (dryRun) {
    console.log('Dry run complete, nothing written.');
    return;
  }

  checkStorageTargets(process.env);
  const payload = await getPayload({ config });
  for (const photo of photos) await importPhoto(payload, photo);
  await verifyImported(
    payload,
    'media',
    photos.map(({ _id }) => _id),
  );
  for (const collection of collections) {
    console.log(`  "${collection.title}": ${await importCollection(payload, collection, { overwrite: true })}`);
  }
  for (const post of posts) {
    console.log(`  "${post.title}": ${await importPost(payload, post, { overwrite: true })}`);
  }
  await verifyContent(payload, content);
  console.log('Import complete. Revalidate the site (or redeploy) to publish the new content.');
}

const program = new Command()
  .name('migrate:sanity')
  .description('Copy published Sanity collections, photos and posts into Payload.')
  .addOption(new Option('--dataset <name>', 'Sanity dataset to read').env('SANITY_DATASET').makeOptionMandatory())
  .option('--dry-run', 'fetch and convert without writing (or DRY_RUN=1)', process.env.DRY_RUN === '1')
  .action(main);

// A failure rejects here; `payload run` prints it and exits 1.
await program.parseAsync();
process.exit(0);
