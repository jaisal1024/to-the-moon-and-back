import { afterEach, beforeEach, expect, it, vi } from 'vitest';

const init = vi.hoisted(() => vi.fn());
vi.mock('posthog-js', () => ({ default: { init } }));

const visit = async (path: string) => {
  window.history.replaceState(null, '', path);
  await import('../instrumentation-client');
};

beforeEach(() => {
  vi.resetModules();
  init.mockClear();
  vi.stubEnv('NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN', 'token');
  vi.stubEnv('NEXT_PUBLIC_POSTHOG_HOST', 'https://posthog.example.com');
});
afterEach(() => {
  vi.unstubAllEnvs();
  window.history.replaceState(null, '', '/');
});

it.each(['/admin', '/admin/collections/posts'])('does not start analytics on %s', async (path) => {
  await visit(path);
  expect(init).not.toHaveBeenCalled();
});

it.each(['/', '/blog', '/administration'])('starts analytics on %s', async (path) => {
  await visit(path);
  expect(init).toHaveBeenCalledOnce();
});
