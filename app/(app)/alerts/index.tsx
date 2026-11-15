/**
 * Program alerts (decision 33, not in Figma). "Notify me when a program opens" for a place
 * and/or causes, so a thin Home feed still gives volunteers a reason to stay. When an
 * organization publishes a matching program, the server sends a notification.
 */
import { Alert, Pressable, View } from 'react-native';
import { router } from 'expo-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Button, Card, EmptyState, Icon, ListCardSkeleton, QueryState, Screen, ScreenHeader, Tag, Text } from '@/components';
import { communityService, queryKeys } from '@/services';
import { makeStyles, spacing } from '@/theme';
import type { ProgramAlert } from '@/types';
import { formatDate } from '@/utils/format';

export default function ProgramAlerts() {
  const styles = useStyles();
  const qc = useQueryClient();
  const query = useQuery({ queryKey: queryKeys.programAlerts, queryFn: communityService.getProgramAlerts });
  const remove = useMutation({
    mutationFn: communityService.deleteProgramAlert,
    onMutate: (id) => qc.setQueryData<ProgramAlert[]>(queryKeys.programAlerts, (l) => l?.filter((a) => a.id !== id)),
    onError: (e) => Alert.alert('Couldn’t delete the alert', e.message),
    onSettled: () => qc.invalidateQueries({ queryKey: queryKeys.programAlerts }),
  });
  const count = query.data?.length ?? 0;

  return (
    <Screen
      header={<ScreenHeader title="Program alerts" back />}
      footer={count > 0 && count < communityService.MAX_ALERTS ? <Button title="New alert" leftIcon="plus" onPress={() => router.push('/alerts/new')} /> : undefined}
      refreshing={query.isRefetching}
      onRefresh={() => void query.refetch()}
    >
      <QueryState
        query={query}
        loading={
          <View style={styles.list}>
            <ListCardSkeleton />
            <ListCardSkeleton />
          </View>
        }
        empty={
          <EmptyState
            icon="bell"
            title="No alerts yet"
            message="Tell us where and what you’d like to volunteer for. We’ll notify you as soon as a matching program opens."
            actionLabel="Create an alert"
            onAction={() => router.push('/alerts/new')}
          />
        }
      >
        {(alerts) => (
          <View style={styles.list}>
            <Text variant="body" color="textSecondary">
              We’ll notify you when a program matching one of these opens.
            </Text>
            {alerts.map((a) => (
              <Card key={a.id} style={styles.card}>
                <View style={styles.row}>
                  <Icon name="map-pin" size={18} color="primaryText" />
                  <Text variant="title" style={styles.flex}>
                    {a.state ?? 'Anywhere'}
                  </Text>
                  <Pressable onPress={() => remove.mutate(a.id)} hitSlop={12} accessibilityRole="button" accessibilityLabel={`Delete alert for ${a.state ?? 'anywhere'}`}>
                    <Icon name="trash" size={20} color="danger" />
                  </Pressable>
                </View>
                <View style={styles.tags}>
                  {a.interests.length ? a.interests.map((i) => <Tag key={i.id} label={i.name} />) : <Tag label="Any cause" />}
                </View>
                <Text variant="caption" color="textTertiary">
                  Created {formatDate(a.createdAt)}
                </Text>
              </Card>
            ))}
            {count >= communityService.MAX_ALERTS && (
              <Text variant="caption" color="textTertiary" align="center">
                You’ve reached {communityService.MAX_ALERTS} alerts. Delete one to add another.
              </Text>
            )}
          </View>
        )}
      </QueryState>
    </Screen>
  );
}

const useStyles = makeStyles(() => ({
  list: { gap: spacing.md },
  card: { gap: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  flex: { flex: 1 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
}));
