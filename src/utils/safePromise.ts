/** `[error, undefined]` when the work failed, `[undefined, value]` when it succeeded. */
type Safe<T> = [error: Error, value: undefined] | [error: undefined, value: T];

const toError = (thrown: unknown) => (thrown instanceof Error ? thrown : new Error(String(thrown)));

/**
 * Awaits a promise and returns its outcome as a tuple instead of throwing. Use it for a
 * failure the caller handles in place: log and carry on, or fall back to a default.
 *
 *   const [err, post] = await safePromise(payload.findByID({ collection: 'posts', id }));
 *   if (err) return fallback;
 *
 * Let a failure the caller cannot handle throw as usual.
 */
export async function safePromise<T>(promise: Promise<T>): Promise<Safe<T>> {
  try {
    return [undefined, await promise];
  } catch (thrown) {
    return [toError(thrown), undefined];
  }
}

/** `safePromise` for a synchronous call that may throw. */
export function safeSync<T>(work: () => T): Safe<T> {
  try {
    return [undefined, work()];
  } catch (thrown) {
    return [toError(thrown), undefined];
  }
}
