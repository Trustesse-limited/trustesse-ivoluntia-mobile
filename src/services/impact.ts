/**
 * My Impact, badges and certificates (Flow 10, mocked; decision 20). Planned endpoints:
 *   GET /api/me/impact                    → ImpactStats
 *   GET /api/me/impact/history?page=      → Paginated<ImpactHistoryItem>
 *   GET /api/me/badges                    → Badge[] (earned first, then locked with progress)
 *   GET /api/me/certificates              → Certificate[] (newest first)
 *   GET /api/me/certificates/{id}         → Certificate (downloadUrl = PDF)
 */
import { mockBadges, mockCertificates, mockImpactHistory, mockImpactStats } from '@/mocks/account';
import { ApiError, type Badge, type Certificate, type ID, type ImpactHistoryItem, type ImpactStats } from '@/types';
import { mockRequest } from './client';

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
