import { useMutation, useQueryClient, type InfiniteData } from '@tanstack/react-query';
import { setFavourite } from '@/services';
import type { Paginated, Program } from '@/types';

type ProgramPages = InfiniteData<Paginated<Program>>;

/**
 * Toggles a program's favourite heart with an optimistic update:
 * the heart flips instantly in every cached program list, the request runs in the
 * background, and the change is rolled back if it fails.
 */
export function useToggleFavourite() {
  const qc = useQueryClient();

  const patchLists = (id: string, isFavourite: boolean) =>
    qc.setQueriesData<ProgramPages>({ queryKey: ['programs'] }, (data) =>
      data?.pages
        ? { ...data, pages: data.pages.map((pg) => ({ ...pg, items: pg.items.map((p) => (p.id === id ? { ...p, isFavourite } : p)) })) }
        : data,
    );

  return useMutation({
    mutationFn: ({ id, favourite }: { id: string; favourite: boolean }) => setFavourite(id, favourite),
    onMutate: async ({ id, favourite }) => {
      await qc.cancelQueries({ queryKey: ['programs'] });
      patchLists(id, favourite);
      qc.setQueryData<Program>(['program', id], (p) => (p ? { ...p, isFavourite: favourite } : p));
    },
    onError: (_e, { id, favourite }) => {
      patchLists(id, !favourite);
      qc.setQueryData<Program>(['program', id], (p) => (p ? { ...p, isFavourite: !favourite } : p));
    },
    onSettled: (_d, _e, { id }) => {
      qc.invalidateQueries({ queryKey: ['program', id] });
      qc.invalidateQueries({ queryKey: ['programs', 'mine'] }); // My Programs → Favourites
    },
  });
}
