import { View } from 'react-native';
import { Icon, Text, type IconName } from '@/components';
import { makeStyles, radii, spacing } from '@/theme';
import type { Program } from '@/types';
import { DetailSection } from './DetailSection';

/**
 * "What you'll need" (BRD, not in Figma): documents to provide when joining and whether
 * a meeting with the organizer is part of the process. Hidden when there's nothing to show.
 */
export function RequirementsSection({ program }: { program: Program }) {
  const styles = useStyles();
  const { requiredQualifications: docs, requiresMeeting } = program;
  if (!docs.length && !requiresMeeting) return null;
  return (
    <DetailSection title="What you’ll need">
      <View style={styles.list}>
        {docs.map((d) => (
          <Row key={d.id} icon="file-document" label={d.name} />
        ))}
        {requiresMeeting && <Row icon="users" label="A short meeting with the organizer" />}
      </View>
      <Text variant="caption" color="textTertiary">
        {docs.length ? 'You’ll add these documents when you join. ' : ''}
        {requiresMeeting ? 'The organizer will email you times to choose from for the meeting.' : ''}
      </Text>
    </DetailSection>
  );
}

function Row({ icon, label }: { icon: IconName; label: string }) {
  const styles = useStyles();
  return (
    <View style={styles.row}>
      <View style={styles.iconWrap}>
        <Icon name={icon} size={18} color="primaryText" />
      </View>
      <Text variant="body" color="textSecondary" style={styles.flex}>
        {label}
      </Text>
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  list: { gap: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  iconWrap: { width: 32, height: 32, borderRadius: radii.md, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  flex: { flex: 1 },
}));
