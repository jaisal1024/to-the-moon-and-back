import { SITE_URL } from './site';

/**
 * Origins whose pages may use the admin session cookie, for Payload's `csrf` option.
 * On Vercel: both production domains and the deployment's own URLs, so previews keep a working
 * admin. Elsewhere the list is empty, which turns Payload's check off, because local ports vary.
 */
export function adminOrigins(env: Record<string, string | undefined>): string[] {
  if (!env.VERCEL) return [];
  const deploymentHosts = [env.VERCEL_URL, env.VERCEL_BRANCH_URL, env.VERCEL_PROJECT_PRODUCTION_URL];
  return [
    ...new Set([
      SITE_URL,
      'https://www.jaisalfriedman.com',
      ...deploymentHosts.filter(Boolean).map((host) => `https://${host}`),
    ]),
  ];
}
