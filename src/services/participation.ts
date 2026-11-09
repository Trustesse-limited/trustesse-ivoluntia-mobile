/**
 * Joining and leaving programs (mocked). Planned endpoints:
 *   POST /api/programs/{id}/participations        { qualificationIds }  → Program (with myParticipation)
 *        409 already_joined · 422 qualifications_missing · 409 program_ended
 *   POST /api/participations/{id}/withdraw        { reason, details? }  → Program
 *   GET  /api/programs/{id}/volunteers?search=&page=&pageSize=
 *
 * Meetings (requiresMeeting) are created and scheduled by the admin on the web; the API
 * returns them on `myParticipation.meeting`.
 */
import { ApiError, type ID, type JoinProgramRequest, type Paginated, type PageParams, type Program, type Volunteer, type WithdrawRequest } from '@/types';
import { mockRequest } from './client';
import { db, findProgram, newId } from './mockDb';

const isActive = (p: Program) => p.myParticipation?.status === 'pending' || p.myParticipation?.status === 'approved';

export function joinProgram(programId: ID, { qualificationIds }: JoinProgramRequest): Promise<Program> {
  return mockRequest(() => {
    const p = findProgram(programId);
    if (isActive(p)) throw new ApiError('You have already joined this program.', 409, 'already_joined');
    if (p.status === 'completed' || p.status === 'cancelled') throw new ApiError('This program has ended.', 409, 'program_ended');

    const provided = db.qualifications.filter((q) => qualificationIds.includes(q.id)).map((q) => q.type.id);
    const missing = p.requiredQualifications.filter((t) => !provided.includes(t.id));
    if (missing.length) {
      throw new ApiError(`Please provide: ${missing.map((m) => m.name).join(', ')}.`, 422, 'qualifications_missing');
    }

    const approved = p.joinPolicy === 'open';
    p.myParticipation = {
      id: newId('part'),
      status: approved ? 'approved' : 'pending',
      meeting: p.requiresMeeting ? { status: 'awaiting_schedule' } : undefined,
    };
    if (approved) p.participantsCount += 1;
    return p;
  });
}

/** Leave a program, or cancel a pending request (reason optional for the latter). */
export function withdraw(programId: ID, request?: WithdrawRequest): Promise<Program> {
  return mockRequest(() => {
    const p = findProgram(programId);
    if (!p.myParticipation || !isActive(p)) throw new ApiError('You are not part of this program.', 409, 'not_joined');
    if (p.myParticipation.status === 'approved') p.participantsCount = Math.max(0, p.participantsCount - 1);
    p.myParticipation = undefined; // back to "Join Now"
    void request; // the API stores the reason on the withdrawn participation
    return p;
  });
}

export function getProgramVolunteers(programId: ID, search = '', { page = 1, pageSize = 20 }: PageParams = {}): Promise<Paginated<Volunteer>> {
  return mockRequest(() => {
    const p = findProgram(programId);
    const q = search.trim().toLowerCase();
    // The mock shows the first N volunteers, N = the program's participant count.
    const all = db.volunteers
      .slice(0, Math.min(p.participantsCount, db.volunteers.length))
      .filter((v) => !q || `${v.name} ${v.location}`.toLowerCase().includes(q));
    const items = all.slice((page - 1) * pageSize, page * pageSize);
    return { items, page, pageSize, totalCount: all.length, hasNextPage: page * pageSize < all.length };
  });
}
