import { useMemo, useState } from 'react';
import { FlatList, Pressable, View } from 'react-native';
import { BottomSheet, Button, Checkbox, Icon, Text, TextField, ErrorState } from '@/components';
import { makeStyles, spacing } from '@/theme';

export interface FilterOption {
  value: string;
  label: string;
}

/**
 * Bottom sheet listing filter options (Location / Interest / Foundation filters,
 * Figma 3568:8218, 3572:8285, 3572:8472). Single- or multi-select, with Clear + Apply.
 * Changes are kept in a draft until Apply, so closing the sheet discards them.
 */
export function OptionFilterSheet({
  visible,
  onClose,
  title,
  options,
  selected,
  multiple,
  loading,
  error,
  onRetry,
  onApply,
}: {
  visible: boolean;
  onClose: () => void;
  title: string;
  options: FilterOption[];
  selected: string[];
  multiple?: boolean;
  loading?: boolean;
  /** The options failed to load (offline...): shows the error with Try again. */
  error?: unknown;
  onRetry?: () => void;
  onApply: (values: string[]) => void;
}) {
  const styles = useStyles();
  const [draft, setDraft] = useState(selected);
  const [query, setQuery] = useState('');
  const [wasVisible, setWasVisible] = useState(visible);

  // Reset the draft each time the sheet opens (React's "adjust state during render" pattern).
  if (visible !== wasVisible) {
    setWasVisible(visible);
    if (visible) {
      setDraft(selected);
      setQuery('');
    }
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? options.filter((o) => o.label.toLowerCase().includes(q)) : options;
  }, [options, query]);

  const toggle = (v: string) => {
    if (multiple) setDraft((d) => (d.includes(v) ? d.filter((x) => x !== v) : [...d, v]));
    else setDraft((d) => (d[0] === v ? [] : [v]));
  };

  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      title={title}
      footer={
        <View style={styles.footer}>
          <Button title="Clear" variant="outline" fullWidth={false} style={styles.flex} onPress={() => setDraft([])} />
          <Button
            title={multiple && draft.length ? `Apply (${draft.length})` : 'Apply'}
            fullWidth={false}
            style={styles.flex}
            onPress={() => {
              onApply(draft);
              onClose();
            }}
          />
        </View>
      }
    >
      {options.length > 8 && (
        <View style={styles.search}>
          <TextField placeholder="Search…" leftIcon="search" value={query} onChangeText={setQuery} autoCorrect={false} />
        </View>
      )}
      {error ? (
        <ErrorState error={error} message="Couldn’t load the options." onRetry={onRetry} />
      ) : loading ? (
        <Text variant="body" color="textTertiary" align="center" style={styles.empty}>
          Loading…
        </Text>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(o) => o.value}
          keyboardShouldPersistTaps="handled"
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          ListEmptyComponent={
            <Text variant="body" color="textTertiary" align="center" style={styles.empty}>
              Nothing found
            </Text>
          }
          renderItem={({ item }) => {
            const on = draft.includes(item.value);
            return multiple ? (
              <View style={styles.row}>
                <Checkbox checked={on} onChange={() => toggle(item.value)} label={item.label} />
              </View>
            ) : (
              <Pressable
                onPress={() => toggle(item.value)}
                accessibilityRole="radio"
                accessibilityState={{ checked: on }}
                style={({ pressed }) => [styles.row, styles.rowSingle, pressed && styles.pressed]}
              >
                <Text variant={on ? 'bodyStrong' : 'body'} color={on ? 'primaryText' : 'textPrimary'}>
                  {item.label}
                </Text>
                {on && <Icon name="check" size={20} color="primaryText" />}
              </Pressable>
            );
          }}
        />
      )}
    </BottomSheet>
  );
}

const useStyles = makeStyles((colors) => ({
  footer: { flexDirection: 'row', gap: spacing.md },
  flex: { flex: 1 },
  search: { paddingHorizontal: spacing.lg, paddingBottom: spacing.sm },
  row: { minHeight: 52, justifyContent: 'center', paddingHorizontal: spacing.lg },
  rowSingle: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  pressed: { backgroundColor: colors.background },
  separator: { height: 1, backgroundColor: colors.divider, marginHorizontal: spacing.lg },
  empty: { padding: spacing.xl },
}));
