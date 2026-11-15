import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { BottomSheet, Icon, RadioOption, Text } from '@/components';
import { makeStyles, radii, sizes, spacing } from '@/theme';

/**
 * A dropdown-looking field that opens a sheet of radio options (Figma: Profile Visibility
 * 4785:1335, Location Preference 4791:1364). Choosing an option saves and closes.
 */
export function ChoiceField<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
}) {
  const styles = useStyles();
  const [open, setOpen] = useState(false);
  const current = options.find((o) => o.value === value)?.label ?? label;
  return (
    <>
      <Pressable
        onPress={() => setOpen(true)}
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${current}`}
        style={({ pressed }) => [styles.field, pressed && styles.pressed]}
      >
        <Text variant="body" style={styles.flex}>
          {current}
        </Text>
        <Icon name="chevron-down" color="black" />
      </Pressable>
      <BottomSheet visible={open} onClose={() => setOpen(false)} title={label} maxHeight="50%">
        <View style={styles.options} accessibilityRole="radiogroup">
          {options.map((o) => (
            <RadioOption
              key={o.value}
              label={o.label}
              selected={o.value === value}
              onPress={() => {
                onChange(o.value);
                setOpen(false);
              }}
            />
          ))}
        </View>
      </BottomSheet>
    </>
  );
}

const useStyles = makeStyles((colors) => ({
  field: {
    height: sizes.inputHeight,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    borderWidth: 1,
    borderColor: colors.borderInput,
    borderRadius: radii.md,
    backgroundColor: colors.surface,
  },
  pressed: { opacity: 0.7 },
  flex: { flex: 1 },
  options: { gap: spacing.lg, paddingHorizontal: spacing.lg, paddingVertical: spacing.sm },
}));
