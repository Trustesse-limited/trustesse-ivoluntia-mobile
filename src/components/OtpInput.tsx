import { useRef, useState, type ComponentRef } from 'react';
import { Platform, Pressable, TextInput, View } from 'react-native';
import { useTheme, makeStyles, fonts, radii, spacing } from '@/theme';
import { Text } from './Text';

export interface OtpInputProps {
  value: string;
  onChange: (code: string) => void;
  length?: number;
  error?: string;
  autoFocus?: boolean;
  /** Called when every box is filled. */
  onComplete?: (code: string) => void;
}

/**
 * Figma: "Verification Email" code boxes (2619:16862).
 *
 * One hidden TextInput drives N visible boxes. This keeps paste and SMS/email
 * autofill working (textContentType="oneTimeCode") and avoids juggling focus between inputs.
 */
export function OtpInput({ value, onChange, length = 6, error, autoFocus = true, onComplete }: OtpInputProps) {
  const styles = useStyles();
  const { scheme } = useTheme();
  const inputRef = useRef<ComponentRef<typeof TextInput>>(null);
  const [focused, setFocused] = useState(false);

  const handleChange = (text: string) => {
    const digits = text.replace(/\D/g, '').slice(0, length);
    onChange(digits);
    if (digits.length === length) onComplete?.(digits);
  };

  return (
    <View style={styles.wrapper}>
      <Pressable onPress={() => inputRef.current?.focus()} style={styles.row} accessibilityLabel={`Enter the ${length}-digit code`}>
        {Array.from({ length }, (_, i) => {
          const char = value[i] ?? '';
          const isActive = focused && (i === value.length || (i === length - 1 && value.length === length));
          return (
            <View key={i} style={[styles.box, !!char && styles.boxFilled, isActive && styles.boxActive, !!error && styles.boxError]}>
              <Text style={styles.digit}>{char}</Text>
            </View>
          );
        })}
      </Pressable>
      <TextInput
          keyboardAppearance={scheme}
        ref={inputRef}
        value={value}
        onChangeText={handleChange}
        maxLength={length}
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete={Platform.OS === 'android' ? 'sms-otp' : 'one-time-code'}
        autoFocus={autoFocus}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={styles.hidden}
        caretHidden
      />
      {error && (
        <Text variant="caption" color="error" align="center">
          {error}
        </Text>
      )}
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  wrapper: { gap: spacing.sm },
  // Boxes share the width (up to 64px each) so 6 fit on small phones.
  row: { flexDirection: 'row', justifyContent: 'center', gap: spacing.sm },
  box: {
    flex: 1,
    maxWidth: 64,
    aspectRatio: 1,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.borderInput,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxFilled: { borderColor: colors.textLabel },
  boxActive: { borderColor: colors.primary, borderWidth: 1.5 },
  boxError: { borderColor: colors.error },
  digit: { fontFamily: fonts.semiBold, fontSize: 24, lineHeight: 30, color: colors.textPrimary },
  // Kept on screen (not display:none) so focus + autofill work; invisible and non-interactive.
  hidden: { position: 'absolute', opacity: 0, width: 1, height: 1 },
}));
