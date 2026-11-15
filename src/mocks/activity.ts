/**
 * Mock data for the Activity tab (Flow 8): what the API stores on participations (impact,
 * rating, certificate), programs I left, and my past donations. Ids match src/mocks/data.ts.
 */
import type { Donation, ExternalActivity, ID, Participation } from '@/types';
import { programSummary } from './account';

const DAY = 24 * 60 * 60 * 1000;
const at = (days: number, hour = 9) => {
  const d = new Date(Date.now() + days * DAY);
  d.setHours(hour, 0, 0, 0);
  return d.toISOString();
};

/** Per-participation fields recorded by the admin on the web (decision 20) or by me (rating). */
export const mockParticipationRecords: Record<ID, Pick<Participation, 'impact' | 'rating' | 'certificateId'>> = {
  // Youth Digital Skills (ongoing): the admin has started recording my impact.
  'part-1': {
    impact: { hours: 12, eventsAttended: 2, eventsTotal: 6, contributions: [], summary: 'Taught 15 students basic coding', topVolunteer: false },
  },
  // Books for Change (completed): not rated yet, certificate issued.
  'part-8': {
    impact: { hours: 40, eventsAttended: 8, eventsTotal: 8, contributions: [], summary: 'Helped 50 students improve in reading', topVolunteer: true },
    certificateId: 'cert-5',
  },
};

/** Programs I left after being approved (they stay in History as "Left"). */
export const mockLeftParticipations: Participation[] = [
  {
    id: 'part-9',
    program: programSummary('prg-trees'),
    status: 'withdrawn',
    role: 'Volunteer',
    requestedAt: at(-20),
    joinedAt: at(-18),
    qualificationIds: [],
    availability: { hours: 4, per: 'week' },
    withdrawnAt: at(-9),
    withdrawReason: 'My schedule changed',
  },
];

/** My earlier successful donations (new ones are added by the donation service). */
export const mockDonations: Donation[] = [
  {
    id: 'don-1',
    program: programSummary('prg-water'),
    amount: { amount: 25_000, currency: 'NGN' },
    paymentMethod: 'paystack',
    paidWith: 'Card (•••• •••• •••• 1234)',
    status: 'successful',
    reference: 'IVL-8Q2K4M',
    createdAt: at(-3, 14),
  },
  {
    id: 'don-2',
    amount: { amount: 5_000, currency: 'NGN' },
    message: 'Keep up the good work!',
    paymentMethod: 'paystack',
    paidWith: 'Bank transfer',
    status: 'successful',
    reference: 'IVL-3J7P1C',
    createdAt: at(-25, 11),
  },
];

/** Volunteering I logged myself (decision 33): shown as "Self-reported", never verified. */
export const mockExternalActivities: ExternalActivity[] = [
  {
    id: 'ext-1',
    title: 'Sunday school teaching',
    organizationName: 'Grace Chapel Youth Church',
    date: at(-30, 10),
    hours: 6,
    description: 'Taught a class of 12 children every Sunday for a month.',
    createdAt: at(-29, 18),
  },
];
