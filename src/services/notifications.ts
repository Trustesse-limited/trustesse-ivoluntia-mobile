/**
 * Notifications (mocked). Flow 7 adds the list/details; for now only the unread count
 * that drives the red dot on the bell. Planned endpoint: GET /api/me/notifications/unread-count
 */
import { mockRequest } from './client';

let unread = 2;

export function getUnreadCount(): Promise<number> {
  return mockRequest(() => unread);
}

/** Used by Flow 7 when notifications are read. */
export function _setUnreadCount(n: number) {
  unread = n;
}
