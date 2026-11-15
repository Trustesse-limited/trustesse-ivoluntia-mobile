import { useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import { makeStyles, radii, spacing } from '@/theme';
import { Icon } from './icons/Icon';
import { Text } from './Text';

const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const sameDay = (a?: Date | null, b?: Date | null) => !!a && !!b && a.getTime() === b.getTime();

export interface CalendarProps {
  start?: Date | null;
  end?: Date | null;
  /** First tap sets start, second tap sets end (taps before start restart the range). */
  onChange: (start: Date | null, end: Date | null) => void;
  minDate?: Date;
}

/**
 * Month calendar with range selection (Figma: Calendar 2913:1083, used by the Date filter).
 * Hand-built so it matches the design; no calendar library needed.
 */
export function Calendar({ start, end, onChange, minDate }: CalendarProps) {
  const styles = useStyles();
  const [month, setMonth] = useState(() => {
    const base = start ?? new Date();
    return new Date(base.getFullYear(), base.getMonth(), 1);
  });
  const min = minDate ? startOfDay(minDate) : null;

  // 6 rows × 7 days, with leading blanks so the 1st lands on the right weekday.
  const cells = useMemo(() => {
    const first = month.getDay();
    const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
    return Array.from({ length: 42 }, (_, i) => {
      const day = i - first + 1;
      return day >= 1 && day <= days ? new Date(month.getFullYear(), month.getMonth(), day) : null;
    });
  }, [month]);

  const pick = (d: Date) => {
    if (!start || end || d < start) onChange(d, null);
    else onChange(start, d);
  };

  const canGoPrev = !min || new Date(month.getFullYear(), month.getMonth(), 0) >= min;

  return (
    <View style={styles.wrapper}>
      <View style={styles.header}>
        <Pressable
          onPress={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}
          disabled={!canGoPrev}
          hitSlop={10}
          accessibilityLabel="Previous month"
          style={!canGoPrev && styles.disabled}
        >
          <Icon name="chevron-down" style={styles.prev} />
        </Pressable>
        <Text variant="title" accessibilityRole="header">
          {MONTHS[month.getMonth()]} {month.getFullYear()}
        </Text>
        <Pressable onPress={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))} hitSlop={10} accessibilityLabel="Next month">
          <Icon name="chevron-down" style={styles.next} />
        </Pressable>
      </View>

      <View style={styles.row}>
        {WEEKDAYS.map((w, i) => (
          <Text key={i} variant="labelSmall" color="textTertiary" align="center" style={styles.cell}>
            {w}
          </Text>
        ))}
      </View>

      <View style={styles.grid}>
        {cells.map((d, i) => {
          if (!d) return <View key={i} style={styles.cell} />;
          const isStart = sameDay(d, start);
          const isEnd = sameDay(d, end);
          const inRange = !!start && !!end && d > start && d < end;
          const disabled = !!min && d < min;
          const isToday = sameDay(d, startOfDay(new Date()));
          return (
            <View key={i} style={[styles.cell, (inRange || ((isStart || isEnd) && start && end && !sameDay(start, end))) && styles.rangeBg, isStart && end && styles.rangeStart, isEnd && styles.rangeEnd]}>
              <Pressable
                onPress={() => pick(d)}
                disabled={disabled}
                accessibilityRole="button"
                accessibilityLabel={d.toDateString()}
                accessibilityState={{ selected: isStart || isEnd, disabled }}
                style={[styles.day, (isStart || isEnd) && styles.daySelected, isToday && !(isStart || isEnd) && styles.today]}
              >
                <Text variant="body" color={isStart || isEnd ? 'textOnPrimary' : disabled ? 'disabledText' : 'textPrimary'}>
                  {d.getDate()}
                </Text>
              </Pressable>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const CELL = `${100 / 7}%` as const;

const useStyles = makeStyles((colors) => ({
  wrapper: { gap: spacing.sm },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.xs },
  prev: { transform: [{ rotate: '90deg' }] },
  next: { transform: [{ rotate: '-90deg' }] },
  disabled: { opacity: 0.3 },
  row: { flexDirection: 'row' },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: { width: CELL, height: 44, alignItems: 'center', justifyContent: 'center' },
  rangeBg: { backgroundColor: colors.primaryTint },
  rangeStart: { borderTopLeftRadius: radii.full, borderBottomLeftRadius: radii.full },
  rangeEnd: { borderTopRightRadius: radii.full, borderBottomRightRadius: radii.full },
  day: { width: 40, height: 40, borderRadius: radii.full, alignItems: 'center', justifyContent: 'center' },
  daySelected: { backgroundColor: colors.primary },
  today: { borderWidth: 1, borderColor: colors.primary },
}));
