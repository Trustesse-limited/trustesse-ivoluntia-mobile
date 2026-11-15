import { View } from 'react-native';
import { Image } from 'expo-image';
import { Card, Icon, Pill, Text } from '@/components';
import { makeStyles, radii, sizes, spacing } from '@/theme';
import type { ActivityItem, ActivityStatus } from '@/types';
import type { PillTone } from '@/components';
import { formatDate } from '@/utils/format';
import { imageSource } from '@/utils/imageSource';

/** iVoluntia's own logo, for donations to iVoluntia. */
export const IVOLUNTIA_LOGO = require('@assets/images/onboarding/logo.png');

/** Pill per status (Figma 8.1–8.2 list, 8.3–8.6 details banner). */
export const ACTIVITY_STATUS: Record<ActivityStatus, { list: string; details: string; tone: PillTone }> = {
  ongoing: { list: 'Active', details: 'Ongoing', tone: 'primary' },
  upcoming: { list: 'Upcoming', details: 'Upcoming', tone: 'warning' },
  completed: { list: 'Completed', details: 'Completed', tone: 'success' },
  left: { list: 'Left', details: 'Left', tone: 'error' },
  cancelled: { list: 'Cancelled', details: 'Cancelled', tone: 'neutral' },
  donated: { list: 'Donated', details: 'Donated', tone: 'primary' },
  self_reported: { list: 'Self-reported', details: 'Self-reported', tone: 'neutral' },
};

/** Title and organization for any activity: program, logged by me, or a gift to iVoluntia. */
export const activityTitle = (i: Pick<ActivityItem, 'program' | 'external'>) => i.program?.title ?? i.external?.title ?? 'Donation to iVoluntia';
export const activityOrganization = (i: Pick<ActivityItem, 'program' | 'external'>) => i.program?.organization.name ?? i.external?.organizationName ?? 'iVoluntia';

/** Activity row (Figma 8.1 / 8.2): photo, title, organization, what I did, date, status. */
export function ActivityCard({ item, onPress }: { item: ActivityItem; onPress: () => void }) {
  const styles = useStyles();
  const p = item.program;
  const status = ACTIVITY_STATUS[item.status];
  const title = activityTitle(item);
  const org = activityOrganization(item);
  return (
    <Card onPress={onPress} style={styles.card} accessibilityLabel={`${title}, ${org}. ${item.summary}. ${formatDate(item.date)}. ${status.list}`}>
      {item.external ? (
        <View style={[styles.thumb, styles.thumbLogo, styles.thumbIcon]}>
          <Icon name="hand-heart" color="primaryText" />
        </View>
      ) : (
        <Image source={p ? imageSource(p.coverImageUrl) : IVOLUNTIA_LOGO} style={[styles.thumb, !p && styles.thumbLogo]} contentFit={p ? 'cover' : 'contain'} />
      )}
      <View style={styles.flex}>
        <Text variant="title" numberOfLines={2}>
          {title}
        </Text>
        <View style={styles.row}>
          {p?.organization.logoUrl && <Image source={imageSource(p.organization.logoUrl)} style={styles.logo} contentFit="contain" />}
          <Text variant="body" color="textSecondary" numberOfLines={1} style={styles.flex}>
            {org}
          </Text>
        </View>
        <Text variant="body" numberOfLines={2}>
          {item.summary}
        </Text>
        <View style={styles.footer}>
          <View style={styles.row}>
            <Icon name="calendar" size={sizes.iconXs} color="primaryText" />
            <Text variant="body">{formatDate(item.date)}</Text>
          </View>
          <Pill label={status.list} tone={status.tone} onSurface="grey" />
        </View>
      </View>
    </Card>
  );
}

const useStyles = makeStyles((colors) => ({
  card: { flexDirection: 'row', gap: spacing.md },
  flex: { flex: 1, gap: spacing.xxs },
  thumb: { width: sizes.thumb, height: sizes.thumb, borderRadius: radii.sm, backgroundColor: colors.imagePlaceholder },
  thumbLogo: { backgroundColor: colors.primaryTint },
  thumbIcon: { alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  logo: { width: 30, height: 20, borderRadius: radii.xs, backgroundColor: colors.logoTile },
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: spacing.xs },
}));
