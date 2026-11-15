import { View } from 'react-native';
import { useIsOnline } from '@/services/network';
import { makeStyles, spacing } from '@/theme';
import { Icon } from './icons/Icon';
import { Text } from './Text';

/**
 * "You're offline" strip (global states). Drawn by ScreenHeader and HomeHeader, so it sits
 * under the header on every screen without covering anything. Saved data stays on screen;
 * it all refreshes when the connection comes back.
 */
export function OfflineNotice() {
  const styles = useStyles();
  const online = useIsOnline();
  if (online) return null;
  return (
    <View style={styles.strip} accessibilityRole="alert" accessibilityLiveRegion="polite">
      <Icon name="wifi-off" size={16} color="textOnInverse" />
      <Text variant="labelSmall" color="textOnInverse" style={styles.text}>
        You’re offline. Showing saved information.
      </Text>
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  strip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    backgroundColor: colors.inverseSurface,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
  },
  text: { flexShrink: 1 },
}));
