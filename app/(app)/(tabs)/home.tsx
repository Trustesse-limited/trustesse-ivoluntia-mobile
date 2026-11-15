/**
 * Home: programs feed (Flow 3.1). Figma: 1775:63.
 *
 * Data: useInfiniteQuery loads pages of programs from the services layer
 * ("load more" when you reach the end). The query key includes the search and
 * filters, so changing either fetches a fresh list (and caches it).
 */
import { useState } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, View } from 'react-native';
import { router } from 'expo-router';
import { useInfiniteQuery } from '@tanstack/react-query';
import { Button, EmptyState, ErrorState, ProgramCard, ProgramCardSkeleton, Text } from '@/components';
import { FilterBar } from '@/features/home/FilterBar';
import { FeedSuggestions } from '@/features/home/FeedSuggestions';
import { HomeHeader } from '@/features/home/HomeHeader';
import { activeFilterCount, EMPTY_FILTERS, type HomeFilters } from '@/features/home/filters';
import { useToggleFavourite } from '@/hooks/useToggleFavourite';
import { getPrograms, queryKeys } from '@/services';
import { useTheme, makeStyles, gutter, spacing } from '@/theme';

const PAGE_SIZE = 5;

export default function Home() {
  const styles = useStyles();
  const { colors } = useTheme();
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState<HomeFilters>(EMPTY_FILTERS);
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
      {filtering && query.isSuccess && (
        <View style={styles.resultsRow}>
          <Text variant="label" color="textSecondary" style={styles.flex} numberOfLines={1}>
            {total} {total === 1 ? 'program' : 'programs'}
            {search ? ` for “${search}”` : ''}
          </Text>
          <Text variant="label" color="primaryText" onPress={clearAll} accessibilityRole="button">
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
    if (query.isError) return <ErrorState message={query.error.message} error={query.error} onRetry={() => query.refetch()} />;
    return filtering ? (
      <View style={styles.cards}>
        <EmptyState
          title="No programs match"
          message="Try a different search or remove some filters."
          actionLabel="Clear all"
          onAction={clearAll}
        />
        <FeedSuggestions title="Want to know when one opens?" state={filters.location} />
      </View>
    ) : (
      <View style={styles.cards}>
        <EmptyState icon="hand-heart" title="No programs yet" message="New volunteering opportunities will appear here." />
        <FeedSuggestions title="Be the first to know" />
      </View>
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
            <ActivityIndicator color={colors.primaryText} style={styles.footer} />
          ) : query.isFetchNextPageError ? (
            <Button title="Couldn’t load more. Retry" variant="ghost" size="md" onPress={() => query.fetchNextPage()} />
          ) : programs.length > 0 && !query.hasNextPage ? (
            <View style={styles.end}>
              <Text variant="caption" color="textTertiary" align="center">
                You’ve seen all programs
              </Text>
              <FeedSuggestions state={filters.location} />
            </View>
          ) : undefined
        }
        refreshControl={
          <RefreshControl
            refreshing={query.isRefetching && !query.isFetchingNextPage}
            onRefresh={() => {
              query.refetch();
            }}
            tintColor={colors.primaryText}
            colors={[colors.primaryText]}
          />
        }
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  end: { gap: spacing.lg, paddingVertical: spacing.lg },
  container: { flex: 1, backgroundColor: colors.background },
  list: { paddingHorizontal: gutter.app, paddingBottom: spacing.xl, flexGrow: 1 },
  listHeader: { gap: spacing.md, paddingBottom: spacing.sm },
  resultsRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  flex: { flex: 1 },
  cards: { gap: spacing.sm },
  separator: { height: 9 },
  footer: { paddingVertical: spacing.lg },
}));
