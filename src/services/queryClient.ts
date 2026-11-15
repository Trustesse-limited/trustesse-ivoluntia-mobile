import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query';
import { ApiError } from '@/types';
import { notifySessionExpired } from './session';

/**
 * The session is over: the real client got a 401 and refreshing the token failed too.
 * (Matched on the code: a wrong password on Login is also a 401, but not an expired session.)
 */
const isSessionExpired = (e: Error) => e instanceof ApiError && e.code === 'session_expired';
const onError = (e: Error) => {
  if (isSessionExpired(e)) notifySessionExpired();
};

/** Offline and expired-session errors aren't worth retrying. */
const shouldRetry = (count: number, e: Error) => !isSessionExpired(e) && !(e instanceof ApiError && e.code === 'offline') && count < 1;

/**
 * One QueryClient for the whole app (like a root-level Angular service).
 * TanStack Query caches server data by key, handles loading/error state and refetching.
 */
export const queryClient = new QueryClient({
  queryCache: new QueryCache({ onError }),
  mutationCache: new MutationCache({ onError }),
  defaultOptions: {
    queries: {
      staleTime: 60_000, // data counts as fresh for 1 min, so going back doesn't refetch
      retry: shouldRetry,
      refetchOnWindowFocus: false, // "window focus" means nothing on native
      // Offline: try once and show the error (instead of a skeleton forever); cached data stays
      // on screen, and everything visible refetches when the connection comes back.
      networkMode: 'offlineFirst',
    },
    // Offline: fail straight away with "You're offline" instead of a button spinning until reconnect.
    mutations: { networkMode: 'offlineFirst' },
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
  programAlerts: ['me', 'program-alerts'] as const,
  privacy: ['me', 'privacy'] as const,
  impact: ['me', 'impact'] as const,
  impactHistory: ['me', 'impact', 'history'] as const,
  badges: ['me', 'badges'] as const,
  /** Under 'programs' so logging volunteering (Activity) refreshes it too. */
  volunteerProfile: ['programs', 'volunteer-profile'] as const,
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
