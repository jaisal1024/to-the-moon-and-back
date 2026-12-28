import type { Cursor } from './define';

/** The first item past the cursor by id, or undefined at the end. Ids give a stable order while content changes. */
export function nextAfter<T extends { _id: string }>(items: T[], cursor: Cursor | null): T | undefined {
  return items
    .filter(({ _id }) => cursor === null || _id > String(cursor))
    .sort((a, b) => (a._id < b._id ? -1 : 1))
    .at(0);
}
