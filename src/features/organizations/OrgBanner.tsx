import { StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { Text } from '@/components';
import { colors, radii, spacing } from '@/theme';
import type { Organization } from '@/types';
import { imageSource } from '@/utils/imageSource';

/**
 * Blue organization banner: white logo tile, name, type (+ "Since 2002").
 * Figma: 5083:8887 (details, square logo) and 4806:1580 (report, wide logo).
 */
export function OrgBanner({
  organization: o,
  wideLogo,
  showFounded,
}: {
  organization: Pick<Organization, 'name' | 'logoUrl' | 'type' | 'foundedYear'>;
  wideLogo?: boolean;
  showFounded?: boolean;
}) {
  const subtitle = [o.type, showFounded && o.foundedYear ? `Since ${o.foundedYear}` : null].filter(Boolean).join('  ·  ');
  return (
    <View style={styles.banner}>
      <View style={[styles.logo, wideLogo && styles.logoWide]}>
        {o.logoUrl && <Image source={imageSource(o.logoUrl)} style={styles.logoImage} contentFit="contain" />}
      </View>
      <View style={styles.text}>
        <Text variant={wideLogo ? 'title' : 'titleLarge'} color="textOnPrimary" numberOfLines={2}>
          {o.name}
        </Text>
        <Text variant="body" color="textOnPrimary" numberOfLines={1}>
          {subtitle}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.sm + 2,
    borderRadius: radii.lg,
    backgroundColor: colors.primary,
  },
  logo: { width: 70, height: 70, borderRadius: radii.md, backgroundColor: colors.surface, padding: spacing.xs, overflow: 'hidden' },
  logoWide: { width: 150, height: 64 },
  logoImage: { flex: 1 },
  text: { flex: 1, gap: spacing.xs },
});
