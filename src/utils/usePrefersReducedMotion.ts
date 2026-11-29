import { useSyncExternalStore } from 'react';

const QUERY = '(prefers-reduced-motion: reduce)';

function subscribe(onChange: () => void) {
  if (typeof window.matchMedia !== 'function') return () => {};
  const query = window.matchMedia(QUERY);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
}

const getSnapshot = () => typeof window.matchMedia === 'function' && window.matchMedia(QUERY).matches;

// The server cannot know, so it assumes motion is allowed: the Pause control is then in the HTML from the
// first paint instead of mounting after hydration and pushing the layout down. CSS hides that control under
// reduced motion until the client catches up, and no timer starts before hydration either way.
const getServerSnapshot = () => false;

/** Whether the visitor asked for reduced motion. Updates live when the setting changes. */
export function usePrefersReducedMotion() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
