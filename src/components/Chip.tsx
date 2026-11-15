import { Pressable, View } from 'react-native';
import { useTheme, makeStyles, radii, sizes, spacing, type ColorToken } from '@/theme';
import { Icon, type IconName } from './icons/Icon';
import { Text } from './Text';

/**
 * Filter chip from the Home screen (2506:341): white, 1px #AEA9B1 border, radius 8,
 * leading icon, label, trailing chevron.
 */
export function FilterChip({
  label,
  icon,
  active,
  onPress,
}: {
  label: string;
  icon?: IconName;
  active?: boolean;
  onPress?: () => void;
}) {
  const styles = useStyles();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      style={({ pressed }) => [styles.filter, active && styles.filterActive, pressed && styles.pressed]}
    >
      {icon && <Icon name={icon} size={20} color="primaryText" />}
      <Text variant="label" color={active ? 'primaryText' : 'textPrimary'}>
        {label}
      </Text>
      <Icon name="chevron-down" size={24} color={active ? 'primaryText' : 'black'} />
    </Pressable>
  );
}

/**
 * Tag chip: skills on program details (white on grey) or profile skills (grey on white).
 * When `onPress` is given it's a selectable chip (onboarding interests/skills).
 */
export function Tag({
  label,
  selected,
  onPress,
  onRemove,
  tone = 'onGrey',
}: {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  onRemove?: () => void;
  tone?: 'onGrey' | 'onWhite';
}) {
  const styles = useStyles();
  const { colors } = useTheme();
  const bg = selected ? colors.primary : tone === 'onGrey' ? colors.surface : colors.background;
  const fg: ColorToken = selected ? 'textOnPrimary' : 'textSecondary';
  const content = (
    <>
      <Text variant="labelSmall" color={fg}>
        {label}
      </Text>
      {onRemove && (
        <Pressable onPress={onRemove} hitSlop={8} accessibilityLabel={`Remove ${label}`}>
          <Icon name="close" size={14} color={fg} />
        </Pressable>
      )}
    </>
  );
  if (!onPress) return <View style={[styles.tag, { backgroundColor: bg }]}>{content}</View>;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: selected }}
      style={({ pressed }) => [styles.tag, { backgroundColor: bg }, pressed && styles.pressed]}
    >
      {content}
    </Pressable>
  );
}

export type PillTone = 'primary' | 'success' | 'warning' | 'error' | 'neutral';

const PILL_TONES: Record<PillTone, { bg: ColorToken; fg: ColorToken }> = {
  primary: { bg: 'background', fg: 'primaryText' },
  success: { bg: 'successTint', fg: 'success' },
  warning: { bg: 'warningTint', fg: 'warning' },
  error: { bg: 'errorTint', fg: 'error' },
  neutral: { bg: 'background', fg: 'textSecondary' },
};

/** Status pill ("Active", "Volunteered", "Ongoing"): grey #F5F5F5 bg, blue text, radius 12. */
export function Pill({ label, tone = 'primary', onSurface = 'white' }: { label: string; tone?: PillTone; onSurface?: 'white' | 'grey' }) {
  const styles = useStyles();
  const { colors } = useTheme();
  const t = PILL_TONES[tone];
  const bg = onSurface === 'grey' && t.bg === 'background' ? 'surface' : t.bg;
  return (
    <View style={[styles.pill, { backgroundColor: colors[bg] }]}>
      <Text variant="labelSmall" color={t.fg}>
        {label}
      </Text>
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  filter: {
    height: sizes.chipHeight,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderChip,
    borderRadius: radii.md,
  },
  filterActive: { borderColor: colors.primary, backgroundColor: colors.primaryTint },
  tag: {
    minHeight: 30,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: 10,
    borderRadius: radii.md,
  },
  pill: {
    height: sizes.pillHeight,
    paddingHorizontal: 10,
    borderRadius: radii.lg,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-start',
  },
  pressed: { opacity: 0.7 },
}));
