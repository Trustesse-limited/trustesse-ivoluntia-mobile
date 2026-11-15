import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import { makeStyles, spacing } from '@/theme';
import { Icon } from './icons/Icon';
import { Text } from './Text';

/** Square checkbox with a label (Sign up: "I agree with Terms and Privacy"). */
export function Checkbox({
  checked,
  onChange,
  label,
  error,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  /** Plain text or rich content (e.g. text with links). */
  label: ReactNode;
  error?: string;
}) {
  const styles = useStyles();
  return (
    <View style={styles.wrapper}>
      <Pressable
        onPress={() => onChange(!checked)}
        accessibilityRole="checkbox"
        accessibilityState={{ checked }}
        hitSlop={6}
        style={styles.row}
      >
        <View style={[styles.box, checked && styles.boxChecked, !!error && !checked && styles.boxError]}>
          {checked && <Icon name="check" size={14} color="textOnPrimary" />}
        </View>
        {typeof label === 'string' ? (
          <Text variant="caption" color="textLabel" style={styles.label}>
            {label}
          </Text>
        ) : (
          <View style={styles.label}>{label}</View>
        )}
      </Pressable>
      {error && !checked && (
        <Text variant="caption" color="error">
          {error}
        </Text>
      )}
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  wrapper: { gap: spacing.xs },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  box: {
    width: 18,
    height: 18,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: colors.borderInput,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxChecked: { backgroundColor: colors.primary, borderColor: colors.primary },
  boxError: { borderColor: colors.error },
  label: { flex: 1 },
}));
