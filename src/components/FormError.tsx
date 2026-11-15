import { View } from 'react-native';
import { makeStyles, radii, spacing } from '@/theme';
import { Icon } from './icons/Icon';
import { Text } from './Text';

/** Inline error banner above a form's submit button (e.g. "Incorrect email or password."). */
export function FormError({ message }: { message?: string | null }) {
  const styles = useStyles();
  if (!message) return null;
  return (
    <View style={styles.box} accessibilityRole="alert" accessibilityLiveRegion="polite">
      <Icon name="alert" size={18} color="error" />
      <Text variant="caption" color="error" style={styles.text}>
        {message}
      </Text>
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  box: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radii.md,
    backgroundColor: colors.errorTint,
  },
  text: { flex: 1 },
}));
