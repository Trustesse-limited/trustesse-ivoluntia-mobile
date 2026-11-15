import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import { makeStyles, radii, sizes, spacing } from '@/theme';
import { Text } from './Text';

/** Radio circle, as in Figma (703:15370): 20px, blue 20% ring, blue dot when selected. */
export function Radio({ selected }: { selected: boolean }) {
  const styles = useStyles();
  return (
    <View style={[styles.radio, selected && styles.radioSelected]}>
      {selected && <View style={styles.radioDot} />}
    </View>
  );
}

/**
 * Radio option. `card` = bordered 45px card (Choose role, 2619:17071);
 * otherwise a plain row (report reasons, payment methods).
 */
export function RadioOption({
  label,
  selected,
  onPress,
  card,
  right,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
  card?: boolean;
  right?: ReactNode;
}) {
  const styles = useStyles();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      style={({ pressed }) => [styles.option, card && styles.card, card && selected && styles.cardSelected, pressed && styles.pressed]}
    >
      <Radio selected={selected} />
      <Text variant="body" color="textSecondary">
        {label}
      </Text>
      {right}
    </Pressable>
  );
}

/**
 * Two or three segment tabs (My activity "Active | History", 4610:1335;
 * My impact "Achievement | Certification | Activity").
 */
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  const styles = useStyles();
  return (
    <View style={styles.segments} accessibilityRole="tablist">
      {options.map((o) => {
        const active = o.value === value;
        return (
          <Pressable
            key={o.value}
            onPress={() => onChange(o.value)}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            style={[styles.segment, active ? styles.segmentActive : styles.segmentInactive]}
          >
            <Text variant="label" color={active ? 'textOnPrimary' : 'textPrimary'}>
              {o.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  radio: {
    width: 20,
    height: 20,
    borderRadius: radii.full,
    borderWidth: 1,
    borderColor: colors.borderInput,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioSelected: { borderColor: colors.primaryBorderSubtle },
  radioDot: { width: 12, height: 12, borderRadius: radii.full, backgroundColor: colors.primary },
  option: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 32 },
  card: {
    height: sizes.inputHeight,
    paddingHorizontal: 25,
    backgroundColor: colors.surfaceInput,
    borderWidth: 1,
    borderColor: colors.borderCard,
    borderRadius: radii.sm,
    gap: 15,
  },
  cardSelected: { borderColor: colors.primary },
  pressed: { opacity: 0.7 },
  segments: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.md },
  segment: { flex: 1, maxWidth: 150, padding: 10, borderRadius: radii.md, alignItems: 'center', borderWidth: 1 },
  segmentActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  segmentInactive: { backgroundColor: 'transparent', borderColor: colors.borderChip },
}));
