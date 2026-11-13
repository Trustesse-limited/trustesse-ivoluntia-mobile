/**
 * The seam between the app and the backend.
 *
 * For now every service resolves mock data through `mockRequest`, which waits a little
 * and can simulate failures. When the ASP.NET Core API is ready, only the services
 * change (to call `fetch` with the access token); screens and TanStack Query hooks stay the same.
 */
import { onlineManager } from '@tanstack/react-query';
import { ApiError } from '@/types';

const MOCK_LATENCY_MS = { min: 400, max: 900 };

/** Flip to a value like 0.2 during development to exercise error states. */
let mockFailureRate = 0;
export const setMockFailureRate = (rate: number) => {
  mockFailureRate = rate;
};
export const getMockFailureRate = () => mockFailureRate;

export const clone = <T,>(v: T): T => (v === undefined ? v : JSON.parse(JSON.stringify(v)));

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** DEV: the next request answers 401, like an expired session (More → Developer tools). */
let expireNextRequest = false;
export const expireSessionOnNextRequest = () => {
  expireNextRequest = true;
};

/** What the real client will throw when `fetch` can't reach the server. */
export const offlineError = () => new ApiError('You’re offline. Check your connection and try again.', 0, 'offline');

/**
 * What the real client will throw when the access token has expired and refreshing it
 * failed too. The query client signs the user out on any 401 (see queryClient.ts).
 */
export const sessionExpiredError = () => new ApiError('Your session has expired. Please log in again.', 401, 'session_expired');

/** `extraDelayMs` simulates slower steps (e.g. coming back from a payment page). */
export async function mockRequest<T>(produce: () => T | Promise<T>, extraDelayMs = 0): Promise<T> {
  if (!onlineManager.isOnline()) {
    await sleep(300);
    throw offlineError();
  }
  const { min, max } = MOCK_LATENCY_MS;
  await sleep(min + Math.random() * (max - min) + extraDelayMs);
  if (expireNextRequest) {
    expireNextRequest = false;
    throw sessionExpiredError();
  }
  if (Math.random() < mockFailureRate) {
    throw new ApiError('Something went wrong. Please try again.', 500, 'mock_failure');
  }
  // A deep copy so callers can't mutate the in-memory "database" by accident.
  return clone(await produce());
}

/** Placeholder for the real API base URL (read from app config later). */
export const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? 'https://api.ivoluntia.com';

/**
 * Public website (shared links, program pages with LinkedIn previews). Placeholder until
 * the real domain is confirmed; set EXPO_PUBLIC_WEB_URL to override.
 */
export const WEB_BASE_URL = process.env.EXPO_PUBLIC_WEB_URL ?? 'https://ivoluntia.com';
