import type { ReactNode } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import { useTheme, makeStyles, radii, sizes, spacing } from '@/theme';
import { Icon, type IconName } from './icons/Icon';
import { Text } from './Text';

/**
 * Tappable field that looks exactly like <TextField> (label, 45px box, helper/error) but
 * opens a picker instead of the keyboard. Shared by SelectField and DateField.
 */
export function FieldShell({
  label,
  value,
  placeholder = 'Choose',
  error,
  helper,
  icon = 'chevron-down',
  loading,
  disabled,
  onPress,
  children,
}: {
  label?: string;
  value?: string;
  placeholder?: string;
  error?: string;
  helper?: string;
  icon?: IconName;
  loading?: boolean;
  disabled?: boolean;
  onPress: () => void;
  children?: ReactNode;
}) {
  const styles = useStyles();
  const { colors } = useTheme();
  return (
    <View style={styles.wrapper}>
      {label && (
        <Text variant="inputLabel" color="textLabel">
          {label}
        </Text>
      )}
      <Pressable
        onPress={onPress}
        disabled={disabled || loading}
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityValue={{ text: value || placeholder }}
        accessibilityState={{ disabled: disabled || loading }}
        style={({ pressed }) => [styles.box, !!error && styles.errored, (disabled || loading) && styles.disabled, pressed && styles.pressed]}
      >
        <Text variant="body" color={value ? 'textPrimary' : 'textPlaceholder'} numberOfLines={1} style={styles.value}>
          {loading ? 'Loading…' : value || placeholder}
        </Text>
        {loading ? <ActivityIndicator size="small" color={colors.primaryText} /> : <Icon name={icon} size={20} color="textSecondary" />}
      </Pressable>
      {(error || helper) && (
        <Text variant="caption" color={error ? 'error' : 'textTertiary'}>
          {error ?? helper}
        </Text>
      )}
      {children}
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  wrapper: { gap: 7, alignSelf: 'stretch' },
  box: {
    height: sizes.inputHeight,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: 16,
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth * 1.5,
    borderColor: colors.borderInput,
    borderRadius: radii.sm,
  },
  value: { flex: 1 },
  errored: { borderColor: colors.error, borderWidth: 1 },
  disabled: { backgroundColor: colors.backgroundAlt },
  pressed: { borderColor: colors.primary },
}));
