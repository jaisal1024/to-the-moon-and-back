import type { EventEmitter } from 'node:events';

import type { Payload } from 'payload';

/**
 * Neon closes connections that sit idle, which is common while Vercel has a server paused.
 * An 'error' event with no listener would crash the server for its visitors too. The pool
 * reports idle connections; each client reports its own while it is in use.
 */
export function logDroppedConnections(pool: EventEmitter, logger: Pick<Payload['logger'], 'warn'>): void {
  const log = (err: Error) => logger.warn({ err }, 'Database connection dropped');
  pool.on('error', log);
  pool.on('connect', (client: EventEmitter) => client.on('error', log));
}
