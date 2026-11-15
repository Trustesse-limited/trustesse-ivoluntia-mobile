import { useEffect, useState, type ReactNode } from 'react';
import { Animated, Easing, Pressable, View } from 'react-native';
import { makeStyles, radii, spacing } from '@/theme';
import { Icon, type IconName } from './icons/Icon';
import { Text } from './Text';

export interface RoleCardProps {
  title: string;
  description: string;
  icon: IconName;
  selected?: boolean;
  /** Not selectable (e.g. Organization → web only). Rendered muted with a badge. */
  disabled?: boolean;
  badge?: string;
  /** Extra content under the description, e.g. a "Go to web dashboard" link. */
  footer?: ReactNode;
  onPress?: () => void;
  /** Entrance animation delay (ms) for a staggered appearance. */
  delay?: number;
}

/**
 * Large selectable role card for the "Choose role" screen. Replaces the plain radio cards
 * from Figma with a richer, more playful version (product owner request).
 *
 * Animation uses RN's built-in Animated API:
 * - entrance: fade + slide up, staggered by `delay`
 * - press: a quick spring "bounce"
 */
export function RoleCard({ title, description, icon, selected, disabled, badge, footer, onPress, delay = 0 }: RoleCardProps) {
  // useState(() => ...) creates each Animated.Value once and keeps it across renders.
  const styles = useStyles();
  const [appear] = useState(() => new Animated.Value(0));
  const [scale] = useState(() => new Animated.Value(1));

  useEffect(() => {
    Animated.timing(appear, {
      toValue: 1,
      duration: 450,
      delay,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [appear, delay]);

  const bounce = () => {
    if (disabled) return;
    scale.setValue(0.96);
    Animated.spring(scale, { toValue: 1, friction: 4, tension: 160, useNativeDriver: true }).start();
    onPress?.();
  };

  const animatedStyle = {
    opacity: appear,
    transform: [{ translateY: appear.interpolate({ inputRange: [0, 1], outputRange: [24, 0] }) }, { scale }],
  };

  return (
    <Animated.View style={animatedStyle}>
      <Pressable
        onPress={bounce}
        disabled={disabled}
        accessibilityRole="radio"
        accessibilityState={{ checked: !!selected, disabled: !!disabled }}
        accessibilityLabel={`${title}. ${description}${disabled && badge ? `. ${badge}` : ''}`}
        style={[styles.card, selected && styles.cardSelected, disabled && styles.cardDisabled]}
      >
        <View style={styles.topRow}>
          <View style={[styles.iconBadge, selected ? styles.iconBadgeSelected : disabled && styles.iconBadgeDisabled]}>
            <Icon name={icon} size={28} color={selected ? 'textOnPrimary' : disabled ? 'textTertiary' : 'primaryText'} />
          </View>
          {selected && <Icon name="check-circle" size={26} color="primaryText" />}
          {disabled && badge && (
            <View style={styles.badge}>
              <Text variant="labelSmall" color="textSecondary">
                {badge}
              </Text>
            </View>
          )}
        </View>

        <View style={styles.copy}>
          <Text variant="titleModal" color={disabled ? 'textSecondary' : 'textPrimary'}>
            {title}
          </Text>
          <Text variant="body" color="textTertiary">
            {description}
          </Text>
        </View>

        {footer}
      </Pressable>
    </Animated.View>
  );
}

const useStyles = makeStyles((colors) => ({
  card: {
    padding: spacing.lg + 2,
    gap: spacing.lg,
    borderRadius: radii.xl,
    borderWidth: 1.5,
    borderColor: colors.borderCard,
    backgroundColor: colors.surface,
  },
  cardSelected: { borderColor: colors.primary, backgroundColor: colors.primaryTint },
  cardDisabled: { backgroundColor: colors.backgroundAlt, borderStyle: 'dashed', borderColor: colors.borderInput },
  topRow: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' },
  iconBadge: {
    width: 56,
    height: 56,
    borderRadius: radii.lg,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primaryTint,
  },
  iconBadgeSelected: { backgroundColor: colors.primary },
  iconBadgeDisabled: { backgroundColor: colors.divider },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: radii.full, backgroundColor: colors.divider },
  copy: { gap: spacing.xs },
}));
