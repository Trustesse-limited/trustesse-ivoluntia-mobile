/**
 * My Activity / My History (Flow 8.1–8.2). Figma: 3731-8169 / 3731-8203.
 * Totals (programs, donations), then [Active | History]:
 * - Active: approved programs running or about to start + gifts to programs still running
 * - History: completed, left, cancelled + other donations (decision 29) + volunteering logged
 *   by the user ("Self-reported", decision 33; the + in the header)
 * Tapping a row opens Activity details.
 */
import { useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, View } from 'react-native';
import { router } from 'expo-router';
import { useInfiniteQuery } from '@tanstack/react-query';
import { EmptyState, ErrorState, Icon, ListCardSkeleton, ScreenHeader, SegmentedControl, Skeleton, Text, type IconName } from '@/components';
import { ActivityCard } from '@/features/activity/ActivityCard';
import { activityService, queryKeys } from '@/services';
import { useTheme, makeStyles, gutter, radii, spacing } from '@/theme';
import type { ActivityPage, ActivityTab } from '@/types';
import { formatMoney } from '@/utils/format';

const TABS: { value: ActivityTab; label: string }[] = [
  { value: 'active', label: 'Active' },
  { value: 'history', label: 'History' },
];

export default function Activity() {
  const styles = useStyles();
  const { colors } = useTheme();
  const [tab, setTab] = useState<ActivityTab>('active');
  const query = useInfiniteQuery({
    queryKey: queryKeys.activity(tab),
    queryFn: ({ pageParam }) => activityService.getActivity(tab, { page: pageParam }),
    initialPageParam: 1,
    getNextPageParam: (last) => (last.hasNextPage ? last.page + 1 : undefined),
  });
  const items = query.data?.pages.flatMap((p) => p.items) ?? [];
  const totals = query.data?.pages[0]?.totals;

  const renderEmpty = () => {
    if (query.isPending)
      return (
        <View style={styles.cards}>
          <ListCardSkeleton />
          <ListCardSkeleton />
          <ListCardSkeleton />
        </View>
      );
    if (query.isError) return <ErrorState message={query.error.message} error={query.error} onRetry={() => query.refetch()} />;
    return tab === 'active' ? (
      <EmptyState
        icon="calendar"
        title="Nothing active yet"
        message="Programs you’ve been approved for and your donations to running programs show up here."
        actionLabel="Browse programs"
        onAction={() => router.navigate('/home')}
      />
    ) : (
      <EmptyState
        icon="clock"
        title="No history yet"
        message="Programs you complete or leave, your past donations, and volunteering you log yourself show up here."
        actionLabel="Log volunteering"
        onAction={() => router.push('/activity/log')}
      />
    );
  };

  return (
    <View style={styles.container}>
      <ScreenHeader
        title={tab === 'active' ? 'My Activity' : 'My History'}
        right={
          <Pressable onPress={() => router.push('/activity/log')} hitSlop={12} accessibilityRole="button" accessibilityLabel="Log volunteering done elsewhere">
            <Icon name="plus" color="black" />
          </Pressable>
        }
      />
      <FlatList
        data={items}
        keyExtractor={(i) => `${i.kind}-${i.id}`}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <View style={styles.header}>
            <Totals totals={totals} />
            <SegmentedControl options={TABS} value={tab} onChange={setTab} />
          </View>
        }
        renderItem={({ item }) => (
          <ActivityCard item={item} onPress={() => router.push({ pathname: '/activity/[id]', params: { id: item.id } })} />
        )}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListEmptyComponent={renderEmpty}
        onEndReached={() => query.hasNextPage && !query.isFetchingNextPage && query.fetchNextPage()}
        onEndReachedThreshold={0.5}
        ListFooterComponent={query.isFetchingNextPage ? <ActivityIndicator color={colors.primaryText} style={styles.more} /> : undefined}
        refreshing={query.isRefetching && !query.isFetchingNextPage}
        onRefresh={() => void query.refetch()}
      />
    </View>
  );
}

/** Blue totals card (Figma): Total Programs · Total Donations. */
function Totals({ totals }: { totals?: ActivityPage['totals'] }) {
  const styles = useStyles();
  if (!totals) return <Skeleton height={104} radius={radii.lg} />;
  const tiles: { icon: IconName; label: string; value: string }[] = [
    { icon: 'calendar', label: 'Total Programs', value: String(totals.programsCount) },
    { icon: 'donation', label: 'Total Donations', value: formatMoney(totals.donationsTotal) },
  ];
  return (
    <View style={styles.totals}>
      {tiles.map((t) => (
        <View key={t.label} style={styles.tile} accessible accessibilityLabel={`${t.label}: ${t.value}`}>
          <View style={styles.tileLabel}>
            <Icon name={t.icon} color="textOnPrimary" />
            <Text variant="title" color="textOnPrimary" style={styles.flex}>
              {t.label}
            </Text>
          </View>
          <Text variant="titleLarge" color="textOnPrimary" align="center" numberOfLines={1} adjustsFontSizeToFit>
            {t.value}
          </Text>
        </View>
      ))}
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  container: { flex: 1, backgroundColor: colors.background },
  list: { paddingHorizontal: gutter.app, paddingBottom: spacing.xxl, flexGrow: 1 },
  header: { gap: spacing.lg, paddingTop: spacing.lg, paddingBottom: spacing.lg },
  cards: { gap: spacing.sm },
  separator: { height: spacing.sm },
  more: { marginVertical: spacing.lg },
  totals: { flexDirection: 'row', gap: spacing.lg, backgroundColor: colors.primary, borderRadius: radii.lg, padding: spacing.lg },
  tile: { flex: 1, gap: spacing.md },
  tileLabel: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  flex: { flex: 1 },
}));
