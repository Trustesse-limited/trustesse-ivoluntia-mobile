/**
 * More → My Programs (improvised, not in Figma). One place for every program the
 * volunteer has joined, asked to join, saved or been turned down for. Replaces the
 * separate Favourites screen (9.4): Favourites is one of the chips here.
 */
import { useState } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, ScrollView, View } from 'react-native';
import { router } from 'expo-router';
import { useInfiniteQuery } from '@tanstack/react-query';
import { EmptyState, ErrorState, ProgramCard, ProgramCardSkeleton, ScreenHeader, Tag, type IconName } from '@/components';
import { useToggleFavourite } from '@/hooks/useToggleFavourite';
import { participationService, queryKeys } from '@/services';
import { useTheme, makeStyles, gutter, spacing } from '@/theme';
import type { MyProgramsFilter, Program } from '@/types';

const FILTERS: { value: MyProgramsFilter; label: string; empty: { icon: IconName; title: string; message: string } }[] = [
  { value: 'all', label: 'All', empty: { icon: 'hand-heart', title: 'No programs yet', message: 'Programs you join or save will show up here.' } },
  { value: 'approved', label: 'Joined', empty: { icon: 'check-circle', title: 'Not joined yet', message: 'Once an organizer approves your request, the program shows up here.' } },
  { value: 'waitlist', label: 'Waiting list', empty: { icon: 'clock', title: 'Not on any waiting list', message: 'Join a program that hasn’t started yet and it shows up here until it starts.' } },
  { value: 'pending', label: 'Under review', empty: { icon: 'clock', title: 'No requests under review', message: 'Requests waiting for an organizer’s approval show up here.' } },
  { value: 'favourite', label: 'Favourites', empty: { icon: 'heart', title: 'No favourites yet', message: 'Tap the heart on a program to save it for later.' } },
  { value: 'rejected', label: 'Not approved', empty: { icon: 'info', title: 'Nothing here', message: 'Requests that weren’t approved show up here.' } },
];

export default function MyPrograms() {
  const styles = useStyles();
  const { colors } = useTheme();
  const [filter, setFilter] = useState<MyProgramsFilter>('all');
  const toggleFavourite = useToggleFavourite();

  const query = useInfiniteQuery({
    queryKey: queryKeys.myPrograms(filter),
    queryFn: ({ pageParam }) => participationService.getMyPrograms(filter, { page: pageParam }),
    initialPageParam: 1,
    getNextPageParam: (last) => (last.hasNextPage ? last.page + 1 : undefined),
  });
  const programs = query.data?.pages.flatMap((p) => p.items) ?? [];
  const counts = query.data?.pages[0]?.counts;
  const current = FILTERS.find((f) => f.value === filter)!;

  const renderEmpty = () => {
    if (query.isPending)
      return (
        <View style={styles.cards}>
          <ProgramCardSkeleton />
          <ProgramCardSkeleton />
        </View>
      );
    if (query.isError) return <ErrorState message={query.error.message} error={query.error} onRetry={() => query.refetch()} />;
    return (
      <EmptyState
        {...current.empty}
        actionLabel="Browse programs"
        onAction={() => router.navigate('/home')}
      />
    );
  };

  return (
    <View style={styles.container}>
      <ScreenHeader title="My Programs" back />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipsBar} contentContainerStyle={styles.chips}>
        {FILTERS.map((f) => (
          <Tag
            key={f.value}
            label={counts ? `${f.label} (${counts[f.value]})` : f.label}
            selected={filter === f.value}
            onPress={() => setFilter(f.value)}
            tone="onWhite"
          />
        ))}
      </ScrollView>

      <FlatList<Program>
        data={programs}
        keyExtractor={(p) => p.id}
        contentContainerStyle={styles.list}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListEmptyComponent={renderEmpty}
        renderItem={({ item }) => (
          <ProgramCard
            program={item}
            showParticipationDate
            onPress={() => router.push({ pathname: '/programs/[id]', params: { id: item.id } })}
            onToggleFavourite={() => toggleFavourite.mutate({ id: item.id, favourite: !item.isFavourite })}
          />
        )}
        onEndReached={() => query.hasNextPage && !query.isFetchingNextPage && query.fetchNextPage()}
        onEndReachedThreshold={0.5}
        ListFooterComponent={query.isFetchingNextPage ? <ActivityIndicator color={colors.primaryText} style={styles.footer} /> : undefined}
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
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  container: { flex: 1, backgroundColor: colors.background },
  // flexGrow/flexShrink 0: stops the horizontal bar being squashed by the list (see FilterBar).
  chipsBar: { flexGrow: 0, flexShrink: 0, backgroundColor: colors.surface, marginBottom: spacing.md },
  chips: { gap: spacing.sm, paddingHorizontal: gutter.app, paddingBottom: spacing.md },
  list: { paddingHorizontal: gutter.app, paddingBottom: spacing.xl, flexGrow: 1 },
  cards: { gap: spacing.sm },
  separator: { height: 9 },
  footer: { paddingVertical: spacing.lg },
}));
