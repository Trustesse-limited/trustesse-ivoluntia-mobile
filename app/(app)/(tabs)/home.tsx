/**
 * Home: programs feed (Flow 3.1). Figma: 1775:63.
 *
 * Data: useInfiniteQuery loads pages of programs from the services layer
 * ("load more" when you reach the end). The query key includes the search and
 * filters, so changing either fetches a fresh list (and caches it).
 */
import { useState } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { useInfiniteQuery } from '@tanstack/react-query';
import { Button, EmptyState, ErrorState, InfoBanner, ProgramCard, ProgramCardSkeleton, Text } from '@/components';
import { FilterBar } from '@/features/home/FilterBar';
import { HomeHeader } from '@/features/home/HomeHeader';
import { activeFilterCount, EMPTY_FILTERS, type HomeFilters } from '@/features/home/filters';
import { useToggleFavourite } from '@/hooks/useToggleFavourite';
import { useAuth } from '@/providers/AuthProvider';
import { getPrograms, queryKeys } from '@/services';
import { colors, gutter, spacing } from '@/theme';

const PAGE_SIZE = 5;

export default function Home() {
  const { user } = useAuth();
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState<HomeFilters>(EMPTY_FILTERS);
  const [bannerHidden, setBannerHidden] = useState(false);
  const toggleFavourite = useToggleFavourite();

  const query = useInfiniteQuery({
    queryKey: queryKeys.programs({ search, ...filters }),
    queryFn: ({ pageParam }) => getPrograms({ search, ...filters }, { page: pageParam, pageSize: PAGE_SIZE }),
    initialPageParam: 1,
    getNextPageParam: (last) => (last.hasNextPage ? last.page + 1 : undefined),
  });

  const programs = query.data?.pages.flatMap((p) => p.items) ?? [];
  const total = query.data?.pages[0]?.totalCount ?? 0;
  const filtering = !!search || activeFilterCount(filters) > 0;
  const clearAll = () => {
    setSearch('');
    setFilters(EMPTY_FILTERS);
  };

  const listHeader = (
    <View style={styles.listHeader}>
      {user?.status === 'under_review' && !bannerHidden && (
        <InfoBanner
          tone="warning"
          title="Your account is under review"
          message="You can explore programs now. Joining unlocks once an admin approves your account (usually within 24 hours)."
          onDismiss={() => setBannerHidden(true)}
        />
      )}
      {filtering && query.isSuccess && (
        <View style={styles.resultsRow}>
          <Text variant="label" color="textSecondary" style={styles.flex} numberOfLines={1}>
            {total} {total === 1 ? 'program' : 'programs'}
            {search ? ` for “${search}”` : ''}
          </Text>
          <Text variant="label" color="primary" onPress={clearAll} accessibilityRole="button">
            Clear all
          </Text>
        </View>
      )}
    </View>
  );

  const renderEmpty = () => {
    if (query.isPending)
      return (
        <View style={styles.cards}>
          <ProgramCardSkeleton />
          <ProgramCardSkeleton />
        </View>
      );
    if (query.isError) return <ErrorState message={query.error.message} onRetry={() => query.refetch()} />;
    return filtering ? (
      <EmptyState
        title="No programs match"
        message="Try a different search or remove some filters."
        actionLabel="Clear all"
        onAction={clearAll}
      />
    ) : (
      <EmptyState icon="hand-heart" title="No programs yet" message="New volunteering opportunities will appear here. Check back soon." />
    );
  };

  return (
    <View style={styles.container}>
      <HomeHeader search={search} onSearch={setSearch} />
      <FilterBar filters={filters} onChange={setFilters} />

      <FlatList
        data={programs}
        keyExtractor={(p) => p.id}
        contentContainerStyle={styles.list}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListHeaderComponent={listHeader}
        ListEmptyComponent={renderEmpty}
        renderItem={({ item }) => (
          <ProgramCard
            program={item}
            onPress={() => router.push({ pathname: '/programs/[id]', params: { id: item.id } })}
            onToggleFavourite={() => toggleFavourite.mutate({ id: item.id, favourite: !item.isFavourite })}
          />
        )}
        onEndReached={() => query.hasNextPage && !query.isFetchingNextPage && query.fetchNextPage()}
        onEndReachedThreshold={0.5}
        ListFooterComponent={
          query.isFetchingNextPage ? (
            <ActivityIndicator color={colors.primary} style={styles.footer} />
          ) : query.isFetchNextPageError ? (
            <Button title="Couldn’t load more. Retry" variant="ghost" size="md" onPress={() => query.fetchNextPage()} />
          ) : programs.length > 0 && !query.hasNextPage ? (
            <Text variant="caption" color="textTertiary" align="center" style={styles.footer}>
              You’ve seen all programs
            </Text>
          ) : undefined
        }
        refreshControl={
          <RefreshControl
            refreshing={query.isRefetching && !query.isFetchingNextPage}
            onRefresh={() => {
              query.refetch();
            }}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  list: { paddingHorizontal: gutter.app, paddingBottom: spacing.xl, flexGrow: 1 },
  listHeader: { gap: spacing.md, paddingBottom: spacing.sm },
  resultsRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  flex: { flex: 1 },
  cards: { gap: spacing.sm },
  separator: { height: 9 },
  footer: { paddingVertical: spacing.lg },
});
