import * as migration_20261005_222004_initial from './20261005_222004_initial';
import * as migration_20261005_222736_media from './20261005_222736_media';
import * as migration_20261005_222904_collections from './20261005_222904_collections';
import * as migration_20261005_223303_posts from './20261005_223303_posts';
import * as migration_20261005_223616_sanity_ids from './20261005_223616_sanity_ids';
import * as migration_20261112_045037_blur_placeholder from './20261112_045037_blur_placeholder';
import * as migration_20261228_182150_image_ladder from './20261228_182150_image_ladder';
import * as migration_20261228_182438_backfill_ledger from './20261228_182438_backfill_ledger';
import * as migration_20261228_182626_site_photos from './20261228_182626_site_photos';

export const migrations = [
  {
    up: migration_20261005_222004_initial.up,
    down: migration_20261005_222004_initial.down,
    name: '20261005_222004_initial',
  },
  {
    up: migration_20261005_222736_media.up,
    down: migration_20261005_222736_media.down,
    name: '20261005_222736_media',
  },
  {
    up: migration_20261005_222904_collections.up,
    down: migration_20261005_222904_collections.down,
    name: '20261005_222904_collections',
  },
  {
    up: migration_20261005_223303_posts.up,
    down: migration_20261005_223303_posts.down,
    name: '20261005_223303_posts',
  },
  {
    up: migration_20261005_223616_sanity_ids.up,
    down: migration_20261005_223616_sanity_ids.down,
    name: '20261005_223616_sanity_ids',
  },
  {
    up: migration_20261112_045037_blur_placeholder.up,
    down: migration_20261112_045037_blur_placeholder.down,
    name: '20261112_045037_blur_placeholder',
  },
  {
    up: migration_20261228_182150_image_ladder.up,
    down: migration_20261228_182150_image_ladder.down,
    name: '20261228_182150_image_ladder',
  },
  {
    up: migration_20261228_182438_backfill_ledger.up,
    down: migration_20261228_182438_backfill_ledger.down,
    name: '20261228_182438_backfill_ledger',
  },
  {
    up: migration_20261228_182626_site_photos.up,
    down: migration_20261228_182626_site_photos.down,
    name: '20261228_182626_site_photos'
  },
];
