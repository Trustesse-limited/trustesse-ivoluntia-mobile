import { Children, Fragment, type ReactNode } from 'react';
import { Pressable, Switch, View } from 'react-native';
import { useTheme, makeStyles, radii, spacing, type ColorToken } from '@/theme';
import { Divider } from './Divider';
import { Icon, type IconName } from './icons/Icon';
import { Text } from './Text';

/**
 * Figma: More screen grouped card (4712:1681). White, radius 12, section title,
 * rows separated by dividers.
 */
export function MenuSection({ title, children }: { title?: string; children: ReactNode }) {
  const styles = useStyles();
  const rows = Children.toArray(children);
  return (
    <View style={styles.section}>
      {title && <Text variant="title" color="black">{title}</Text>}
      <View style={styles.rows}>
        {rows.map((row, i) => (
          <Fragment key={i}>
            {i > 0 && <Divider />}
            {row}
          </Fragment>
        ))}
      </View>
    </View>
  );
}

/** A row with icon, label and a chevron, or a switch when `toggle` is set. */
export function MenuRow({
  icon,
  label,
  onPress,
  value,
  toggle,
  color = 'textPrimary',
}: {
  icon?: IconName;
  label: string;
  onPress?: () => void;
  /** Secondary text on the right, e.g. the current language. */
  value?: string;
  toggle?: { value: boolean; onChange: (v: boolean) => void };
  color?: ColorToken;
}) {
  const styles = useStyles();
  const { colors } = useTheme();
  const content = (
    <>
      <View style={styles.left}>
        {icon && <Icon name={icon} color={color === 'textPrimary' ? 'black' : color} />}
        <Text variant="body" color={color}>
          {label}
        </Text>
      </View>
      {toggle ? (
        <Switch
          value={toggle.value}
          onValueChange={toggle.onChange}
          trackColor={{ true: colors.primary, false: colors.divider }}
          thumbColor={colors.white}
          accessibilityLabel={label}
        />
      ) : (
        <View style={styles.left}>
          {value && <Text variant="body" color="textTertiary">{value}</Text>}
          {onPress && <Icon name="chevron-down-bold" color="textOnSurface" style={styles.chevron} />}
        </View>
      )}
    </>
  );
  if (!onPress || toggle) return <View style={styles.row}>{content}</View>;
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      {content}
    </Pressable>
  );
}

const useStyles = makeStyles((colors) => ({
  section: { backgroundColor: colors.surface, borderRadius: radii.lg, padding: 10, gap: spacing.lg },
  rows: { gap: spacing.lg },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 24 },
  left: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  chevron: { transform: [{ rotate: '-90deg' }] },
  pressed: { opacity: 0.6 },
}));
