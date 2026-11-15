import { Pressable, View } from 'react-native';
import { makeStyles, radii, spacing } from '@/theme';
import { Text } from './Text';

export interface TabOption<T extends string> {
  value: T;
  label: string;
  /** Small count bubble, e.g. unread updates. Hidden when 0. */
  badge?: number;
}

/**
 * Underlined tabs inside a screen (Program details: Overview / Updates / Events / Resources).
 * The active tab is blue with a blue underline.
 */
export function TabBar<T extends string>({ options, value, onChange }: { options: TabOption<T>[]; value: T; onChange: (v: T) => void }) {
  const styles = useStyles();
  return (
    <View style={styles.bar} accessibilityRole="tablist">
      {options.map((o) => {
        const active = o.value === value;
        return (
          <Pressable
            key={o.value}
            onPress={() => onChange(o.value)}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            accessibilityLabel={o.badge ? `${o.label}, ${o.badge} new` : o.label}
            style={styles.tab}
          >
            <View style={styles.labelRow}>
              <Text variant="label" color={active ? 'primaryText' : 'textTertiary'} numberOfLines={1}>
                {o.label}
              </Text>
              {!!o.badge && (
                <View style={styles.badge}>
                  <Text variant="overline" color="textOnPrimary">
                    {o.badge > 9 ? '9+' : o.badge}
                  </Text>
                </View>
              )}
            </View>
            <View style={[styles.underline, active && styles.underlineActive]} />
          </Pressable>
        );
      })}
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  bar: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: colors.divider },
  tab: { flex: 1, alignItems: 'center', paddingTop: spacing.sm, gap: spacing.sm },
  labelRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xxs },
  badge: {
    minWidth: 16,
    height: 16,
    paddingHorizontal: 4,
    borderRadius: radii.full,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  underline: { height: 3, alignSelf: 'stretch', borderTopLeftRadius: radii.full, borderTopRightRadius: radii.full },
  underlineActive: { backgroundColor: colors.primary },
}));
