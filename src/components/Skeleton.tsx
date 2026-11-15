import { useEffect, useState } from 'react';
import { Animated, StyleSheet, View, type DimensionValue, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme, radii, sizes, spacing } from '@/theme';
import { Card } from './Card';

/**
 * Pulsing grey placeholder. Uses RN's built-in Animated API, so no extra library.
 * React note: `useEffect` runs after render (like ngOnInit/ngOnDestroy combined).
 * The returned function is the cleanup.
 */
export function Skeleton({
  width = '100%',
  height = 16,
  radius = radii.xs,
  style,
}: {
  width?: DimensionValue;
  height?: DimensionValue;
  radius?: number;
  style?: StyleProp<ViewStyle>;
}) {
  // useState with an initializer creates the Animated.Value once and keeps it across renders.
  const { colors } = useTheme();
  const [opacity] = useState(() => new Animated.Value(0.5));
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 1, duration: 700, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.5, duration: 700, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [opacity]);

  return (
    <Animated.View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[{ width, height, borderRadius: radius, backgroundColor: colors.skeleton, opacity }, style]}
    />
  );
}

/** Skeleton shaped like a ProgramCard. */
export function ProgramCardSkeleton() {
  return (
    <Card>
      <View style={styles.gap}>
        <Skeleton height={sizes.cardImage} radius={radii.xs} />
        <Skeleton width="85%" height={18} />
        <Skeleton width="55%" />
        <Skeleton width="40%" />
        <View style={styles.row}>
          <Skeleton width="45%" />
          <Skeleton width="25%" />
        </View>
      </View>
    </Card>
  );
}

/** Skeleton shaped like a compact list card (activity, notifications). */
export function ListCardSkeleton() {
  return (
    <Card>
      <View style={[styles.row, styles.alignStart]}>
        <Skeleton width={sizes.thumb} height={sizes.thumb} radius={radii.md} />
        <View style={[styles.gap, styles.flex]}>
          <Skeleton width="90%" height={18} />
          <Skeleton width="60%" />
          <Skeleton width="40%" />
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  gap: { gap: spacing.sm },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.sm },
  alignStart: { alignItems: 'flex-start', justifyContent: 'flex-start' },
  flex: { flex: 1 },
});
