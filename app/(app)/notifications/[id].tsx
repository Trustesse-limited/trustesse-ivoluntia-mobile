/**
 * Notification details (Flow 7.2). Figma: 5299:8476. Icon (badge medal for badges), title,
 * time, the full message and its main button ("View badge", "Rate program"...), then
 * "This notification has been marked as read." and "Delete Notification". The header ⋮ has
 * Mark as unread / Delete. Opening the screen marks the notification read.
 */
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, View, type GestureResponderEvent } from 'react-native';
import { router, useLocalSearchParams, type Href } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { Button, Card, Icon, PopoverMenu, QueryState, Screen, ScreenHeader, Skeleton, Text } from '@/components';
import { BadgeEarnedDialog, BadgeMedal } from '@/features/notifications/BadgeEarnedDialog';
import { NotificationIcon } from '@/features/notifications/NotificationIcon';
import { useNotificationActions } from '@/features/notifications/useNotificationActions';
import { notificationService, queryKeys } from '@/services';
import { spacing } from '@/theme';
import { formatTimeAgo } from '@/utils/format';

export default function NotificationDetails() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const query = useQuery({ queryKey: queryKeys.notification(id), queryFn: () => notificationService.getNotification(id) });
  const actions = useNotificationActions();
  const [menuAt, setMenuAt] = useState<{ x: number; y: number }>();
  const [badgeOpen, setBadgeOpen] = useState(false);
  const n = query.data;

  // Opening a notification marks it read (a request, so an effect).
  // A ref so it only fires once, even while the details refetch.
  const unread = n?.read === false;
  const { setRead } = actions;
  const marked = useRef(false);
  useEffect(() => {
    if (unread && !marked.current) {
      marked.current = true;
      setRead(id, true);
    }
  }, [unread, id, setRead]);

  const remove = () => actions.remove(id, () => router.back());
  const openMenu = (e: GestureResponderEvent) => setMenuAt({ x: e.nativeEvent.pageX, y: e.nativeEvent.pageY });

  const act = () => {
    if (!n) return;
    if (n.type === 'badge' && n.badge) return setBadgeOpen(true);
    if (n.link) router.push(n.link as Href);
  };

  return (
    <Screen
      header={
        <ScreenHeader
          title="Notifications details"
          back
          right={
            n && (
              <Pressable onPress={openMenu} hitSlop={12} accessibilityRole="button" accessibilityLabel="More options">
                <Icon name="more-vertical" color="black" />
              </Pressable>
            )
          }
        />
      }
    >
      <QueryState query={query} loading={<Skeleton height={200} />}>
        {(item) => (
          <View style={styles.body}>
            <View style={styles.head}>
              {item.type === 'badge' ? <BadgeMedal size={48} /> : <NotificationIcon type={item.type} size={48} />}
              <View style={styles.flex}>
                <Text variant="title">{item.title}</Text>
                <Text variant="body" color="textTertiary">
                  {formatTimeAgo(item.createdAt, query.dataUpdatedAt)}
                </Text>
              </View>
            </View>

            <Card style={styles.card}>
              <Text variant="bodyLong">{item.body}</Text>
              {item.actionLabel && (item.link || item.badge) && (
                <Button title={item.actionLabel} onPress={act} fullWidth={false} style={styles.action} />
              )}
            </Card>

            <View style={styles.footer}>
              <Text variant="body" align="center">
                This notification has been marked as read.
              </Text>
              <Pressable onPress={remove} accessibilityRole="button" hitSlop={8}>
                <Text variant="bodyStrong" color="danger" align="center">
                  Delete Notification
                </Text>
              </Pressable>
            </View>

            <BadgeEarnedDialog badge={item.badge} visible={badgeOpen} onClose={() => setBadgeOpen(false)} />
          </View>
        )}
      </QueryState>

      <PopoverMenu
        visible={!!menuAt}
        anchor={menuAt}
        onClose={() => setMenuAt(undefined)}
        items={[
          {
            label: 'Mark as unread',
            icon: 'bell',
            onPress: () => {
              actions.setRead(id, false);
              router.back(); // staying here would mark it read again
            },
          },
          { label: 'Delete', icon: 'trash', danger: true, onPress: remove },
        ]}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { gap: spacing.xl },
  head: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  flex: { flex: 1, gap: spacing.xxs },
  card: { gap: spacing.xl, padding: spacing.lg },
  action: { alignSelf: 'center', minWidth: 250 },
  footer: { gap: spacing.md, marginTop: spacing.xl },
});
