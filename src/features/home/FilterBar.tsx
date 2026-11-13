import { useState } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { FilterChip } from '@/components';
import { getOrganizations, getProgramLocations, lookupService, queryKeys } from '@/services';
import { gutter, spacing } from '@/theme';
import { DateFilterSheet } from './DateFilterSheet';
import { dateLabel, type HomeFilters } from './filters';
import { OptionFilterSheet } from './OptionFilterSheet';

type SheetName = 'date' | 'location' | 'interest' | 'foundation' | null;

/**
 * Figma: filter chips row (2506:345): Date, Location, Interest, Foundation.
 * Horizontally scrollable; a chip turns blue and shows its value when a filter is set.
 * Option lists load only when their sheet is first opened.
 */
export function FilterBar({ filters, onChange }: { filters: HomeFilters; onChange: (f: HomeFilters) => void }) {
  const [sheet, setSheet] = useState<SheetName>(null);
  const [opened, setOpened] = useState<Set<SheetName>>(new Set());
  const open = (s: SheetName) => {
    setSheet(s);
    setOpened((o) => new Set(o).add(s));
  };
  const close = () => setSheet(null);

  const locations = useQuery({ queryKey: queryKeys.programLocations, queryFn: getProgramLocations, enabled: opened.has('location') });
  const interests = useQuery({ queryKey: queryKeys.interests, queryFn: lookupService.getInterests, enabled: opened.has('interest'), staleTime: Infinity });
  const orgs = useQuery({ queryKey: queryKeys.organizations, queryFn: getOrganizations, enabled: opened.has('foundation') });

  const countLabel = (base: string, n: number) => (n === 0 ? base : n === 1 ? `${base} (1)` : `${base} (${n})`);

  return (
    <>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.bar} contentContainerStyle={styles.row}>
        <FilterChip label={dateLabel(filters.date)} icon="calendar" active={filters.date !== 'any'} onPress={() => open('date')} />
        <FilterChip label={filters.location ?? 'Location'} icon="location" active={!!filters.location} onPress={() => open('location')} />
        <FilterChip label={countLabel('Interest', filters.interestIds.length)} icon="user-star" active={filters.interestIds.length > 0} onPress={() => open('interest')} />
        <FilterChip label={countLabel('Foundation', filters.organizationIds.length)} icon="hand-heart" active={filters.organizationIds.length > 0} onPress={() => open('foundation')} />
      </ScrollView>

      <DateFilterSheet visible={sheet === 'date'} onClose={close} value={filters.date} onApply={(date) => onChange({ ...filters, date })} />
      <OptionFilterSheet
        visible={sheet === 'location'}
        onClose={close}
        title="Location"
        loading={locations.isPending}
        error={locations.error}
        onRetry={() => locations.refetch()}
        options={(locations.data ?? []).map((s) => ({ value: s, label: s }))}
        selected={filters.location ? [filters.location] : []}
        onApply={([location]) => onChange({ ...filters, location })}
      />
      <OptionFilterSheet
        visible={sheet === 'interest'}
        onClose={close}
        title="Interest"
        multiple
        loading={interests.isPending}
        error={interests.error}
        onRetry={() => interests.refetch()}
        options={(interests.data ?? []).map((i) => ({ value: i.id, label: i.name }))}
        selected={filters.interestIds}
        onApply={(interestIds) => onChange({ ...filters, interestIds })}
      />
      <OptionFilterSheet
        visible={sheet === 'foundation'}
        onClose={close}
        title="Foundation"
        multiple
        loading={orgs.isPending}
        error={orgs.error}
        onRetry={() => orgs.refetch()}
        options={(orgs.data ?? []).map((o) => ({ value: o.id, label: o.name }))}
        selected={filters.organizationIds}
        onApply={(organizationIds) => onChange({ ...filters, organizationIds })}
      />
    </>
  );
}

const styles = StyleSheet.create({
  // A ScrollView may shrink by default; next to the flex:1 feed it got squeezed and
  // clipped the bottom of the chips. Keep it at its natural height.
  bar: { flexGrow: 0, flexShrink: 0 },
  row: { gap: spacing.sm, paddingHorizontal: gutter.app, paddingVertical: spacing.md },
});
