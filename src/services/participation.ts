/**
 * Joining and leaving programs (mocked). Planned endpoints:
 *   POST /api/programs/{id}/participations        { qualificationIds, availability { hours, per }, inviteCode? }  → Program (myParticipation.status = pending)
 *        inviteCode (decision 33): from the organization's invitation link → approved straight away
 *        (if the organization allows it); invalid / expired codes fall back to a normal request
 *        409 already_joined · 422 availability_required · 422 qualifications_missing · 409 program_ended · 409 program_full
 *   POST /api/participations/{id}/withdraw        { reason, details? }  → Program
 *   POST /api/programs/{id}/challenge-proof       multipart { photo, hours, note? } → Program (myParticipation.proof.status = submitted)
 *        Challenges (decision 33) only; 409 not_joined · 409 proof_already_verified · 422 invalid_hours
 *   GET  /api/programs/{id}/volunteers?search=&page=&pageSize=
 *   GET  /api/me/programs?filter=all|approved|waitlist|pending|favourite|rejected&page=&pageSize=
 *        → { items, …paging, counts: { all, approved, waitlist, pending, favourite, rejected } }
 *
 * Meetings (requiresMeeting) are created and scheduled by the admin on the web; the API
 * returns them on `myParticipation.meeting`.
 */
import {
  ApiError,
  type ID,
  type SubmitChallengeProofRequest,
  type JoinProgramRequest,
  type MyProgramsFilter,
  type MyProgramsPage,
  type Paginated, type PageParams, type Program, type Volunteer, type WithdrawRequest } from '@/types';
import { mockRequest } from './client';
import { db, findProgram, newId } from './mockDb';

export const isFull = (p: Program) => p.maxVolunteers != null && p.participantsCount >= p.maxVolunteers;

const isActive = (p: Program) => p.myParticipation?.status === 'pending' || p.myParticipation?.status === 'approved';

export function joinProgram(programId: ID, { qualificationIds, availability, inviteCode }: JoinProgramRequest): Promise<Program> {
  return mockRequest(() => {
    const p = findProgram(programId);
    if (isActive(p)) throw new ApiError('You have already joined this program.', 409, 'already_joined');
    if (p.status === 'completed' || p.status === 'cancelled') throw new ApiError('This program has ended.', 409, 'program_ended');
    if (isFull(p)) throw new ApiError('This program is full.', 409, 'program_full');

    // iVoluntia challenges (decision 33): no hours to offer, no review, approved straight away.
    if (p.isChallenge) {
      p.participantsCount += 1;
      p.myParticipation = { id: newId('part'), status: 'approved', requestedAt: new Date().toISOString(), joinedAt: new Date().toISOString() };
      return p;
    }

    if (!availability || availability.hours < 1) throw new ApiError('Tell the organizer how many hours you can give.', 422, 'availability_required');

    const provided = db.qualifications.filter((q) => qualificationIds.includes(q.id)).map((q) => q.type.id);
    const missing = p.requiredQualifications.filter((t) => !provided.includes(t.id));
    if (missing.length) {
      throw new ApiError(`Please provide: ${missing.map((m) => m.name).join(', ')}.`, 422, 'qualifications_missing');
    }

    // Invited by the organization (decision 33): approved straight away. Mock rule: codes start
    // with "INV-"; an invalid or expired code falls back to a normal request (no error).
    const invited = !!inviteCode?.startsWith('INV-');
    if (invited && p.status !== 'upcoming') p.participantsCount += 1;

    // Every other request is reviewed by the organization's admin (on the web) before approval.
    p.myParticipation = {
      id: newId('part'),
      status: invited ? 'approved' : 'pending',
      joinedAt: invited ? new Date().toISOString() : undefined,
      requestedAt: new Date().toISOString(),
      availability,
      meeting: p.requiresMeeting ? { status: 'awaiting_schedule' } : undefined,
    };
    return p;
  });
}

/** Leave a program, or cancel a pending request (reason optional for the latter). */
export function withdraw(programId: ID, request?: WithdrawRequest): Promise<Program> {
  return mockRequest(() => {
    const p = findProgram(programId);
    if (!p.myParticipation || !isActive(p)) throw new ApiError('You are not part of this program.', 409, 'not_joined');
    const mine = p.myParticipation;
    if (mine.status === 'approved') {
      p.participantsCount = Math.max(0, p.participantsCount - 1);
      // Approved participations stay in Activity → History as "Left" (same id, so an open
      // Activity details screen shows the new state). Cancelled requests just disappear.
      db.leftParticipations.unshift({
        id: mine.id,
        program: { ...p, myParticipation: undefined },
        status: 'withdrawn',
        role: 'Volunteer',
        requestedAt: mine.requestedAt,
        joinedAt: mine.joinedAt,
        qualificationIds: [],
        availability: mine.availability ?? { hours: 0, per: 'week' },
        meeting: mine.meeting,
        withdrawnAt: new Date().toISOString(),
        withdrawReason: request?.details ?? request?.reason,
      });
    }
    p.myParticipation = undefined; // back to "Join Now"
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

const inFilter: Record<MyProgramsFilter, (p: Program) => boolean> = {
  all: (p) => !!p.myParticipation || p.isFavourite,
  // Waiting list = any active request on a program that hasn't started (decision 14).
  approved: (p) => p.myParticipation?.status === 'approved' && p.status !== 'upcoming',
  waitlist: (p) => isActive(p) && p.status === 'upcoming',
  pending: (p) => p.myParticipation?.status === 'pending' && p.status !== 'upcoming',
  favourite: (p) => p.isFavourite,
  rejected: (p) => p.myParticipation?.status === 'rejected',
};

/** Under review first, then joined, then the rest; soonest first within each. */
const rank = (p: Program) => ({ pending: 0, approved: 1, rejected: 3 } as Record<string, number>)[p.myParticipation?.status ?? ''] ?? 2;

/** More → My Programs: everything I've joined, asked to join, saved or been turned down for. */
export function getMyPrograms(filter: MyProgramsFilter, { page = 1, pageSize = 10 }: PageParams = {}): Promise<MyProgramsPage> {
  return mockRequest(() => {
    const counts = Object.fromEntries(
      (Object.keys(inFilter) as MyProgramsFilter[]).map((f) => [f, db.programs.filter(inFilter[f]).length]),
    ) as MyProgramsPage['counts'];
    const all = db.programs
      .filter(inFilter[filter])
      .sort((a, b) => rank(a) - rank(b) || new Date(a.startDate).getTime() - new Date(b.startDate).getTime());
    const items = all.slice((page - 1) * pageSize, page * pageSize);
    return { items, page, pageSize, totalCount: all.length, hasNextPage: page * pageSize < all.length, counts };
  });
}

/** iVoluntia challenges: the photo proving it was done. The iVoluntia team verifies it on the web. */
export function submitChallengeProof(programId: ID, { photoUri, hours, note }: SubmitChallengeProofRequest): Promise<Program> {
  return mockRequest(() => {
    const p = findProgram(programId);
    const mine = p.myParticipation;
    if (!p.isChallenge || !mine || mine.status !== 'approved') throw new ApiError('Join the challenge first.', 409, 'not_joined');
    if (mine.proof?.status === 'verified') throw new ApiError('Your proof has already been accepted.', 409, 'proof_already_verified');
    if (!(hours >= 0.5 && hours <= 24)) throw new ApiError('Hours must be between 0.5 and 24.', 422, 'invalid_hours');
    mine.proof = { status: 'submitted', photoUrl: photoUri, hours, note: note?.trim() || undefined, submittedAt: new Date().toISOString() };
    return p;
  }, 600); // uploading the photo
}
