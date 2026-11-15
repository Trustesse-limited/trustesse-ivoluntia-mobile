import { View } from 'react-native';
import { useTheme, makeStyles, radii, type ColorToken } from '@/theme';

/** Thin horizontal progress bar (goals, donations). `value` and `max` in any unit. */
export function ProgressBar({ value, max, color = 'primary' }: { value: number; max: number; color?: ColorToken }) {
  const styles = useStyles();
  const { colors } = useTheme();
  const pct = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;
  return (
    <View style={styles.track} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: Math.round(pct) }}>
      <View style={[styles.fill, { width: `${pct}%`, backgroundColor: colors[color] }]} />
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  track: { height: 6, borderRadius: radii.full, backgroundColor: colors.divider, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: radii.full },
}));
