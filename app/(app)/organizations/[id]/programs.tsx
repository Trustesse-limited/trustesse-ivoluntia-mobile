/**
 * All programs by an organization (added, not in Figma). Opened from "See all programs"
 * on Organization details. Same rows, loaded page by page.
 */
import { ActivityIndicator, FlatList, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useInfiniteQuery } from '@tanstack/react-query';
import { Divider, EmptyState, ErrorState, ScreenHeader, Skeleton } from '@/components';
import { OrgProgramRow } from '@/features/organizations/OrgProgramRow';
import { organizationService, queryKeys } from '@/services';
import { useTheme, makeStyles, gutter, spacing } from '@/theme';
import type { Program } from '@/types';

const PAGE_SIZE = 10;

export default function OrganizationPrograms() {
  const styles = useStyles();
  const { colors } = useTheme();
  const { id, name } = useLocalSearchParams<{ id: string; name?: string }>();
  const query = useInfiniteQuery({
    queryKey: queryKeys.organizationPrograms(id, PAGE_SIZE),
    queryFn: ({ pageParam }) => organizationService.getOrganizationPrograms(id, { page: pageParam, pageSize: PAGE_SIZE }),
    initialPageParam: 1,
    getNextPageParam: (last) => (last.hasNextPage ? last.page + 1 : undefined),
  });
  const programs = query.data?.pages.flatMap((p) => p.items) ?? [];

  const renderEmpty = () => {
    if (query.isPending)
      return (
        <View style={styles.skeletons}>
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} height={80} />
          ))}
        </View>
      );
    if (query.isError) return <ErrorState message={query.error.message} error={query.error} onRetry={() => query.refetch()} />;
    return <EmptyState icon="hand-heart" title="No programs yet" message="This organization hasn’t posted any programs." />;
  };

  return (
    <View style={styles.container}>
      <ScreenHeader title={name ? `Programs by ${name}` : 'Programs'} back />
      <FlatList<Program>
        data={programs}
        keyExtractor={(p) => p.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <OrgProgramRow program={item} onPress={() => router.push({ pathname: '/programs/[id]', params: { id: item.id } })} />
        )}
        ItemSeparatorComponent={() => <Divider />}
        ListEmptyComponent={renderEmpty}
        onEndReached={() => query.hasNextPage && !query.isFetchingNextPage && query.fetchNextPage()}
        onEndReachedThreshold={0.5}
        ListFooterComponent={query.isFetchingNextPage ? <ActivityIndicator color={colors.primaryText} style={styles.footer} /> : undefined}
      />
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  container: { flex: 1, backgroundColor: colors.background },
  list: { paddingHorizontal: gutter.app, paddingBottom: spacing.xxl, flexGrow: 1 },
  skeletons: { gap: spacing.md, paddingTop: spacing.lg },
  footer: { paddingVertical: spacing.lg },
}));
