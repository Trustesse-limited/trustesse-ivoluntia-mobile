import { useMemo, useState } from 'react';
import { FlatList, Pressable, View } from 'react-native';
import { makeStyles, spacing } from '@/theme';
import { BottomSheet } from './BottomSheet';
import { FieldShell } from './FieldShell';
import { Icon } from './icons/Icon';
import { Text } from './Text';
import { TextField } from './TextField';

export interface SelectOption<T extends string = string> {
  value: T;
  label: string;
}

export interface SelectFieldProps<T extends string> {
  label?: string;
  placeholder?: string;
  value?: T;
  options: SelectOption<T>[];
  onChange: (value: T) => void;
  error?: string;
  helper?: string;
  loading?: boolean;
  disabled?: boolean;
  /** Sheet title; defaults to the label. */
  sheetTitle?: string;
  /** Show a search box (default: on when there are more than 8 options). */
  searchable?: boolean;
}

/** Dropdown field. Opens a bottom sheet with the options (Gender, Country, State, City...). */
export function SelectField<T extends string>({
  label,
  placeholder = 'Choose',
  value,
  options,
  onChange,
  error,
  helper,
  loading,
  disabled,
  sheetTitle,
  searchable,
}: SelectFieldProps<T>) {
  const styles = useStyles();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const showSearch = searchable ?? options.length > 8;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? options.filter((o) => o.label.toLowerCase().includes(q)) : options;
  }, [options, query]);

  const close = () => {
    setOpen(false);
    setQuery('');
  };

  return (
    <FieldShell
      label={label}
      value={options.find((o) => o.value === value)?.label}
      placeholder={placeholder}
      error={error}
      helper={helper}
      loading={loading}
      disabled={disabled}
      onPress={() => setOpen(true)}
    >
      <BottomSheet visible={open} onClose={close} title={sheetTitle ?? label ?? 'Choose'}>
        {showSearch && (
          <View style={styles.search}>
            <TextField placeholder="Search…" leftIcon="search" value={query} onChangeText={setQuery} autoCorrect={false} />
          </View>
        )}
        <FlatList
          data={filtered}
          keyExtractor={(o) => o.value}
          keyboardShouldPersistTaps="handled"
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          ListEmptyComponent={
            <Text variant="body" color="textTertiary" align="center" style={styles.empty}>
              No matches for “{query}”
            </Text>
          }
          renderItem={({ item }) => {
            const selected = item.value === value;
            return (
              <Pressable
                onPress={() => {
                  onChange(item.value);
                  close();
                }}
                accessibilityRole="radio"
                accessibilityState={{ checked: selected }}
                style={({ pressed }) => [styles.option, pressed && styles.pressed]}
              >
                <Text variant={selected ? 'bodyStrong' : 'body'} color={selected ? 'primaryText' : 'textPrimary'}>
                  {item.label}
                </Text>
                {selected && <Icon name="check" size={20} color="primaryText" />}
              </Pressable>
            );
          }}
        />
      </BottomSheet>
    </FieldShell>
  );
}

const useStyles = makeStyles((colors) => ({
  search: { paddingHorizontal: spacing.lg, paddingBottom: spacing.sm },
  option: {
    minHeight: 52,
    paddingHorizontal: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  pressed: { backgroundColor: colors.background },
  separator: { height: 1, backgroundColor: colors.divider, marginHorizontal: spacing.lg },
  empty: { padding: spacing.xl },
}));
