/**
 * Notifications (Flow 7.1). Figma: 5064:8413 (+ menu 5078:8719).
 * Grouped Today / Yesterday / Last week / Earlier. Green dot = unread. Each card's ⋮ (or a
 * long press) opens Mark as read / unread and Delete; the header ⋮ has Mark all as read and
 * Delete read notifications. Tapping opens the details (which marks it read).
 */
import { useState } from 'react';
import { Pressable, SectionList, View, type GestureResponderEvent } from 'react-native';
import { router } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { EmptyState, ErrorState, Icon, ListCardSkeleton, PopoverMenu, ScreenHeader, Text, type PopoverItem } from '@/components';
import { NotificationIcon } from '@/features/notifications/NotificationIcon';
import { useNotificationActions } from '@/features/notifications/useNotificationActions';
import { notificationService, queryKeys } from '@/services';
import { makeStyles, gutter, radii, spacing } from '@/theme';
import type { AppNotification } from '@/types';
import { formatTimeAgo } from '@/utils/format';

const DAY = 24 * 60 * 60 * 1000;

/** Today / Yesterday / Last week / Earlier, from `now` (the time the list was loaded). */
function group(list: AppNotification[], now: number) {
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  const today = start.getTime();
  const label = (n: AppNotification) => {
    const t = new Date(n.createdAt).getTime();
    if (t >= today) return 'Today';
    if (t >= today - DAY) return 'Yesterday';
    if (t >= today - 7 * DAY) return 'Last week';
    return 'Earlier';
  };
  const sections: { title: string; data: AppNotification[] }[] = [];
  for (const n of list) {
    const title = label(n);
    const last = sections[sections.length - 1];
    if (last?.title === title) last.data.push(n);
    else sections.push({ title, data: [n] });
  }
  return sections;
}

type Menu = { anchor: { x: number; y: number }; items: PopoverItem[] } | null;

export default function Notifications() {
  const styles = useStyles();
  const query = useQuery({ queryKey: queryKeys.notifications, queryFn: notificationService.getNotifications });
  const actions = useNotificationActions();
  const [menu, setMenu] = useState<Menu>(null);
  const now = query.dataUpdatedAt;

  const openItemMenu = (n: AppNotification, e: GestureResponderEvent) =>
    setMenu({
      anchor: { x: e.nativeEvent.pageX, y: e.nativeEvent.pageY },
      items: [
        { label: n.read ? 'Mark as unread' : 'Mark as read', icon: n.read ? 'bell' : 'check', onPress: () => actions.setRead(n.id, !n.read) },
        { label: 'Delete', icon: 'trash', danger: true, onPress: () => actions.remove(n.id) },
      ],
    });

  const openHeaderMenu = (e: GestureResponderEvent) =>
    setMenu({
      anchor: { x: e.nativeEvent.pageX, y: e.nativeEvent.pageY },
      items: [
        { label: 'Mark all as read', icon: 'check', onPress: actions.markAllRead },
        { label: 'Delete read', icon: 'trash', danger: true, onPress: actions.removeRead },
      ],
    });

  const list = query.data ?? [];
  const renderEmpty = () => {
    if (query.isPending)
      return (
        <View style={styles.skeletons}>
          <ListCardSkeleton />
          <ListCardSkeleton />
          <ListCardSkeleton />
        </View>
      );
    if (query.isError) return <ErrorState message={query.error.message} error={query.error} onRetry={() => query.refetch()} />;
    return <EmptyState icon="bell" title="No notifications yet" message="Updates about your programs, donations and badges will show up here." />;
  };

  return (
    <View style={styles.container}>
      <ScreenHeader
        title="Notifications"
        back
        right={
          list.length > 0 && (
            <Pressable onPress={openHeaderMenu} hitSlop={12} accessibilityRole="button" accessibilityLabel="More options">
              <Icon name="more-vertical" color="black" />
            </Pressable>
          )
        }
      />
      <SectionList
        sections={group(list, now)}
        keyExtractor={(n) => n.id}
        contentContainerStyle={styles.list}
        stickySectionHeadersEnabled={false}
        renderSectionHeader={({ section }) => (
          <Text variant="title" style={styles.sectionTitle} accessibilityRole="header">
            {section.title}
          </Text>
        )}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        renderItem={({ item: n }) => (
          <Pressable
            onPress={() => router.push({ pathname: '/notifications/[id]', params: { id: n.id } })}
            onLongPress={(e) => openItemMenu(n, e)}
            accessibilityRole="button"
            accessibilityLabel={`${n.read ? '' : 'Unread. '}${n.title}. ${n.body}`}
            accessibilityHint="Long press for options"
            style={({ pressed }) => [styles.card, pressed && styles.pressed]}
          >
            <NotificationIcon type={n.type} />
            <View style={styles.text}>
              <Text variant="title" numberOfLines={1}>
                {n.title}
              </Text>
              <Text variant="body" color="textSecondary" numberOfLines={2}>
                {n.body}
              </Text>
              <Text variant="caption" color="textTertiary">
                {formatTimeAgo(n.createdAt, now)}
              </Text>
            </View>
            <View style={styles.side}>
              <Pressable onPress={(e) => openItemMenu(n, e)} hitSlop={12} accessibilityRole="button" accessibilityLabel={`Options for ${n.title}`}>
                <Icon name="more-vertical" size={20} color="black" />
              </Pressable>
              {!n.read && <View style={styles.dot} accessibilityLabel="Unread" />}
            </View>
          </Pressable>
        )}
        ListEmptyComponent={renderEmpty}
        refreshing={query.isRefetching}
        onRefresh={() => void query.refetch()}
      />
      <PopoverMenu visible={!!menu} anchor={menu?.anchor} items={menu?.items ?? []} onClose={() => setMenu(null)} />
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  container: { flex: 1, backgroundColor: colors.background },
  list: { paddingHorizontal: gutter.app, paddingBottom: spacing.xxl, flexGrow: 1 },
  skeletons: { gap: spacing.sm, paddingTop: spacing.lg },
  sectionTitle: { marginTop: spacing.lg, marginBottom: spacing.sm },
  separator: { height: spacing.sm },
  card: { flexDirection: 'row', gap: spacing.md, padding: spacing.md, borderRadius: radii.xl, backgroundColor: colors.surface, alignItems: 'center' },
  pressed: { opacity: 0.85 },
  text: { flex: 1, gap: spacing.xxs },
  side: { alignSelf: 'stretch', justifyContent: 'space-between', alignItems: 'flex-end' },
  dot: { width: 10, height: 10, borderRadius: radii.full, backgroundColor: colors.success },
}));
