import { EventEmitter } from 'node:events';

import { expect, it, vi } from 'vitest';

import { logDroppedConnections } from './logDroppedConnections';

it('logs a dropped connection, idle or in use, instead of crashing', () => {
  const pool = new EventEmitter();
  const client = new EventEmitter();
  const warn = vi.fn();
  logDroppedConnections(pool, { warn });
  pool.emit('connect', client);
  // emit('error') throws when nothing listens.
  pool.emit('error', new Error('idle'));
  client.emit('error', new Error('in use'));
  expect(warn).toHaveBeenCalledTimes(2);
});
