import { existsSync } from 'node:fs';

import { expect, it } from 'vitest';

it('sits beside src/app, or Vercel deploys without it and server logs never reach PostHog', () => {
  expect(existsSync('src/app')).toBe(true);
  expect(existsSync('src/instrumentation.ts')).toBe(true);
  expect(existsSync('instrumentation.ts')).toBe(false);
});
