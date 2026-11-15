import { Pressable, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { Card, EmptyState, Icon, ListCardSkeleton, Pill, QueryState, Text, type IconName } from '@/components';
import { programContentService, queryKeys } from '@/services';
import { makeStyles, radii, spacing } from '@/theme';
import type { Program, ProgramResource } from '@/types';
import { formatFileSize } from '@/utils/format';
import { openUrl } from '@/utils/openUrl';
import { MembersOnly } from './MembersOnly';

const NEW_FOR_MS = 7 * 24 * 60 * 60 * 1000;

/**
 * Resources tab (joined volunteers only): files and links shared by the organizer.
 * Tapping opens them with the phone (PDF viewer, browser, Maps).
 */
export function ResourcesTab({ program }: { program: Program }) {
  const styles = useStyles();
  const allowed = programContentService.canSeeProgramContent(program);
  const query = useQuery({
    queryKey: queryKeys.programResources(program.id),
    queryFn: () => programContentService.getProgramResources(program.id),
    enabled: allowed,
  });

  if (!allowed) return <MembersOnly program={program} what="files and links" />;
  return (
    <QueryState
      query={query}
      loading={
        <View style={styles.list}>
          <ListCardSkeleton />
          <ListCardSkeleton />
        </View>
      }
      empty={<EmptyState icon="file-document" title="No resources yet" message="Guides, forms and links from the organizer will appear here." />}
    >
      {(resources) => {
        const files = resources.filter((r) => r.kind === 'file');
        const links = resources.filter((r) => r.kind === 'link');
        return (
          <View style={styles.list}>
            {files.length > 0 && <Group title="Files" items={files} now={query.dataUpdatedAt} />}
            {links.length > 0 && <Group title="Links" items={links} now={query.dataUpdatedAt} />}
          </View>
        );
      }}
    </QueryState>
  );
}

function Group({ title, items, now }: { title: string; items: ProgramResource[]; now: number }) {
  const styles = useStyles();
  return (
    <View style={styles.group}>
      <Text variant="labelSmall" color="textTertiary" accessibilityRole="header">
        {title.toUpperCase()}
      </Text>
      <Card padding={0}>
        {items.map((r, i) => (
          <ResourceRow key={r.id} resource={r} last={i === items.length - 1} now={now} />
        ))}
      </Card>
    </View>
  );
}

/** `now` = when the list was fetched, so "New" doesn't change between renders. */
function ResourceRow({ resource: r, last, now }: { resource: ProgramResource; last: boolean; now: number }) {
  const styles = useStyles();
  const isNew = now - new Date(r.addedAt).getTime() < NEW_FOR_MS;
  const icon: IconName = r.kind === 'link' ? 'globe' : r.file.mimeType.startsWith('image/') ? 'photo' : 'file-document';
  const fallback =
    r.kind === 'file'
      ? `${r.file.mimeType === 'application/pdf' ? 'PDF' : 'Image'} · ${formatFileSize(r.file.sizeBytes)}`
      : r.url.replace(/^https?:\/\//, '');
  return (
    <Pressable
      onPress={() => openUrl(r.kind === 'file' ? r.file.url : r.url)}
      accessibilityRole={r.kind === 'link' ? 'link' : 'button'}
      accessibilityLabel={`${r.title}${isNew ? ', new' : ''}`}
      style={({ pressed }) => [styles.row, !last && styles.rowBorder, pressed && styles.pressed]}
    >
      <View style={styles.icon}>
        <Icon name={icon} size={20} color="primaryText" />
      </View>
      <View style={styles.text}>
        <View style={styles.titleRow}>
          <Text variant="bodyStrong" numberOfLines={1} style={styles.shrink}>
            {r.title}
          </Text>
          {isNew && <Pill label="New" tone="success" />}
        </View>
        <Text variant="caption" color="textTertiary" numberOfLines={1}>
          {r.description ?? fallback}
        </Text>
      </View>
      <Icon name={r.kind === 'file' ? 'download' : 'arrow-forward'} size={20} color="textTertiary" />
    </Pressable>
  );
}

const useStyles = makeStyles((colors) => ({
  list: { gap: spacing.xl },
  group: { gap: spacing.md },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.md },
  rowBorder: { borderBottomWidth: 1, borderBottomColor: colors.borderCard },
  pressed: { backgroundColor: colors.backgroundAlt },
  icon: { width: 40, height: 40, borderRadius: radii.md, backgroundColor: colors.primaryTint, alignItems: 'center', justifyContent: 'center' },
  text: { flex: 1, gap: 2 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  shrink: { flexShrink: 1 },
}));
