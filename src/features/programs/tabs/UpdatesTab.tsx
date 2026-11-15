import { useEffect } from 'react';
import { Pressable, View } from 'react-native';
import { Image } from 'expo-image';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Card, EmptyState, Icon, ListCardSkeleton, Pill, QueryState, Text } from '@/components';
import { programContentService, queryKeys } from '@/services';
import { makeStyles, radii, spacing } from '@/theme';
import type { Program, ProgramUpdate } from '@/types';
import { formatRelative } from '@/utils/format';
import { imageSource } from '@/utils/imageSource';
import { openUrl } from '@/utils/openUrl';
import { ReadMoreText } from '../ReadMoreText';
import { MembersOnly } from './MembersOnly';

/**
 * Updates tab (joined volunteers only): broadcasts from the organizer. Read-only, pinned
 * first then newest. Opening the tab marks everything read; the blue dots stay until the
 * next refresh so you can still see which ones were new.
 */
export function UpdatesTab({ program }: { program: Program }) {
  const styles = useStyles();
  const allowed = programContentService.canSeeProgramContent(program);
  const query = useQuery({
    queryKey: queryKeys.programUpdates(program.id),
    queryFn: () => programContentService.getProgramUpdates(program.id),
    enabled: allowed,
  });
  useMarkRead(program, allowed && query.isSuccess);

  if (!allowed) return <MembersOnly program={program} what="updates" />;
  return (
    <QueryState
      query={query}
      loading={
        <View style={styles.list}>
          <ListCardSkeleton />
          <ListCardSkeleton />
        </View>
      }
      isEmpty={(d) => d.length === 0}
      empty={<EmptyState icon="bell" title="No updates yet" message="Messages from the organizer will appear here." />}
    >
      {(updates) => (
        <View style={styles.list}>
          {updates.map((u) => (
            <UpdateCard key={u.id} update={u} />
          ))}
        </View>
      )}
    </QueryState>
  );
}

/** Once the updates have loaded, tell the API they've been read and clear the unread badges. */
function useMarkRead(program: Program, ready: boolean) {
  const qc = useQueryClient();
  const { mutate } = useMutation({
    mutationFn: () => programContentService.markUpdatesRead(program.id),
    onSuccess: () => {
      qc.setQueryData<Program>(queryKeys.program(program.id), (p) => (p ? { ...p, unreadUpdatesCount: 0 } : p));
      qc.invalidateQueries({ queryKey: ['programs'] }); // the "2 new" badge on program cards
    },
  });
  const unread = program.unreadUpdatesCount > 0;
  // An effect is right here: it's a side effect (a request) caused by the tab being shown.
  useEffect(() => {
    if (ready && unread) mutate();
  }, [ready, unread, mutate]);
}

function UpdateCard({ update: u }: { update: ProgramUpdate }) {
  const styles = useStyles();
  return (
    <Card style={styles.card}>
      <View style={styles.meta}>
        {!u.isRead && <View style={styles.dot} accessibilityLabel="New" />}
        {u.pinned && <Pill label="Pinned" />}
        <Text variant="caption" color="textTertiary" style={styles.flex}>
          {formatRelative(u.postedAt)}
        </Text>
      </View>
      <Text variant="title">{u.title}</Text>
      <ReadMoreText text={u.body} />
      {u.imageUrl && <Image source={imageSource(u.imageUrl)} style={styles.image} contentFit="cover" transition={200} />}
      {u.link && (
        <Pressable
          onPress={() => openUrl(u.link!.url)}
          accessibilityRole="link"
          style={({ pressed }) => [styles.link, pressed && styles.pressed]}
        >
          <Icon name="globe" size={18} color="primaryText" />
          <Text variant="label" color="primaryText" style={styles.flex} numberOfLines={1}>
            {u.link.title}
          </Text>
          <Icon name="arrow-forward" size={18} color="primaryText" />
        </Pressable>
      )}
    </Card>
  );
}

const useStyles = makeStyles((colors) => ({
  list: { gap: spacing.md },
  card: { gap: spacing.sm },
  meta: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  dot: { width: 8, height: 8, borderRadius: radii.full, backgroundColor: colors.primary },
  flex: { flex: 1 },
  image: { height: 160, width: '100%', borderRadius: radii.sm, backgroundColor: colors.imagePlaceholder },
  link: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radii.md,
    backgroundColor: colors.primaryTint,
  },
  pressed: { opacity: 0.8 },
}));
