import { describe, expect, it } from 'vitest';

import { safePromise, safeSync } from './safePromise';

describe('safePromise', () => {
  it('returns the value with no error when the promise resolves', async () => {
    expect(await safePromise(Promise.resolve(7))).toEqual([undefined, 7]);
  });

  it('returns the error with no value when the promise rejects', async () => {
    const failure = new Error('database is down');
    const [err, value] = await safePromise(Promise.reject(failure));
    expect(err).toBe(failure);
    expect(value).toBeUndefined();
  });

  it('wraps a rejection that is not an Error', async () => {
    const [err] = await safePromise(Promise.reject('plain string'));
    expect(err).toBeInstanceOf(Error);
    expect(err?.message).toBe('plain string');
  });
});

describe('safeSync', () => {
  it('returns the value with no error when the call returns', () => {
    expect(safeSync(() => 'ok')).toEqual([undefined, 'ok']);
  });

  it('returns the error with no value when the call throws', () => {
    const failure = new Error('outside a request');
    const [err, value] = safeSync(() => {
      throw failure;
    });
    expect(err).toBe(failure);
    expect(value).toBeUndefined();
  });
});
