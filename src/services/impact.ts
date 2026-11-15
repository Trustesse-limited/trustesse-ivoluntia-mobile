/**
 * My Impact, badges and certificates (Flow 10, mocked; decision 20). Planned endpoints:
 *   GET /api/me/impact                    → ImpactStats
 *   GET /api/me/impact/history?page=      → Paginated<ImpactHistoryItem>
 *   GET /api/me/badges                    → Badge[] (earned first, then locked with progress)
 *   GET /api/me/certificates              → Certificate[] (newest first)
 *   GET /api/me/certificates/{id}         → Certificate (downloadUrl = PDF)
 *   GET /api/me/volunteer-profile         → VolunteerProfile (decision 33)
 *   GET /api/volunteers/{id}/profile      → the public version (web page / LinkedIn), only when
 *        profileVisibility = public (404 otherwise); never shows email, phone or exact address
 */
import { mockBadges, mockCertificates, mockImpactHistory, mockImpactStats } from '@/mocks/account';
import { ApiError, type Badge, type Certificate, type ID, type ImpactHistoryItem, type ImpactStats, type User, type VolunteerProfile } from '@/types';
import { mockRequest } from './client';
import { db } from './mockDb';

export const getMyImpact = (): Promise<ImpactStats> => mockRequest(() => mockImpactStats);

export const getImpactHistory = (): Promise<ImpactHistoryItem[]> => mockRequest(() => mockImpactHistory);

export const getMyBadges = (): Promise<Badge[]> =>
  mockRequest(() => [...mockBadges].sort((a, b) => Number(!!b.earnedAt) - Number(!!a.earnedAt)));

export const getMyCertificates = (): Promise<Certificate[]> => mockRequest(() => mockCertificates);

export function getCertificate(id: ID): Promise<Certificate> {
  return mockRequest(() => {
    const c = mockCertificates.find((x) => x.id === id);
    if (!c) throw new ApiError('Certificate not found', 404, 'not_found');
    return c;
  });
}

/** "My Volunteer Profile": verified experience (certificates) + what I logged myself. */
export function getVolunteerProfile(user: User): Promise<VolunteerProfile> {
  return mockRequest(() => {
    const { id, firstName, lastName, avatarUrl, bio, location, skills, interests } = user;
    const selfReported = [...db.externalActivities].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    return {
      user: { id, firstName, lastName, avatarUrl, bio, location, skills, interests },
      visibility: db.privacy.profileVisibility,
      verifiedHours: mockImpactStats.hoursTotal,
      selfReportedHours: selfReported.reduce((sum, e) => sum + e.hours, 0),
      programsCompleted: mockCertificates.length,
      topVolunteer: mockImpactStats.topVolunteer,
      badges: mockBadges.filter((b) => b.earnedAt),
      experience: mockCertificates.map((c) => ({ program: c.program, hours: c.hours, completedAt: c.issuedAt, topVolunteer: c.program.id === 'prg-books' })),
      selfReported,
    };
  });
}
