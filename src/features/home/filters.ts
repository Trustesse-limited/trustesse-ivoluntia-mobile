import type { ProgramFilters } from '@/types';
import { formatDate } from '@/utils/format';

/** Filter state for the Home screen. Mirrors ProgramFilters minus search. */
export interface HomeFilters {
  date: NonNullable<ProgramFilters['date']>;
  location?: string;
  interestIds: string[];
  organizationIds: string[];
}

export const EMPTY_FILTERS: HomeFilters = { date: 'any', location: undefined, interestIds: [], organizationIds: [] };

export const DATE_PRESETS: { value: Exclude<HomeFilters['date'], object>; label: string }[] = [
  { value: 'any', label: 'Any date' },
  { value: 'today', label: 'Today' },
  { value: 'tomorrow', label: 'Tomorrow' },
  { value: 'this_week', label: 'This week' },
  { value: 'this_month', label: 'This month' },
];

export const dateLabel = (d: HomeFilters['date']) => {
  if (typeof d === 'object') return `${formatDate(d.from).replace(/, \d{4}$/, '')} – ${formatDate(d.to).replace(/, \d{4}$/, '')}`;
  return d === 'any' ? 'Date' : (DATE_PRESETS.find((p) => p.value === d)?.label ?? 'Date');
};

export const activeFilterCount = (f: HomeFilters) =>
  (f.date !== 'any' ? 1 : 0) + (f.location ? 1 : 0) + (f.interestIds.length ? 1 : 0) + (f.organizationIds.length ? 1 : 0);
