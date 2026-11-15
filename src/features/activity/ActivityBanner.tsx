import { View } from 'react-native';
import { Image } from 'expo-image';
import { Text } from '@/components';
import { makeStyles, radii, spacing } from '@/theme';
import type { ActivityStatus, ProgramSummary } from '@/types';
import { imageSource } from '@/utils/imageSource';
import { ACTIVITY_STATUS } from './ActivityCard';

/** Blue banner on Activity details (Figma 8.3–8.6): title, organization, white status pill. */
export function ActivityBanner({ program, status }: { program?: Pick<ProgramSummary, 'title' | 'organization'>; status: ActivityStatus }) {
  const styles = useStyles();
  const s = ACTIVITY_STATUS[status];
  return (
    <View style={styles.banner}>
      <View style={styles.top}>
        <Text variant="title" color="textOnPrimary" style={styles.flex}>
          {program?.title ?? 'Donation to iVoluntia'}
        </Text>
        <View style={styles.pill} accessibilityLabel={`Status: ${s.details}`}>
          <Text variant="labelSmall" color={s.tone === 'error' ? 'error' : s.tone === 'success' ? 'success' : 'primaryText'}>
            {s.details}
          </Text>
        </View>
      </View>
      <View style={styles.org}>
        {program?.organization.logoUrl && (
          <View style={styles.logoTile}>
            <Image source={imageSource(program.organization.logoUrl)} style={styles.logo} contentFit="contain" />
          </View>
        )}
        <Text variant="body" color="textOnPrimary" numberOfLines={1} style={styles.flex}>
          {program?.organization.name ?? 'iVoluntia'}
        </Text>
      </View>
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  banner: { backgroundColor: colors.primary, borderRadius: radii.lg, padding: spacing.md, gap: spacing.md },
  top: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  flex: { flex: 1 },
  pill: { backgroundColor: colors.surface, borderRadius: radii.full, paddingHorizontal: spacing.sm, paddingVertical: spacing.xxs },
  org: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  logoTile: { backgroundColor: colors.logoTile, borderRadius: radii.xs, padding: 2 },
  logo: { width: 36, height: 16 },
}));
