/**
 * Share links (decision 19, mocked). Planned endpoint:
 *   POST /api/share-links  { targetType, targetId, channel }  → { url }
 * The server returns a tracked public link (…?ref=<token>) to a web page with Open Graph
 * tags, so LinkedIn shows a preview card (title, image, description). Clicks, sign-ups
 * and join requests that come through the link are credited to the sharer.
 */
import type { ID } from '@/types';
import { mockRequest, WEB_BASE_URL } from './client';
import { newId } from './mockDb';

export type ShareTarget = { type: 'program'; id: ID } | { type: 'badge'; id: ID } | { type: 'certificate'; id: ID } | { type: 'profile'; id: ID };
export type ShareChannel = 'linkedin' | 'other';

const PATHS: Record<ShareTarget['type'], string> = { program: 'programs', badge: 'badges', certificate: 'certificates', profile: 'volunteers' };

export function createShareLink(target: ShareTarget, channel: ShareChannel): Promise<{ url: string }> {
  return mockRequest(() => ({
    url: `${WEB_BASE_URL}/${PATHS[target.type]}/${target.id}?ref=${newId('ref')}&utm_source=${channel}`,
  }));
}
