/**
 * The seam between the app and the backend.
 *
 * For now every service resolves mock data through `mockRequest`, which waits a little
 * and can simulate failures. When the ASP.NET Core API is ready, only the services
 * change (to call `fetch` with the access token); screens and TanStack Query hooks stay the same.
 */
import { ApiError } from '@/types';

const MOCK_LATENCY_MS = { min: 400, max: 900 };

/** Flip to a value like 0.2 during development to exercise error states. */
let mockFailureRate = 0;
export const setMockFailureRate = (rate: number) => {
  mockFailureRate = rate;
};

export const clone = <T,>(v: T): T => (v === undefined ? v : JSON.parse(JSON.stringify(v)));

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** `extraDelayMs` simulates slower steps (e.g. coming back from a payment page). */
export async function mockRequest<T>(produce: () => T | Promise<T>, extraDelayMs = 0): Promise<T> {
  const { min, max } = MOCK_LATENCY_MS;
  await sleep(min + Math.random() * (max - min) + extraDelayMs);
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
