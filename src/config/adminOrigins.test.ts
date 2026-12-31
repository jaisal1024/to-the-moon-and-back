import { describe, expect, it } from 'vitest';

import { adminOrigins } from './adminOrigins';

describe('adminOrigins', () => {
  it('allows only the production domains and the deployment itself on Vercel', () => {
    expect(
      adminOrigins({
        VERCEL: '1',
        VERCEL_URL: 'site-abc123.vercel.app',
        VERCEL_BRANCH_URL: 'site-git-branch.vercel.app',
        VERCEL_PROJECT_PRODUCTION_URL: 'www.jaisal.xyz',
      }),
    ).toEqual([
      'https://www.jaisal.xyz',
      'https://www.jaisalfriedman.com',
      'https://site-abc123.vercel.app',
      'https://site-git-branch.vercel.app',
    ]);
  });

  it('still restricts origins on Vercel when the deployment URLs are missing', () => {
    expect(adminOrigins({ VERCEL: '1' })).toEqual(['https://www.jaisal.xyz', 'https://www.jaisalfriedman.com']);
  });

  it('leaves the check off outside Vercel', () => {
    expect(adminOrigins({ VERCEL_URL: 'site-abc123.vercel.app' })).toEqual([]);
  });
});
