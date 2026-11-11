/**
 * Organizations (mocked). Planned endpoints:
 *   GET  /api/organizations/{id}                          → Organization (with achievements, programsCount)
 *   GET  /api/organizations/{id}/programs?page=&pageSize= → Paginated<Program> (ongoing first, completed last)
 *   POST /api/organizations/{id}/reports   { reason, details? } → 201
 *        409 already_reported (one open report per volunteer per organization)
 * Reports are reviewed by the iVoluntia team on the web, not by the organization.
 */
import { mockOrganizations } from '@/mocks/data';
import { ApiError, type ID, type Organization, type Paginated, type PageParams, type Program, type ReportOrganizationRequest } from '@/types';
import { mockRequest } from './client';
import { db } from './mockDb';

/** Organizations I've already reported (mock). */
const reported = new Set<ID>();

function findOrganization(id: ID): Organization {
  const o = mockOrganizations.find((x) => x.id === id);
  if (!o) throw new ApiError('Organization not found', 404, 'not_found');
  return o;
}

/**
 * The organization's rating is every rating of every one of its programs combined
 * (weighted by how many ratings each program has), not an average of averages.
 */
export function getOrganization(id: ID): Promise<Organization> {
  return mockRequest(() => {
    const programs = db.programs.filter((p) => p.organization.id === id);
    const ratingsCount = programs.reduce((n, p) => n + p.ratingsCount, 0);
    const total = programs.reduce((sum, p) => sum + (p.averageRating ?? 0) * p.ratingsCount, 0);
    return {
      ...findOrganization(id),
      programsCount: programs.length,
      ratingsCount,
      averageRating: ratingsCount ? Math.round((total / ratingsCount) * 10) / 10 : undefined,
    };
  });
}

const rank: Record<Program['status'], number> = { active: 0, upcoming: 1, completed: 2, cancelled: 3 };

export function getOrganizationPrograms(id: ID, { page = 1, pageSize = 10 }: PageParams = {}): Promise<Paginated<Program>> {
  return mockRequest(() => {
    findOrganization(id);
    const all = db.programs
      .filter((p) => p.organization.id === id)
      .sort((a, b) => rank[a.status] - rank[b.status] || new Date(a.startDate).getTime() - new Date(b.startDate).getTime());
    const items = all.slice((page - 1) * pageSize, page * pageSize);
    return { items, page, pageSize, totalCount: all.length, hasNextPage: page * pageSize < all.length };
  });
}

export function reportOrganization(id: ID, { reason, details }: ReportOrganizationRequest): Promise<void> {
  return mockRequest(() => {
    findOrganization(id);
    if (reason === 'other' && !details?.trim()) throw new ApiError('Please describe what happened.', 422, 'validation_failed');
    if (reported.has(id)) throw new ApiError('You’ve already reported this organization. Our team is reviewing it.', 409, 'already_reported');
    reported.add(id);
  });
}
