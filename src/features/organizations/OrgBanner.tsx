import { View } from 'react-native';
import { Image } from 'expo-image';
import { Text } from '@/components';
import { makeStyles, radii, spacing } from '@/theme';
import type { Organization } from '@/types';
import { imageSource } from '@/utils/imageSource';

/**
 * Blue organization banner: white logo tile, name, type (+ "Since 2002").
 * Figma: 5083:8887 (details, square logo), 4806:1580 (report, wide logo) and the donation
 * screens (3014:1189 program title + organization; 4977:8274 iVoluntia).
 */
export function OrgBanner({
  organization: o,
  wideLogo,
  showFounded,
  logoSource,
  compactTitle,
}: {
  organization: Pick<Organization, 'name' | 'logoUrl' | 'type' | 'foundedYear'>;
  wideLogo?: boolean;
  showFounded?: boolean;
  /** A bundled logo (e.g. iVoluntia's own) instead of `logoUrl`. */
  logoSource?: number;
  /** Smaller title for long names (program titles). */
  compactTitle?: boolean;
}) {
  const styles = useStyles();
  const subtitle = [o.type, showFounded && o.foundedYear ? `Since ${o.foundedYear}` : null].filter(Boolean).join('  ·  ');
  return (
    <View style={styles.banner}>
      <View style={[styles.logo, wideLogo && styles.logoWide]}>
        {(logoSource || o.logoUrl) && <Image source={logoSource ?? imageSource(o.logoUrl)} style={styles.logoImage} contentFit="contain" />}
      </View>
      <View style={styles.text}>
        <Text variant={wideLogo || compactTitle ? 'title' : 'titleLarge'} color="textOnPrimary" numberOfLines={2}>
          {o.name}
        </Text>
        <Text variant="body" color="textOnPrimary" numberOfLines={2}>
          {subtitle}
        </Text>
      </View>
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.sm + 2,
    borderRadius: radii.lg,
    backgroundColor: colors.primary,
  },
  logo: { width: 70, height: 70, borderRadius: radii.md, backgroundColor: colors.logoTile, padding: spacing.xs, overflow: 'hidden' },
  logoWide: { width: 150, height: 64 },
  logoImage: { flex: 1 },
  text: { flex: 1, gap: spacing.xs },
}));
