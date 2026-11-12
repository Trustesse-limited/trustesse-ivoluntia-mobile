/**
 * Programs (mocked). Planned endpoints:
 *   GET    /api/programs?page=&pageSize=&search=&from=&to=&state=&interestIds=&organizationIds=
 *   GET    /api/programs/{id}
 *   PUT    /api/me/favourites/{programId}
 *   DELETE /api/me/favourites/{programId}
 *   GET    /api/organizations?minimal=true     (for the Foundation filter)
 */
import { mockOrganizations } from '@/mocks/data';
import type { ID, Organization, Paginated, PageParams, Program, ProgramFilters } from '@/types';
import { mockRequest } from './client';
import { db, findProgram } from './mockDb';

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

/** Turns a date filter into an inclusive [from, to) range. */
export function dateRangeFor(date: ProgramFilters['date']): { from: Date; to: Date } | null {
  if (!date || date === 'any') return null;
  const today = startOfDay(new Date());
  if (typeof date === 'object') return { from: startOfDay(new Date(date.from)), to: addDays(startOfDay(new Date(date.to)), 1) };
  switch (date) {
    case 'today':
      return { from: today, to: addDays(today, 1) };
    case 'tomorrow':
      return { from: addDays(today, 1), to: addDays(today, 2) };
    case 'this_week':
      return { from: today, to: addDays(today, 7 - today.getDay() + 1) }; // through Sunday
    case 'this_month':
      return { from: today, to: new Date(today.getFullYear(), today.getMonth() + 1, 1) };
  }
}

const matches = (p: Program, f: ProgramFilters) => {
  const q = f.search?.trim().toLowerCase();
  if (q && !`${p.title} ${p.organization.name} ${p.location.city} ${p.location.state}`.toLowerCase().includes(q)) return false;
  if (f.location && p.location.state !== f.location && p.location.city !== f.location) return false;
  if (f.organizationIds?.length && !f.organizationIds.includes(p.organization.id)) return false;
  if (f.interestIds?.length && !p.interests.some((i) => f.interestIds!.includes(i.id))) return false;
  const range = dateRangeFor(f.date);
  if (range) {
    // A program matches if it runs at any point inside the range.
    const start = new Date(p.startDate);
    const end = new Date(p.endDate);
    if (end < range.from || start >= range.to) return false;
  }
  return true;
};

/** Promoted (boosted) first (decision 23), then active and upcoming (soonest first), completed last. */
const sortOrder = (a: Program, b: Program) => {
  const done = (p: Program) => (p.status === 'completed' ? 1 : 0);
  const promoted = (p: Program) => (p.isPromoted && p.status !== 'completed' ? 0 : 1);
  return promoted(a) - promoted(b) || done(a) - done(b) || new Date(a.startDate).getTime() - new Date(b.startDate).getTime();
};

export function getPrograms(filters: ProgramFilters = {}, { page = 1, pageSize = 5 }: PageParams = {}): Promise<Paginated<Program>> {
  return mockRequest(() => {
    // Cancelled programs leave the feed, except for people involved (they still see them in My Programs).
    // Content preference (More → Preferences): hide donation or volunteering programs.
    const { showDonationPrograms, showVolunteerPrograms } = db.preferences;
    const wanted = (p: Program) => (p.kind === 'donation' ? showDonationPrograms : showVolunteerPrograms);
    const all = db.programs
      .filter((p) => (p.status !== 'cancelled' || p.myParticipation) && wanted(p) && matches(p, filters))
      .sort(sortOrder);
    const items = all.slice((page - 1) * pageSize, page * pageSize);
    return { items, page, pageSize, totalCount: all.length, hasNextPage: page * pageSize < all.length };
  });
}

export function getProgram(id: ID): Promise<Program> {
  return mockRequest(() => findProgram(id));
}

export function setFavourite(id: ID, favourite: boolean): Promise<void> {
  return mockRequest(() => {
    findProgram(id).isFavourite = favourite;
  });
}

/** Organizations that have programs (Foundation filter). */
export function getOrganizations(): Promise<Pick<Organization, 'id' | 'name' | 'logoUrl'>[]> {
  return mockRequest(() => mockOrganizations.map(({ id, name, logoUrl }) => ({ id, name, logoUrl })));
}

/** States that have programs (Location filter), most programs first. */
export function getProgramLocations(): Promise<string[]> {
  return mockRequest(() => {
    const counts = new Map<string, number>();
    db.programs.forEach((p) => counts.set(p.location.state, (counts.get(p.location.state) ?? 0) + 1));
    return [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([state]) => state);
  });
}
