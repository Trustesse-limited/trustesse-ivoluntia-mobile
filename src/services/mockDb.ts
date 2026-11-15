/**
 * In-memory "database" shared by the mock services, so a join made in one service shows up
 * in another (program details, activity, ...). It resets when the app reloads.
 * Deleted when the real API arrives.
 */
import { mockNotifications, mockPreferences, mockPrivacy } from '@/mocks/account';
import { mockDonations, mockExternalActivities, mockLeftParticipations, mockParticipationRecords } from '@/mocks/activity';
import { mockProgramContent, mockPrograms, mockQualifications, mockVolunteers } from '@/mocks/data';
import { ApiError, type Donation, type ID, type ProgramAlert } from '@/types';
import { clone } from './client';

export const db = {
  programs: clone(mockPrograms),
  qualifications: clone(mockQualifications),
  volunteers: clone(mockVolunteers),
  notifications: clone(mockNotifications),
  preferences: clone(mockPreferences),
  privacy: clone(mockPrivacy),
  /** My donations, newest first (Activity tab shows the successful ones). */
  donations: clone(mockDonations) as Donation[],
  /** Impact, rating and certificate per participation id (current participations live on program.myParticipation). */
  participationRecords: clone(mockParticipationRecords),
  /** Volunteering logged by the user (decision 33). */
  externalActivities: clone(mockExternalActivities),
  /** "Notify me" alerts (decision 33). */
  programAlerts: [] as ProgramAlert[],
  /** Approved participations I left (Activity → History "Left"). */
  leftParticipations: clone(mockLeftParticipations),
  /** Updates / events / resources per program id. */
  content: Object.fromEntries(mockPrograms.map((p) => [p.id, clone(mockProgramContent(p))])),
};

export function findProgram(id: ID) {
  const p = db.programs.find((x) => x.id === id);
  if (!p) throw new ApiError('Program not found', 404, 'not_found');
  return p;
}

export const newId = (prefix: string) => `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
