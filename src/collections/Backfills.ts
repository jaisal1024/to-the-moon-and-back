import type { CollectionConfig } from 'payload';

const BACKFILL_STATUSES = ['pending', 'running', 'succeeded', 'skipped', 'failed'] as const;

/**
 * The backfill ledger: one row per entry in `src/backfills`, the data counterpart of
 * `payload-migrations`. Read-only in the admin; `src/backfills/ledger.ts` writes it.
 */
export const Backfills: CollectionConfig = {
  slug: 'backfills',
  admin: {
    group: 'System',
    useAsTitle: 'name',
    defaultColumns: ['name', 'status', 'attempts', 'finishedAt', 'error'],
    description: 'One-off data changes, run once each and in order. See src/backfills/README.md.',
  },
  access: {
    read: ({ req }) => Boolean(req.user),
    create: () => false,
    update: () => false,
    delete: () => false,
  },
  defaultSort: 'name',
  fields: [
    { name: 'name', type: 'text', required: true, unique: true, index: true },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'pending',
      options: [...BACKFILL_STATUSES],
    },
    { name: 'attempts', type: 'number', required: true, defaultValue: 0 },
    { name: 'error', type: 'textarea' },
    { name: 'skipReason', type: 'text' },
    { name: 'cursor', type: 'json', admin: { description: 'Where the next run continues.' } },
    { name: 'startedAt', type: 'date' },
    { name: 'finishedAt', type: 'date' },
    // While running: when another server may take over.
    { name: 'lockedUntil', type: 'date', admin: { hidden: true } },
    // The run that holds the claim. A run whose id no longer matches writes nothing.
    { name: 'runId', type: 'text', admin: { hidden: true } },
  ],
};
