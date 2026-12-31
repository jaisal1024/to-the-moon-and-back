import { createHash, timingSafeEqual } from 'node:crypto';

const digest = (value: string) => createHash('sha256').update(value).digest();

/**
 * Whether a caller sent the expected secret, taking the same time wherever the two differ so the
 * response time gives nothing away. An unset or blank secret matches nothing.
 */
export function safeCompare(given: string | null | undefined, expected: string | undefined): boolean {
  if (!given || !expected) return false;
  // Hashed first because timingSafeEqual throws on different lengths.
  return timingSafeEqual(digest(given), digest(expected));
}
