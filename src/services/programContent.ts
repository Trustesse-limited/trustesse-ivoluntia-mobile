/**
 * Program content for joined volunteers: the Updates, Events and Resources tabs (mocked).
 * Planned endpoints (403 `not_participant` unless my participation is approved, or I donated to a donation program):
 *   GET  /api/programs/{id}/updates?page=&pageSize=   → Paginated<ProgramUpdate> (pinned first, then newest)
 *   POST /api/programs/{id}/updates/read              → 204, marks every update read
 *   GET  /api/programs/{id}/events                    → ProgramEvent[] (by start time)
 *   GET  /api/programs/{id}/resources                 → ProgramResource[] (newest first)
 * Organizers create all of these on the web. A new update also sends a push notification.
 */
import { ApiError, type ID, type Program, type ProgramEvent, type ProgramResource, type ProgramUpdate } from '@/types';
import { mockRequest } from './client';
import { db, findProgram } from './mockDb';

/**
 * Who sees Updates / Resources (and Events): approved volunteers (it stays readable after the
 * program ends), and on donation programs, anyone who has donated (decision 26).
 */
export const canSeeProgramContent = (p: Pick<Program, 'myParticipation' | 'kind' | 'hasDonated'>) =>
  p.myParticipation?.status === 'approved' || p.myParticipation?.status === 'completed' || (p.kind === 'donation' && p.hasDonated);

function contentFor(programId: ID) {
  const p = findProgram(programId);
  if (!canSeeProgramContent(p)) throw new ApiError('Only participants and donors can see this.', 403, 'not_participant');
  return { program: p, content: db.content[programId] };
}

const time = (iso: string) => new Date(iso).getTime();

export function getProgramUpdates(programId: ID): Promise<ProgramUpdate[]> {
  return mockRequest(() =>
    [...contentFor(programId).content.updates].sort((a, b) => Number(b.pinned) - Number(a.pinned) || time(b.postedAt) - time(a.postedAt)),
  );
}

export function markUpdatesRead(programId: ID): Promise<void> {
  return mockRequest(() => {
    const { program, content } = contentFor(programId);
    content.updates.forEach((u) => (u.isRead = true));
    program.unreadUpdatesCount = 0;
  });
}

export function getProgramEvents(programId: ID): Promise<ProgramEvent[]> {
  return mockRequest(() => [...contentFor(programId).content.events].sort((a, b) => time(a.startsAt) - time(b.startsAt)));
}

export function getProgramResources(programId: ID): Promise<ProgramResource[]> {
  return mockRequest(() => [...contentFor(programId).content.resources].sort((a, b) => time(b.addedAt) - time(a.addedAt)));
}
