import { useState, type ComponentProps, type ComponentRef } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { useTheme, makeStyles, fonts, radii, sizes, spacing } from '@/theme';
import { Icon, type IconName } from './icons/Icon';
import { Text } from './Text';

type TextInputProps = ComponentProps<typeof TextInput>;
/** Use with useRef<TextInputRef>(null) to focus fields programmatically. */
export type TextInputRef = ComponentRef<typeof TextInput>;

export interface TextFieldProps extends TextInputProps {
  label?: string;
  error?: string;
  helper?: string;
  /** Shows the eye toggle from the Figma password field. */
  password?: boolean;
  leftIcon?: IconName;
  multiline?: boolean;
}

/**
 * Figma: "Input field web" (2619:17022). Label above, 45px box, 0.5px #C9C9C9 border, radius 7.
 *
 * React notes:
 * - `useState` holds local component state (like a class field that triggers change detection).
 * - In React 19 `ref` is a normal prop. A parent can pass one to focus the next field.
 */
export function TextField({
  label,
  error,
  helper,
  password,
  leftIcon,
  multiline,
  style,
  onFocus,
  onBlur,
  ref,
  ...rest
}: TextFieldProps) {
  const styles = useStyles();
  const { colors, scheme } = useTheme();
  const [hidden, setHidden] = useState(true);
  const [focused, setFocused] = useState(false);

  return (
    <View style={styles.wrapper}>
      {label && (
        <Text variant="inputLabel" color="textLabel">
          {label}
        </Text>
      )}
      <View
        style={[
          styles.box,
          multiline && styles.multiline,
          focused && styles.focused,
          !!error && styles.errored,
        ]}
      >
        {leftIcon && <Icon name={leftIcon} size={20} color="textTertiary" />}
        <TextInput
          keyboardAppearance={scheme}
          ref={ref}
          style={[styles.input, multiline && styles.inputMultiline, style]}
          placeholderTextColor={colors.textPlaceholder}
          secureTextEntry={password && hidden}
          autoCapitalize={password ? 'none' : rest.autoCapitalize}
          multiline={multiline}
          textAlignVertical={multiline ? 'top' : 'center'}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          accessibilityLabel={label}
          {...rest}
        />
        {password && (
          <Pressable
            onPress={() => setHidden((h) => !h)}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel={hidden ? 'Show password' : 'Hide password'}
          >
            <Icon name={hidden ? 'eye-off' : 'eye'} size={18} color="black" />
          </Pressable>
        )}
      </View>
      {(error || helper) && (
        <Text variant="caption" color={error ? 'error' : 'textTertiary'}>
          {error ?? helper}
        </Text>
      )}
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  wrapper: { gap: 7, alignSelf: 'stretch' },
  box: {
    minHeight: sizes.inputHeight,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: 16,
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth * 1.5, // ≈0.5pt on 3x screens, as in Figma
    borderColor: colors.borderInput,
    borderRadius: radii.sm,
  },
  multiline: { minHeight: 120, alignItems: 'flex-start', paddingVertical: spacing.md },
  focused: { borderColor: colors.primary, borderWidth: 1 },
  errored: { borderColor: colors.error, borderWidth: 1 },
  input: {
    flex: 1,
    fontFamily: fonts.regular,
    fontSize: 14,
    color: colors.textPrimary,
    paddingVertical: 0, // Android adds default vertical padding
  },
  inputMultiline: { minHeight: 96 },
}));
