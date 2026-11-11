import { Pressable, StyleSheet, View } from 'react-native';
import { spacing } from '@/theme';
import { Icon } from './icons/Icon';
import { Text } from './Text';

/** Below this many ratings we show "New" instead of an average (decision 15). */
export const MIN_RATINGS = 3;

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

/** Stars + "4.2 (14 ratings)", or "New · not enough ratings yet" below MIN_RATINGS. Programs and organizations. */
export function RatingSummary({ average, count }: { average?: number; count: number }) {
  if (count < MIN_RATINGS || average == null)
    return (
      <View style={styles.row} accessibilityLabel="New, not enough ratings yet">
        <Icon name="star-outline" size={18} color="textTertiary" />
        <Text variant="labelSmall" color="textTertiary">
          New · not enough ratings yet
        </Text>
      </View>
    );
  return (
    <View style={styles.row} accessible accessibilityLabel={`Rated ${average.toFixed(1)} out of 5 from ${count} ratings`}>
      <RatingStars value={average} />
      <Text variant="labelSmall" color="textSecondary">
        {average.toFixed(1)} ({count} rating{count === 1 ? '' : 's'})
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({ row: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs } });
