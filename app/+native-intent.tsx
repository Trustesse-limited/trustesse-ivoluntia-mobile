/**
 * Every link that opens the app passes through here first (Expo Router, native only).
 * Program links (shared programs, organization invitations, decision 33) are remembered
 * so they still open after the user logs in. This runs outside the app, without access
 * to the login state, so it must never throw (plain string parsing, no URL class).
 */
import { setPendingLink } from '@/utils/pendingLink';

/** "ivoluntia://programs/1?invite=X" or "https://ivoluntia.com/programs/1?invite=X" → "/programs/1?invite=X". */
function toRoute(path: string): string {
  if (path.startsWith('ivoluntia://')) return `/${path.slice('ivoluntia://'.length)}`;
  const web = /^https?:\/\/[^/]+(\/.*)?$/.exec(path);
  if (web) return web[1] ?? '/';
  return path.startsWith('/') ? path : `/${path}`;
}

export function redirectSystemPath({ path }: { path: string; initial: boolean }) {
  try {
    const route = toRoute(path);
    const [pathname] = route.split(/[?#]/);
    if (/^\/programs\/[^/]+\/?$/.test(pathname)) setPendingLink(route.replace(/\/(?=\?|#|$)/, ''));
  } catch {
    // Never crash here: the router handles the link as usual.
  }
  return path;
}
