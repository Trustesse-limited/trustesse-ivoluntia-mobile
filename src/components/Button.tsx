import { ActivityIndicator, Pressable, View, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme, makeStyles, radii, sizes, spacing, type ColorToken } from '@/theme';
import { Icon, type IconName } from './icons/Icon';
import { Text } from './Text';

export type ButtonVariant = 'primary' | 'outline' | 'ghost' | 'danger';
export type ButtonSize = 'lg' | 'md' | 'sm';

export interface ButtonProps {
  title: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  /** lg = 48px full-width CTA, md = 40px, sm = compact header button ("Donate"). */
  size?: ButtonSize;
  disabled?: boolean;
  loading?: boolean;
  leftIcon?: IconName;
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

const HEIGHT: Record<ButtonSize, number | undefined> = { lg: sizes.buttonHeight, md: 40, sm: undefined };

/**
 * Figma: "Primary Long button" (1939:151) and the modal Cancel/Confirm pair (3198:8034).
 * Pressable is RN's touch handler. The `style` function receives { pressed } so we can show feedback.
 */
export function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'lg',
  disabled = false,
  loading = false,
  leftIcon,
  fullWidth = size === 'lg',
  style,
  testID,
}: ButtonProps) {
  const styles = useStyles();
  const variantStyles = useVariantStyles();
  const pressedStyles = usePressedStyles();
  const { colors } = useTheme();
  const isDisabled = disabled || loading;
  const textColor: ColorToken = isDisabled
    ? 'disabledText'
    : variant === 'primary' || variant === 'danger'
      ? 'textOnPrimary'
      : variant === 'ghost'
        ? 'primaryText'
        : 'textPrimary';

  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      onPress={onPress}
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.base,
        { height: HEIGHT[size] },
        size === 'sm' && styles.small,
        fullWidth && styles.fullWidth,
        variantStyles[variant],
        pressed && !isDisabled && pressedStyles[variant],
        isDisabled && styles.disabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={colors[textColor]} />
      ) : (
        <View style={styles.content}>
          {leftIcon && <Icon name={leftIcon} size={20} color={textColor} />}
          <Text variant={size === 'lg' ? 'buttonCompact' : 'label'} color={textColor} numberOfLines={1}>
            {title}
          </Text>
        </View>
      )}
    </Pressable>
  );
}

const useStyles = makeStyles((colors) => ({
  base: {
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
  },
  small: { paddingHorizontal: spacing.sm, paddingVertical: spacing.sm },
  fullWidth: { alignSelf: 'stretch' },
  content: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  disabled: { backgroundColor: colors.disabledBg, borderColor: colors.disabledBg },
}));

const useVariantStyles = makeStyles((colors) => ({
  primary: { backgroundColor: colors.primary, borderWidth: 1, borderColor: colors.primary },
  outline: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.primary },
  ghost: { backgroundColor: 'transparent' },
  danger: { backgroundColor: colors.error, borderWidth: 1, borderColor: colors.error },
}));

const usePressedStyles = makeStyles((colors) => ({
  primary: { backgroundColor: colors.primaryPressed, borderColor: colors.primaryPressed },
  outline: { backgroundColor: colors.primaryTint },
  ghost: { opacity: 0.6 },
  danger: { opacity: 0.85 },
}));
