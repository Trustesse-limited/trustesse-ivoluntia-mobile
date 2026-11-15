/**
 * Small building blocks shared by the onboarding/auth screens.
 */
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { Image } from 'expo-image';
import { makeStyles, radii, sizes, spacing } from '@/theme';
import { Icon } from './icons/Icon';
import { Text, type TextProps } from './Text';

/** Title + subtitle block at the top of every auth screen (Login 2619:17016). */
export function AuthHeading({ title, subtitle }: { title: string; subtitle?: string }) {
  const styles = useStyles();
  return (
    <View style={styles.heading}>
      <Text variant="titleLarge" color="textAuthHeading" accessibilityRole="header">
        {title}
      </Text>
      {subtitle && (
        <Text variant="body" color="textAuthSubtitle">
          {subtitle}
        </Text>
      )}
    </View>
  );
}

/** Inline blue link text ("Forgot password?", "Create an Account"). */
export function TextLink({ children, onPress, variant = 'caption', style, ...rest }: TextProps & { onPress: () => void }) {
  return (
    <Text
      variant={variant}
      color="primaryLink"
      onPress={onPress}
      accessibilityRole="link"
      suppressHighlighting
      style={style}
      {...rest}
    >
      {children}
    </Text>
  );
}

/** "Don't have an account?  Create an Account" */
export function PromptLink({ prompt, action, onPress }: { prompt: string; action: string; onPress: () => void }) {
  return (
    <Text variant="caption" color="textPrimary" align="center">
      {prompt}
      {'  '}
      <TextLink onPress={onPress}>{action}</TextLink>
    </Text>
  );
}

/** "──────  Or with  ──────" (2619:17036) */
export function OrDivider({ label = 'Or with' }: { label?: string }) {
  const styles = useStyles();
  return (
    <View style={styles.or} accessibilityElementsHidden>
      <View style={styles.orLine} />
      <Text variant="caption" color="textMuted">
        {label}
      </Text>
      <View style={styles.orLine} />
    </View>
  );
}

/** Outlined social sign-in button (2619:17041). */
export function SocialButton({
  provider,
  label,
  onPress,
  disabled,
}: {
  provider: 'google' | 'apple';
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  const styles = useStyles();
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      style={({ pressed }) => [styles.social, pressed && styles.socialPressed, disabled && styles.disabled]}
    >
      <Icon name={provider} size={provider === 'apple' ? 23 : 18} color="textLabel" />
      <Text variant="body" color="black">
        {label}
      </Text>
    </Pressable>
  );
}

/** Page indicator dots for the intro carousel. Active dot is a wider pill. */
export function PagerDots({ count, index }: { count: number; index: number }) {
  const styles = useStyles();
  return (
    <View style={styles.dots} accessibilityRole="progressbar" accessibilityValue={{ min: 1, max: count, now: index + 1 }}>
      {Array.from({ length: count }, (_, i) => (
        <View key={i} style={[styles.dot, i === index && styles.dotActive]} />
      ))}
    </View>
  );
}

const LOGO = require('@assets/images/onboarding/logo.png');

/** iVoluntia logo mark. Swap assets/images/onboarding/logo.png for the real export. */
export function Logo({ size = 96, style }: { size?: number; style?: StyleProp<ViewStyle> }) {
  const styles = useStyles();
  return (
    <View style={[styles.logoWrap, style]}>
      <Image source={LOGO} style={{ width: size, height: size }} contentFit="contain" accessibilityLabel="iVoluntia" />
      <Text variant="headline" color="primaryText">
        iVoluntia
      </Text>
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  heading: { gap: spacing.xxs },
  or: { flexDirection: 'row', alignItems: 'center', gap: 20 },
  orLine: { flex: 1, height: StyleSheet.hairlineWidth * 2, backgroundColor: colors.borderInput },
  social: {
    height: sizes.inputHeight,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.lg,
    borderWidth: StyleSheet.hairlineWidth * 1.5,
    borderColor: colors.borderInput,
    borderRadius: radii.xs,
    backgroundColor: colors.surface,
  },
  socialPressed: { backgroundColor: colors.background },
  disabled: { opacity: 0.5 },
  dots: { flexDirection: 'row', gap: 6, alignItems: 'center' },
  dot: { width: 8, height: 8, borderRadius: radii.full, backgroundColor: colors.primaryTintStrong },
  dotActive: { width: 24, backgroundColor: colors.primary },
  logoWrap: { alignItems: 'center', gap: spacing.md },
}));
