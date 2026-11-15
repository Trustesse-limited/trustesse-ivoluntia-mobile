import { Pressable, StyleSheet, View } from 'react-native';
import { useTheme, radii, spacing, type ColorToken } from '@/theme';
import { Icon, type IconName } from './icons/Icon';
import { Text } from './Text';

type Tone = 'info' | 'warning' | 'error' | 'success';

const TONES: Record<Tone, { bg: ColorToken; fg: ColorToken; icon: IconName }> = {
  info: { bg: 'primaryTint', fg: 'primaryText', icon: 'info' },
  warning: { bg: 'warningTint', fg: 'textStrong', icon: 'clock' },
  error: { bg: 'errorTint', fg: 'error', icon: 'alert' },
  success: { bg: 'successTint', fg: 'textStrong', icon: 'check-circle' },
};

/**
 * Inline banner: "Account under review" (approved missing screen), offline notice, etc.
 */
export function InfoBanner({
  title,
  message,
  tone = 'info',
  icon,
  onDismiss,
}: {
  title?: string;
  message: string;
  tone?: Tone;
  icon?: IconName;
  onDismiss?: () => void;
}) {
  const { colors } = useTheme();
  const t = TONES[tone];
  return (
    <View style={[styles.box, { backgroundColor: colors[t.bg] }]} accessibilityRole="alert">
      <Icon name={icon ?? t.icon} size={20} color={tone === 'warning' ? 'warning' : tone === 'success' ? 'success' : t.fg} />
      <View style={styles.text}>
        {title && (
          <Text variant="bodyStrong" color={t.fg}>
            {title}
          </Text>
        )}
        <Text variant="caption" color={tone === 'info' ? 'textSecondary' : t.fg}>
          {message}
        </Text>
      </View>
      {onDismiss && (
        <Pressable onPress={onDismiss} hitSlop={10} accessibilityRole="button" accessibilityLabel="Dismiss">
          <Icon name="close" size={18} color="textSecondary" />
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md, padding: spacing.md, borderRadius: radii.lg },
  text: { flex: 1, gap: 2 },
});
