import { z } from 'zod';

// Blank values (`FOO=` in .env) count as unset rather than failing validation.
const blankToUndefined = (value: unknown) => (value === '' ? undefined : value);
const optional = z.preprocess(blankToUndefined, z.string().min(1).optional());

// The value shipped in .env.example, which is public.
const EXAMPLE_PAYLOAD_SECRET = 'local-dev-payload-secret-change-me';

const envSchema = z.object({
  DATABASE_URL: z.string().url(),
  // Signs admin sessions. Deployed sites must not run on the public .env.example value or a guessable one.
  PAYLOAD_SECRET: z
    .string()
    .min(1)
    .refine((secret) => !process.env.VERCEL || (secret.length >= 32 && secret !== EXAMPLE_PAYLOAD_SECRET), {
      message: 'On Vercel, PAYLOAD_SECRET must be at least 32 characters and not the .env.example value.',
    }),
  // Unset locally: uploads go to ./media instead of Vercel Blob.
  BLOB_READ_WRITE_TOKEN: optional,
  // Authenticates POST /api/revalidateRoute (scripts/revalidate.ts) and POST /api/backfills.
  REVALIDATE_SECRET: optional,
  NEXT_PUBLIC_GOOGLE_ANALYTICS_ID: optional,
  // Read only by scripts/create-admin.ts.
  ADMIN_EMAIL: z.preprocess(blankToUndefined, z.string().email().optional()),
  ADMIN_PASSWORD: optional,
});

/**
 * Validated server environment. Imported by src/payload.config.ts, so every page,
 * API route, and Payload CLI command fails fast with a clear message when a
 * required variable is missing or malformed.
 */
export const env = envSchema.parse({
  DATABASE_URL: process.env.DATABASE_URL,
  PAYLOAD_SECRET: process.env.PAYLOAD_SECRET,
  BLOB_READ_WRITE_TOKEN: process.env.BLOB_READ_WRITE_TOKEN,
  REVALIDATE_SECRET: process.env.REVALIDATE_SECRET,
  NEXT_PUBLIC_GOOGLE_ANALYTICS_ID: process.env.NEXT_PUBLIC_GOOGLE_ANALYTICS_ID,
  ADMIN_EMAIL: process.env.ADMIN_EMAIL,
  ADMIN_PASSWORD: process.env.ADMIN_PASSWORD,
});
