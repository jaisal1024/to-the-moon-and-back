// Next only finds this file beside the app folder. At the repo root, `next start` still runs it
// but Vercel leaves it out of the deployment, without a warning.
export async function register() {
  // The log exporter uses Node.js APIs, so keep it out of the Edge bundle.
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    const { registerPosthogLogs } = await import('./lib/posthog-logs');
    registerPosthogLogs();
  }
}
