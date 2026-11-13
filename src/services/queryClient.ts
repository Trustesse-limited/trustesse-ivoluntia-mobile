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
  /** Under 'programs' so join / withdraw / favourite refreshes it too. */
  myPrograms: (filter: string) => ['programs', 'mine', filter] as const,
  /** Under 'programs' so join / withdraw / donate / rate refresh the Activity tab too. */
  activity: (tab: string) => ['programs', 'activity', tab] as const,
  activityDetails: (id: string) => ['programs', 'activity', 'item', id] as const,
  receipt: (id: string) => ['me', 'receipts', id] as const,
  myRating: (programId: string) => ['program', programId, 'my-rating'] as const,
  programUpdates: (id: string) => ['program', id, 'updates'] as const,
  programEvents: (id: string) => ['program', id, 'events'] as const,
  programResources: (id: string) => ['program', id, 'resources'] as const,
  programVolunteers: (id: string, search: string) => ['program', id, 'volunteers', search] as const,
  myQualifications: ['me', 'qualifications'] as const,
  qualificationTypes: ['lookups', 'qualification-types'] as const,
  uploadRules: ['lookups', 'upload-rules'] as const,
  me: ['me'] as const,
  preferences: ['me', 'preferences'] as const,
  privacy: ['me', 'privacy'] as const,
  impact: ['me', 'impact'] as const,
  impactHistory: ['me', 'impact', 'history'] as const,
  badges: ['me', 'badges'] as const,
  certificates: ['me', 'certificates'] as const,
  certificate: (id: string) => ['me', 'certificates', id] as const,
  faqs: ['support', 'faqs'] as const,
  legal: (slug: string) => ['legal', slug] as const,
  organizations: ['organizations'] as const,
  organization: (id: string) => ['organization', id] as const,
  /** Under 'programs' so join / favourite changes refresh it too. */
  organizationPrograms: (id: string, pageSize: number) => ['programs', 'organization', id, pageSize] as const,
  programLocations: ['programs', 'locations'] as const,
  unreadCount: ['notifications', 'unread'] as const,
  notifications: ['notifications', 'list'] as const,
  notification: (id: string) => ['notifications', 'item', id] as const,
  countries: ['lookups', 'countries'] as const,
  states: (country: string) => ['lookups', 'states', country] as const,
  cities: (country: string, state: string) => ['lookups', 'cities', country, state] as const,
  interests: ['lookups', 'interests'] as const,
  skills: ['lookups', 'skills'] as const,
};
