import type { ReactNode } from 'react';
import { Pressable, View, type StyleProp, type ViewStyle } from 'react-native';
import { makeStyles, radii, spacing } from '@/theme';

export interface CardProps {
  children: ReactNode;
  onPress?: () => void;
  /** 'lg' = 16 radius (program/activity cards), 'md' = 12 radius (More menu, stats). */
  radius?: 'md' | 'lg';
  padding?: number;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
}

/** White, flat card on the grey background, as everywhere in the design (no shadow). */
export function Card({ children, onPress, radius = 'lg', padding = spacing.md, style, accessibilityLabel }: CardProps) {
  const styles = useStyles();
  const base = [styles.card, { borderRadius: radius === 'lg' ? radii.xl : radii.lg, padding }, style];
  if (!onPress) return <View style={base}>{children}</View>;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [base, pressed && styles.pressed]}
    >
      {children}
    </Pressable>
  );
}

const useStyles = makeStyles((colors) => ({
  card: { backgroundColor: colors.surface, overflow: 'hidden' },
  pressed: { opacity: 0.92 },
}));
