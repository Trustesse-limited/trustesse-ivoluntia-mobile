/**
 * Notifications (Flow 7, mocked; decision 28). Planned endpoints:
 *   GET    /api/me/notifications?page=&pageSize=     → Paginated<AppNotification> (newest first)
 *   GET    /api/me/notifications/unread-count        → number (the bell's red dot)
 *   GET    /api/me/notifications/{id}                → AppNotification
 *   POST   /api/me/notifications/{id}/read           → 204     (opening a notification marks it read)
 *   POST   /api/me/notifications/{id}/unread         → 204
 *   POST   /api/me/notifications/read-all            → 204
 *   DELETE /api/me/notifications/{id}                → 204
 *   DELETE /api/me/notifications?read=true           → 204     ("Delete read notifications")
 *   POST   /api/me/push-tokens { token, platform }   → 204     (Expo push token, when push is added)
 */
import { ApiError, type AppNotification, type ID } from '@/types';
import { mockRequest } from './client';
import { db } from './mockDb';

const newestFirst = (a: AppNotification, b: AppNotification) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();

export const getNotifications = (): Promise<AppNotification[]> => mockRequest(() => [...db.notifications].sort(newestFirst));

export const getUnreadCount = (): Promise<number> => mockRequest(() => db.notifications.filter((n) => !n.read).length);

function find(id: ID) {
  const n = db.notifications.find((x) => x.id === id);
  if (!n) throw new ApiError('This notification was deleted.', 404, 'not_found');
  return n;
}

export const getNotification = (id: ID): Promise<AppNotification> => mockRequest(() => find(id));

export function setRead(id: ID, read: boolean): Promise<void> {
  return mockRequest(() => {
    find(id).read = read;
  });
}

export function markAllRead(): Promise<void> {
  return mockRequest(() => db.notifications.forEach((n) => (n.read = true)));
}

export function deleteNotification(id: ID): Promise<void> {
  return mockRequest(() => {
    db.notifications = db.notifications.filter((n) => n.id !== id);
  });
}

export function deleteReadNotifications(): Promise<void> {
  return mockRequest(() => {
    db.notifications = db.notifications.filter((n) => !n.read);
  });
}
