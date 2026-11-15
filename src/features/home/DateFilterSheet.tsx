import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { BottomSheet, Button, Calendar, Icon, Text } from '@/components';
import { makeStyles, spacing } from '@/theme';
import { DATE_PRESETS, type HomeFilters } from './filters';

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const fromIso = (s: string) => {
  const [y, m, d] = s.slice(0, 10).split('-').map(Number);
  return new Date(y, m - 1, d);
};

/**
 * Date filter (Figma 3568:8006 + Calendar 2913:1083): quick presets plus a custom range.
 */
export function DateFilterSheet({
  visible,
  onClose,
  value,
  onApply,
}: {
  visible: boolean;
  onClose: () => void;
  value: HomeFilters['date'];
  onApply: (v: HomeFilters['date']) => void;
}) {
  const styles = useStyles();
  const [draft, setDraft] = useState<HomeFilters['date'] | 'custom'>(value);
  const [range, setRange] = useState<{ start: Date | null; end: Date | null }>({ start: null, end: null });
  const [wasVisible, setWasVisible] = useState(visible);

  if (visible !== wasVisible) {
    setWasVisible(visible);
    if (visible) {
      setDraft(typeof value === 'object' ? 'custom' : value);
      setRange(typeof value === 'object' ? { start: fromIso(value.from), end: fromIso(value.to) } : { start: null, end: null });
    }
  }

  const isCustom = draft === 'custom' || typeof draft === 'object';
  const canApply = !isCustom || !!range.start;

  const apply = () => {
    if (isCustom) {
      if (!range.start) return;
      onApply({ from: iso(range.start), to: iso(range.end ?? range.start) });
    } else onApply(draft as HomeFilters['date']);
    onClose();
  };

  const renderOption = (id: string, label: string) => {
    const on = id === 'custom' ? isCustom : draft === id;
    return (
      <Pressable
        key={id}
        onPress={() => setDraft(id as HomeFilters['date'] | 'custom')}
        accessibilityRole="radio"
        accessibilityState={{ checked: on }}
        style={({ pressed }) => [styles.row, pressed && styles.pressed]}
      >
        <Text variant={on ? 'bodyStrong' : 'body'} color={on ? 'primaryText' : 'textPrimary'}>
          {label}
        </Text>
        {on && <Icon name="check" size={20} color="primaryText" />}
      </Pressable>
    );
  };

  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      title="Date"
      maxHeight="90%"
      footer={
        <View style={styles.footer}>
          <Button title="Clear" variant="outline" fullWidth={false} style={styles.flex} onPress={() => setDraft('any')} />
          <Button title="Apply" fullWidth={false} style={styles.flex} disabled={!canApply} onPress={apply} />
        </View>
      }
    >
      <ScrollView>
        {DATE_PRESETS.map((p) => renderOption(p.value, p.label))}
        {renderOption('custom', 'Choose dates…')}
      {isCustom && (
        <View style={styles.calendar}>
          <Calendar
            start={range.start}
            end={range.end}
            minDate={new Date()}
            onChange={(start, end) => setRange({ start, end })}
          />
          <Text variant="caption" color="textTertiary" align="center">
            {range.start ? (range.end ? 'Tap a date to start a new range' : 'Tap an end date (or Apply for a single day)') : 'Tap a start date'}
          </Text>
        </View>
      )}
      </ScrollView>
    </BottomSheet>
  );
}

const useStyles = makeStyles((colors) => ({
  footer: { flexDirection: 'row', gap: spacing.md },
  flex: { flex: 1 },
  row: {
    minHeight: 48,
    paddingHorizontal: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  pressed: { backgroundColor: colors.background },
  calendar: { paddingHorizontal: spacing.lg, paddingTop: spacing.sm, gap: spacing.sm },
}));
