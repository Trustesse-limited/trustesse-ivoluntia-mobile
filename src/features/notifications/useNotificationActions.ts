import { Alert } from 'react-native';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { notificationService, queryKeys } from '@/services';
import type { AppNotification, ID } from '@/types';

/**
 * Read / unread / delete for notifications. The list updates instantly (optimistic), then
 * everything under ['notifications'] (list, details, the bell's unread count) refreshes.
 */
export function useNotificationActions() {
  const qc = useQueryClient();
  const patchList = (fn: (list: AppNotification[]) => AppNotification[]) =>
    qc.setQueryData<AppNotification[]>(queryKeys.notifications, (list) => (list ? fn(list) : list));
  const settle = () => qc.invalidateQueries({ queryKey: ['notifications'] });
  const fail = (e: Error) => Alert.alert('Something went wrong', e.message);

  const setRead = useMutation({
    mutationFn: ({ id, read }: { id: ID; read: boolean }) => notificationService.setRead(id, read),
    onMutate: ({ id, read }) => patchList((l) => l.map((n) => (n.id === id ? { ...n, read } : n))),
    onError: fail,
    onSettled: settle,
  });
  const remove = useMutation({
    mutationFn: (id: ID) => notificationService.deleteNotification(id),
    onMutate: (id) => patchList((l) => l.filter((n) => n.id !== id)),
    onError: fail,
    onSettled: settle,
  });
  const markAll = useMutation({
    mutationFn: notificationService.markAllRead,
    onMutate: () => patchList((l) => l.map((n) => ({ ...n, read: true }))),
    onError: fail,
    onSettled: settle,
  });
  const removeRead = useMutation({
    mutationFn: notificationService.deleteReadNotifications,
    onMutate: () => patchList((l) => l.filter((n) => !n.read)),
    onError: fail,
    onSettled: settle,
  });

  return {
    setRead: (id: ID, read: boolean) => setRead.mutate({ id, read }),
    remove: (id: ID, onDone?: () => void) => remove.mutate(id, { onSuccess: onDone }),
    markAllRead: () => markAll.mutate(),
    removeRead: () => removeRead.mutate(),
  };
}
