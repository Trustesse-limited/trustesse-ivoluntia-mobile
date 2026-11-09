import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { spacing } from '@/theme';
import type { Tag as TagModel } from '@/types';
import { Tag } from './Chip';
import { Text } from './Text';
import { TextField } from './TextField';

export interface ChipSelectorProps {
  label?: string;
  options: TagModel[];
  selected: string[];
  onChange: (ids: string[]) => void;
  /** Max number of selections (optional). */
  max?: number;
  error?: string;
  searchPlaceholder?: string;
}

/**
 * Multi-select chips with search (Interests 2619:17290, Skills 2619:17350).
 * Figma uses a dropdown list; a tappable chip cloud is quicker on a phone and shows
 * everything at once. Selected chips turn blue.
 */
export function ChipSelector({ label, options, selected, onChange, max, error, searchPlaceholder = 'Search…' }: ChipSelectorProps) {
  const [query, setQuery] = useState('');
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? options.filter((o) => o.name.toLowerCase().includes(q)) : options;
  }, [options, query]);

  const toggle = (id: string) => {
    if (selected.includes(id)) onChange(selected.filter((s) => s !== id));
    else if (!max || selected.length < max) onChange([...selected, id]);
  };

  const atMax = !!max && selected.length >= max;

  return (
    <View style={styles.wrapper}>
      <View style={styles.header}>
        {label && (
          <Text variant="inputLabel" color="textLabel">
            {label}
          </Text>
        )}
        <Text variant="caption" color={atMax ? 'warning' : 'textTertiary'}>
          {selected.length} selected{max ? ` · max ${max}` : ''}
        </Text>
      </View>
      <TextField placeholder={searchPlaceholder} leftIcon="search" value={query} onChangeText={setQuery} autoCorrect={false} />
      <View style={styles.chips} accessibilityRole="list">
        {filtered.map((o) => (
          <Tag key={o.id} label={o.name} tone="onWhite" selected={selected.includes(o.id)} onPress={() => toggle(o.id)} />
        ))}
        {filtered.length === 0 && (
          <Text variant="body" color="textTertiary">
            No matches for “{query}”
          </Text>
        )}
      </View>
      {error && (
        <Text variant="caption" color="error">
          {error}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: spacing.md },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
