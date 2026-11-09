import { Pressable, StyleSheet, View } from 'react-native';
import { spacing } from '@/theme';
import { Icon } from './icons/Icon';

/**
 * Five stars (Program details 4982:8440; Rate program later). Read-only by default;
 * pass `onChange` to make them tappable.
 */
export function RatingStars({ value, size = 22, onChange }: { value: number; size?: number; onChange?: (stars: number) => void }) {
  const rounded = Math.round(value);
  return (
    <View style={styles.row} accessibilityRole={onChange ? 'adjustable' : 'text'} accessibilityLabel={`Rated ${rounded} out of 5`}>
      {[1, 2, 3, 4, 5].map((n) => {
        const star = <Icon name="star" size={size} color={n <= rounded ? 'star' : 'starEmpty'} />;
        return onChange ? (
          <Pressable key={n} onPress={() => onChange(n)} hitSlop={6} accessibilityLabel={`${n} star${n > 1 ? 's' : ''}`}>
            {star}
          </Pressable>
        ) : (
          <View key={n}>{star}</View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({ row: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs } });
