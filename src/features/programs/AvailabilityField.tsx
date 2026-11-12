import { StyleSheet, View } from 'react-native';
import { Card, SegmentedControl, Text, TextField } from '@/components';
import { spacing } from '@/theme';
import type { AvailabilityPeriod } from '@/types';

export const PERIODS: { value: AvailabilityPeriod; label: string }[] = [
  { value: 'day', label: 'Day' },
  { value: 'week', label: 'Week' },
  { value: 'month', label: 'Month' },
  { value: 'year', label: 'Year' },
];

/** Hours that physically fit in each period. */
export const MAX_HOURS: Record<AvailabilityPeriod, number> = { day: 24, week: 168, month: 744, year: 8760 };

/** Returns an error message, or undefined when valid. */
export function availabilityError(hoursText: string, per: AvailabilityPeriod): string | undefined {
  const hours = Number(hoursText);
  if (!hoursText || hours < 1) return 'Enter at least 1 hour.';
  if (hours > MAX_HOURS[per]) return `That’s more than the ${MAX_HOURS[per]} hours in a ${per}.`;
  return undefined;
}

/**
 * "How much time can you give?" on the join screen (decision 25): a number of hours and
 * a period (day / week / month / year). The organizer sees it when reviewing the request.
 */
export function AvailabilityField({
  hours,
  per,
  onChangeHours,
  onChangePer,
  showError,
}: {
  hours: string;
  per: AvailabilityPeriod;
  onChangeHours: (v: string) => void;
  onChangePer: (v: AvailabilityPeriod) => void;
  showError: boolean;
}) {
  const error = showError ? availabilityError(hours, per) : undefined;
  return (
    <Card style={styles.card}>
      <View style={styles.header}>
        <Text variant="title">Your availability</Text>
        <Text variant="body" color="textSecondary">
          How many hours can you volunteer?
        </Text>
      </View>
      <TextField
        label="Hours"
        placeholder="e.g. 5"
        keyboardType="number-pad"
        value={hours}
        onChangeText={(t) => onChangeHours(t.replace(/\D/g, '').slice(0, 4))}
        error={error}
        accessibilityLabel="Hours you can volunteer"
      />
      <View style={styles.per}>
        <Text variant="inputLabel">Per</Text>
        <SegmentedControl options={PERIODS} value={per} onChange={onChangePer} />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.md },
  header: { gap: spacing.xxs },
  per: { gap: spacing.sm },
});
