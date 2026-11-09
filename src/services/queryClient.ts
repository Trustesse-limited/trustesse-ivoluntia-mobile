import { QueryClient } from '@tanstack/react-query';

/**
 * One QueryClient for the whole app (like a root-level Angular service).
 * TanStack Query caches server data by key, handles loading/error state and refetching.
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000, // data counts as fresh for 1 min, so going back doesn't refetch
      retry: 1,
      refetchOnWindowFocus: false, // "window focus" means nothing on native
    },
  },
});

/** Central query keys. Keeping them in one place avoids typos when invalidating. */
export const queryKeys = {
  programs: (filters?: object) => ['programs', filters ?? {}] as const,
  program: (id: string) => ['program', id] as const,
  me: ['me'] as const,
};
