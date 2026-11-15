import { useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { useTheme } from '@/theme';
import { formatDateLong } from '@/utils/format';
import { BottomSheet } from './BottomSheet';
import { Button } from './Button';
import { FieldShell } from './FieldShell';

export interface DateFieldProps {
  label?: string;
  placeholder?: string;
  /** ISO date string (yyyy-mm-dd or full ISO). */
  value?: string;
  onChange: (iso: string) => void;
  minimumDate?: Date;
  maximumDate?: Date;
  /** Where the picker opens when there's no value yet. */
  initialDate?: Date;
  error?: string;
}

/** yyyy-mm-dd in local time, so the date the user picked doesn't shift a day due to UTC. */
const toIsoDate = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const fromIsoDate = (s: string) => {
  const [y, m, d] = s.slice(0, 10).split('-').map(Number);
  return new Date(y, m - 1, d);
};

/**
 * Date picker field using the phone's native picker:
 * - Android: the system calendar dialog (opened imperatively).
 * - iOS: a spinner wheel inside our bottom sheet, confirmed with "Done".
 */
export function DateField({ label, placeholder = 'Select date', value, onChange, minimumDate, maximumDate, initialDate, error }: DateFieldProps) {
  const { colors } = useTheme();
  const current = value ? fromIsoDate(value) : (initialDate ?? maximumDate ?? new Date());
  const [iosOpen, setIosOpen] = useState(false);
  const [draft, setDraft] = useState(current);

  const open = () => {
    if (Platform.OS === 'android') {
      DateTimePickerAndroid.open({
        value: current,
        mode: 'date',
        minimumDate,
        maximumDate,
        onValueChange: (_e, date) => onChange(toIsoDate(date)),
      });
    } else {
      setDraft(current);
      setIosOpen(true);
    }
  };

  return (
    <FieldShell
      label={label}
      value={value ? formatDateLong(value) : undefined}
      placeholder={placeholder}
      error={error}
      icon="calendar"
      onPress={open}
    >
      {Platform.OS === 'ios' && (
        <BottomSheet
          visible={iosOpen}
          onClose={() => setIosOpen(false)}
          title={label ?? 'Select date'}
          footer={
            <Button
              title="Done"
              onPress={() => {
                onChange(toIsoDate(draft));
                setIosOpen(false);
              }}
            />
          }
        >
          <View style={styles.picker}>
            <DateTimePicker
              value={draft}
              mode="date"
              display="spinner"
              minimumDate={minimumDate}
              maximumDate={maximumDate}
              onValueChange={(_e, date) => setDraft(date)}
              textColor={colors.textPrimary}
              themeVariant="light"
            />
          </View>
        </BottomSheet>
      )}
    </FieldShell>
  );
}

const styles = StyleSheet.create({ picker: { alignItems: 'center' } });
