/**
 * Joined volunteers (Flow 4.5). Figma: 4810:1674. Searchable list.
 * The search is debounced so typing doesn't send a request per keystroke.
 */
import { useState } from 'react';
import { ActivityIndicator, FlatList, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { keepPreviousData, useInfiniteQuery } from '@tanstack/react-query';
import { Avatar, Divider, EmptyState, ErrorState, ScreenHeader, Skeleton, Text, TextField } from '@/components';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { participationService, queryKeys } from '@/services';
import { useTheme, makeStyles, gutter, radii, sizes, spacing } from '@/theme';
import type { Volunteer } from '@/types';

export default function Volunteers() {
  const styles = useStyles();
  const { colors } = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [search, setSearch] = useState('');
  const term = useDebouncedValue(search.trim());

  const query = useInfiniteQuery({
    queryKey: queryKeys.programVolunteers(id, term),
    queryFn: ({ pageParam }) => participationService.getProgramVolunteers(id, term, { page: pageParam }),
    initialPageParam: 1,
    getNextPageParam: (last) => (last.hasNextPage ? last.page + 1 : undefined),
    placeholderData: keepPreviousData, // keep the old list visible while a new search loads
  });
  const volunteers = query.data?.pages.flatMap((p) => p.items) ?? [];
  const total = query.data?.pages[0]?.totalCount;

  const renderEmpty = () => {
    if (query.isPending)
      return (
        <View style={styles.skeletons}>
          {[0, 1, 2, 3, 4].map((i) => (
            <View key={i} style={styles.row}>
              <Skeleton width={sizes.avatarSm + 9} height={sizes.avatarSm + 9} radius={radii.full} />
              <View style={styles.flex}>
                <Skeleton width="55%" />
                <Skeleton width="35%" height={12} style={styles.skeletonGap} />
              </View>
            </View>
          ))}
        </View>
      );
    if (query.isError) return <ErrorState message={query.error.message} error={query.error} onRetry={() => query.refetch()} />;
    return term ? (
      <EmptyState title="No volunteers found" message={`No one matches “${term}”.`} />
    ) : (
      <EmptyState icon="users" title="No volunteers yet" message="Be the first to join this program." />
    );
  };

  return (
    <View style={styles.container}>
      <ScreenHeader title="Joined Volunteers" back />
      <View style={styles.searchWrap}>
        <TextField
          leftIcon="search"
          placeholder="Search volunteers"
          value={search}
          onChangeText={setSearch}
          returnKeyType="search"
          autoCorrect={false}
          accessibilityLabel="Search volunteers"
        />
        {total != null && (
          <Text variant="caption" color="textTertiary">
            {total} {total === 1 ? 'volunteer' : 'volunteers'}
          </Text>
        )}
      </View>
      <FlatList<Volunteer>
        data={volunteers}
        keyExtractor={(v) => v.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <Avatar uri={item.avatarUrl} name={item.name} size={sizes.avatarSm + 9} />
            <View style={styles.flex}>
              <Text variant="bodyStrong">{item.name}</Text>
              <Text variant="caption" color="textTertiary">
                {item.location}
              </Text>
            </View>
          </View>
        )}
        ItemSeparatorComponent={() => <Divider />}
        ListEmptyComponent={renderEmpty}
        onEndReached={() => query.hasNextPage && !query.isFetchingNextPage && query.fetchNextPage()}
        onEndReachedThreshold={0.5}
        ListFooterComponent={query.isFetchingNextPage ? <ActivityIndicator color={colors.primaryText} style={styles.footer} /> : undefined}
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
      />
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  container: { flex: 1, backgroundColor: colors.surface },
  searchWrap: { paddingHorizontal: gutter.app, gap: spacing.sm, paddingBottom: spacing.sm },
  list: { paddingHorizontal: gutter.app, paddingBottom: spacing.xxl, flexGrow: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.md },
  flex: { flex: 1 },
  skeletons: { gap: spacing.xs },
  skeletonGap: { marginTop: spacing.sm },
  footer: { paddingVertical: spacing.lg },
}));
