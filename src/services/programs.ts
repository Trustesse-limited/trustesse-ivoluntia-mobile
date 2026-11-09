import { mockPrograms } from '@/mocks/data';
import { ApiError, type ID, type Paginated, type PageParams, type Program, type ProgramFilters } from '@/types';
import { clone, mockRequest } from './client';

// In-memory copy so favourites/joins persist for the session.
const db = { programs: clone(mockPrograms) };

/** GET /api/programs?page=&pageSize=&search=&... */
export function getPrograms(
  filters: ProgramFilters = {},
  { page = 1, pageSize = 10 }: PageParams = {},
): Promise<Paginated<Program>> {
  return mockRequest(() => {
    const q = filters.search?.trim().toLowerCase();
    let items = db.programs.filter(
      (p) =>
        (!q || p.title.toLowerCase().includes(q) || p.organization.name.toLowerCase().includes(q)) &&
        (!filters.location || p.location.state === filters.location || p.location.city === filters.location) &&
        (!filters.organizationIds?.length || filters.organizationIds.includes(p.organization.id)) &&
        (!filters.interestIds?.length || p.interests.some((i) => filters.interestIds!.includes(i.id))),
    );
    const totalCount = items.length;
    items = items.slice((page - 1) * pageSize, page * pageSize);
    return { items, page, pageSize, totalCount, hasNextPage: page * pageSize < totalCount };
  });
}

/** GET /api/programs/{id} */
export function getProgram(id: ID): Promise<Program> {
  return mockRequest(() => {
    const p = db.programs.find((x) => x.id === id);
    if (!p) throw new ApiError('Program not found', 404, 'not_found');
    return p;
  });
}

/** PUT|DELETE /api/me/favourites/{programId} */
export function setFavourite(id: ID, favourite: boolean): Promise<void> {
  return mockRequest(() => {
    const p = db.programs.find((x) => x.id === id);
    if (p) p.isFavourite = favourite;
  });
}
