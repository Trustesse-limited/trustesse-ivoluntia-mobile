/**
 * Reference data used by forms (mocked). Planned endpoints:
 *   GET /api/lookups/countries
 *   GET /api/lookups/countries/{code}/states
 *   GET /api/lookups/countries/{code}/states/{state}/cities
 *   GET /api/lookups/interests
 *   GET /api/lookups/skills
 */
import { mockInterests, mockSkills } from '@/mocks/data';
import { mockCountries } from '@/mocks/locations';
import type { Interest, Skill } from '@/types';
import { mockRequest } from './client';

export interface Country {
  code: string;
  name: string;
  dialCode: string;
}

export function getCountries(): Promise<Country[]> {
  return mockRequest(() => mockCountries.map(({ code, name, dialCode }) => ({ code, name, dialCode })));
}

export function getStates(countryCode: string): Promise<string[]> {
  return mockRequest(() => Object.keys(mockCountries.find((c) => c.code === countryCode)?.states ?? {}));
}

export function getCities(countryCode: string, state: string): Promise<string[]> {
  return mockRequest(() => mockCountries.find((c) => c.code === countryCode)?.states[state] ?? []);
}

export function getInterests(): Promise<Interest[]> {
  return mockRequest(() => mockInterests);
}

export function getSkills(): Promise<Skill[]> {
  return mockRequest(() => mockSkills);
}
