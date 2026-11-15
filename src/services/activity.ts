/**
 * Activity tab and ratings (Flow 8, mocked; decisions 15, 18, 29). Planned endpoints:
 *   GET  /api/me/activity?tab=active|history&page=&pageSize=   → ActivityPage (items + totals)
 *   GET  /api/me/activity/{id}                                 → ActivityDetails (id = participation or donation id)
 *   GET  /api/me/donations/{id}/receipt                        → Donation (the receipt; PDF later via receiptUrl)
 *   GET  /api/programs/{id}/my-rating                          → MyRating
 *   PUT  /api/programs/{id}/my-rating  { stars, comment? }     → MyRating
 *   POST   /api/me/external-activities  { title, organizationName, date, hours, causeId?, description? } → ExternalActivity
 *          422 invalid_hours (1–24 per entry) · 422 date_in_future
 *   DELETE /api/me/external-activities/{id}  → 204
 *        403 not_completed (only volunteers who completed the program) · 409 rating_locked (after 14 days)
 *
 * Active = approved participations in programs that are running or about to start, plus gifts to
 * programs still running. History = completed, left, cancelled, and other donations.
 */
import { ApiError, type CreateExternalActivityRequest, type ExternalActivity, type ActivityDetails, type ActivityItem, type ActivityPage, type ActivityTab, type Donation, type ID, type MyRating, type PageParams, type Participation, type Program, type ProgramSummary, type RateProgramRequest } from '@/types';
import { formatDate, formatMoney } from '@/utils/format';
import { mockRequest } from './client';
import { getInterests } from './lookups';
import { db, findProgram, newId } from './mockDb';

const RATING_EDIT_DAYS = 14;
const DAY = 24 * 60 * 60 * 1000;

const toSummary = (p: Program): ProgramSummary => ({ ...p, myParticipation: p.myParticipation && { status: p.myParticipation.status, requestedAt: p.myParticipation.requestedAt, joinedAt: p.myParticipation.joinedAt } });

const ended = (p: Pick<Program, 'status'>) => p.status === 'completed' || p.status === 'cancelled';

/** The full participation record for a program I'm (or was) approved in. */
function currentParticipation(p: Program): Participation | undefined {
  const m = p.myParticipation;
  if (!m || (m.status !== 'approved' && m.status !== 'completed')) return undefined;
  // When a program ends its approved volunteers become completed (decision 16).
  const status = p.status === 'completed' ? 'completed' : m.status;
  return {
    id: m.id,
    program: toSummary(p),
    status,
    role: 'Volunteer',
    requestedAt: m.requestedAt,
    joinedAt: m.joinedAt,
    qualificationIds: [],
    availability: m.availability ?? { hours: 0, per: 'week' },
    meeting: m.meeting,
    ...db.participationRecords[m.id],
  };
}

const availabilityText = ({ hours, per }: Participation['availability']) => (hours > 0 ? `Giving ${hours} hour${hours === 1 ? '' : 's'} a ${per}` : undefined);

function volunteerItem(part: Participation, p: Program): ActivityItem {
  const base = { id: part.id, kind: 'volunteer' as const, program: toSummary(p) };
  if (part.status === 'withdrawn') return { ...base, status: 'left', summary: part.impact?.summary ?? `You left on ${formatDate(part.withdrawnAt!)}`, date: part.withdrawnAt! };
  if (p.status === 'cancelled')
    return { ...base, status: 'cancelled', summary: 'The organizer cancelled this program', date: p.closure?.at ?? p.endDate };
  if (part.status === 'completed')
    return { ...base, status: 'completed', summary: part.impact?.summary ?? 'Completed the program', date: p.closure?.at ?? p.endDate };
  if (p.status === 'upcoming')
    return { ...base, status: 'upcoming', summary: `Starts ${formatDate(p.startDate)}`, date: part.joinedAt ?? part.requestedAt };
  return {
    ...base,
    status: 'ongoing',
    summary: part.impact?.summary ?? availabilityText(part.availability) ?? 'Volunteering',
    date: part.joinedAt ?? part.requestedAt,
  };
}

function donationItem(d: Donation): ActivityItem {
  return {
    id: d.id,
    kind: 'donation',
    status: 'donated',
    program: d.program && toSummary(findProgram(d.program.id)),
    summary: d.program ? `Contributed ${formatMoney(d.amount)}` : `Donated ${formatMoney(d.amount)} to iVoluntia`,
    date: d.createdAt,
  };
}

function externalItem(e: ExternalActivity): ActivityItem {
  return {
    id: e.id,
    kind: 'external',
    status: 'self_reported',
    external: { title: e.title, organizationName: e.organizationName, hours: e.hours },
    summary: `${e.hours} hour${e.hours === 1 ? '' : 's'} · logged by you`,
    date: e.date,
  };
}

function allItems(): ActivityItem[] {
  const current = db.programs.flatMap((p) => {
    const part = currentParticipation(p);
    return part ? [volunteerItem(part, p)] : [];
  });
  const left = db.leftParticipations.map((part) => volunteerItem(part, findProgram(part.program.id)));
  const donations = db.donations.filter((d) => d.status === 'successful').map(donationItem);
  return [...current, ...left, ...donations, ...db.externalActivities.map(externalItem)];
}

const isActive = (i: ActivityItem) =>
  i.status === 'ongoing' || i.status === 'upcoming' || (i.status === 'donated' && !!i.program && !ended(i.program));

export function getActivity(tab: ActivityTab, { page = 1, pageSize = 10 }: PageParams = {}): Promise<ActivityPage> {
  return mockRequest(() => {
    const items = allItems();
    const programIds = new Set(items.filter((i) => i.kind === 'volunteer' && i.status !== 'left' && i.status !== 'cancelled').map((i) => i.program!.id));
    const donationsTotal = db.donations.filter((d) => d.status === 'successful').reduce((sum, d) => sum + d.amount.amount, 0);
    const list = items
      .filter((i) => (tab === 'active' ? isActive(i) : !isActive(i)))
      // Active: soonest start first; History: most recent first.
      .sort((a, b) =>
        tab === 'active'
          ? new Date(a.program?.startDate ?? a.date).getTime() - new Date(b.program?.startDate ?? b.date).getTime()
          : new Date(b.date).getTime() - new Date(a.date).getTime(),
      );
    return {
      items: list.slice((page - 1) * pageSize, page * pageSize),
      page,
      pageSize,
      totalCount: list.length,
      hasNextPage: page * pageSize < list.length,
      totals: { programsCount: programIds.size, donationsTotal: { amount: donationsTotal, currency: 'NGN' } },
    };
  });
}

export function getActivityDetails(id: ID): Promise<ActivityDetails> {
  return mockRequest(() => {
    const external = db.externalActivities.find((e) => e.id === id);
    if (external) return { ...externalItem(external), program: undefined, externalActivity: external };
    const donation = db.donations.find((d) => d.id === id && d.status === 'successful');
    if (donation) {
      const program = donation.program && findProgram(donation.program.id);
      return { ...donationItem(donation), program, donation };
    }
    const left = db.leftParticipations.find((x) => x.id === id);
    const program = left ? findProgram(left.program.id) : db.programs.find((p) => p.myParticipation?.id === id);
    const participation = left ?? (program && currentParticipation(program));
    if (!program || !participation) throw new ApiError('This activity no longer exists.', 404, 'not_found');
    return { ...volunteerItem(participation, program), program, participation };
  });
}

/** A donation receipt (only my own successful donations). */
export function getReceipt(donationId: ID): Promise<Donation> {
  return mockRequest(() => {
    const d = db.donations.find((x) => x.id === donationId && x.status === 'successful');
    if (!d) throw new ApiError('Receipt not found', 404, 'not_found');
    return d;
  });
}

// ---------- Ratings (decision 15) ----------

function myRating(p: Program): MyRating {
  const m = p.myParticipation;
  const completed = m && (m.status === 'completed' || (m.status === 'approved' && p.status === 'completed'));
  if (!m || !completed) return { canRate: false, reason: 'Only volunteers who completed this program can rate it.' };
  const rating = db.participationRecords[m.id]?.rating;
  if (!rating) return { canRate: true };
  const editableUntil = new Date(new Date(rating.createdAt).getTime() + RATING_EDIT_DAYS * DAY).toISOString();
  return { canRate: new Date(editableUntil) > new Date(), rating, editableUntil, reason: 'Ratings can be changed for 14 days.' };
}

export const getMyRating = (programId: ID): Promise<MyRating> => mockRequest(() => myRating(findProgram(programId)));

export function rateProgram(programId: ID, { stars, comment }: RateProgramRequest): Promise<MyRating> {
  return mockRequest(() => {
    const p = findProgram(programId);
    const current = myRating(p);
    if (!current.canRate) {
      throw current.rating
        ? new ApiError('Ratings can only be changed for 14 days.', 409, 'rating_locked')
        : new ApiError(current.reason ?? 'You can’t rate this program.', 403, 'not_completed');
    }
    // Update the program's (and so the organization's) rating: a weighted total, not an average of averages.
    const total = (p.averageRating ?? 0) * p.ratingsCount;
    const previous = current.rating?.stars ?? 0;
    const count = p.ratingsCount + (current.rating ? 0 : 1);
    p.ratingsCount = count;
    p.averageRating = (total - previous + stars) / count;

    const id = p.myParticipation!.id;
    db.participationRecords[id] = {
      ...db.participationRecords[id],
      // Editing keeps the original date, so the 14-day window doesn't restart.
      rating: { stars, comment: comment?.trim() || undefined, createdAt: current.rating?.createdAt ?? new Date().toISOString() },
    };
    return myRating(p);
  });
}

// ---------- Volunteering logged by the user (decision 33) ----------

export const MAX_HOURS_PER_ENTRY = 24;

export async function logExternalActivity(r: CreateExternalActivityRequest): Promise<ExternalActivity> {
  const causes = await getInterests();
  return mockRequest(() => {
    if (!(r.hours >= 0.5 && r.hours <= MAX_HOURS_PER_ENTRY)) throw new ApiError(`Hours must be between 0.5 and ${MAX_HOURS_PER_ENTRY}.`, 422, 'invalid_hours');
    if (new Date(r.date) > new Date()) throw new ApiError('The date can’t be in the future.', 422, 'date_in_future');
    const entry: ExternalActivity = {
      id: newId('ext'),
      title: r.title.trim(),
      organizationName: r.organizationName.trim(),
      date: r.date,
      hours: r.hours,
      cause: causes.find((c) => c.id === r.causeId),
      description: r.description?.trim() || undefined,
      createdAt: new Date().toISOString(),
    };
    db.externalActivities.unshift(entry);
    return entry;
  });
}

export const deleteExternalActivity = (id: ID): Promise<void> =>
  mockRequest(() => {
    db.externalActivities = db.externalActivities.filter((e) => e.id !== id);
  });
