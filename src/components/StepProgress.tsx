import { View } from 'react-native';
import { makeStyles, radii, spacing } from '@/theme';
import { Text } from './Text';

/**
 * Segmented progress bar at the top of the profile-setup steps (Figma: Bio data 2619:17175).
 * Completed and current segments are blue; upcoming ones are light grey.
 */
export function StepProgress({ step, total, showLabel = true }: { step: number; total: number; showLabel?: boolean }) {
  const styles = useStyles();
  return (
    <View style={styles.wrapper} accessibilityRole="progressbar" accessibilityValue={{ min: 1, max: total, now: step }} accessibilityLabel={`Step ${step} of ${total}`}>
      <View style={styles.row}>
        {Array.from({ length: total }, (_, i) => (
          <View key={i} style={[styles.segment, i < step && styles.done]} />
        ))}
      </View>
      {showLabel && (
        <Text variant="labelSmall" color="textTertiary">
          Step {step} of {total}
        </Text>
      )}
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  wrapper: { gap: spacing.sm },
  row: { flexDirection: 'row', gap: 6 },
  segment: { flex: 1, height: 4, borderRadius: radii.full, backgroundColor: colors.divider },
  done: { backgroundColor: colors.primary },
}));
