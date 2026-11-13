/**
 * Donations (Flow 6, mocked; payments are mocked until the API phase, decision 5). Planned endpoints:
 *   POST /api/donations  { programId?, amount, message?, paymentMethod }  → DonationIntent { donationId, checkoutUrl, reference }
 *        422 amount_too_low (minimum ₦100) · 409 donations_closed (program ended, cancelled or not accepting donations)
 *   GET  /api/donations/{reference}/verify  → Donation (status successful | failed | cancelled)
 *        The server also confirms payments through the provider's webhook; verify is what the app calls on return.
 *   GET  /api/me/donations?page=  (My donations / Activity, Flow 8)
 *
 * Real flow later: open `checkoutUrl` in an in-app browser (expo-web-browser, needs approval),
 * then verify when the browser returns. The mock skips the browser and verifies straight away.
 *
 * Mock rule: an amount of exactly ₦4,040 fails, to try the "payment not completed" path.
 */
import { ApiError, type CreateDonationRequest, type Donation, type DonationIntent } from '@/types';
import { mockRequest } from './client';
import { db, findProgram, newId } from './mockDb';

export const MIN_DONATION = 100;
export const MOCK_FAILING_AMOUNT = 4040;

export function createDonation({ programId, amount, message, paymentMethod }: CreateDonationRequest): Promise<DonationIntent> {
  return mockRequest(() => {
    if (amount.amount < MIN_DONATION) throw new ApiError(`The minimum donation is ₦${MIN_DONATION}.`, 422, 'amount_too_low');
    const program = programId ? findProgram(programId) : undefined;
    if (program && (!program.acceptsDonations || program.status === 'completed' || program.status === 'cancelled')) {
      throw new ApiError('This program is no longer accepting donations.', 409, 'donations_closed');
    }
    const reference = newId('IVL');
    db.donations.unshift({
      id: newId('don'),
      program: program && {
        id: program.id,
        kind: program.kind,
        title: program.title,
        organization: program.organization,
        coverImageUrl: program.coverImageUrl,
        images: program.images,
        isPromoted: program.isPromoted,
        startDate: program.startDate,
        endDate: program.endDate,
        location: program.location,
        status: program.status,
        isFavourite: program.isFavourite,
        unreadUpdatesCount: program.unreadUpdatesCount,
      },
      amount,
      message: message?.trim() || undefined,
      paymentMethod,
      paidWith: 'Card (•••• •••• •••• 4081)', // reported by the payment provider
      status: 'pending',
      reference,
      createdAt: new Date().toISOString(),
    });
    return { donationId: db.donations[0].id, reference, checkoutUrl: `https://checkout.paystack.com/mock/${reference}` };
  });
}

export function verifyDonation(reference: string): Promise<Donation> {
  return mockRequest(() => {
    const d = db.donations.find((x) => x.reference === reference);
    if (!d) throw new ApiError('Donation not found', 404, 'not_found');
    if (d.status === 'pending') {
      d.status = d.amount.amount === MOCK_FAILING_AMOUNT ? 'failed' : 'successful';
      if (d.status === 'successful' && d.program) {
        const p = findProgram(d.program.id);
        p.donationRaised = { amount: (p.donationRaised?.amount ?? 0) + d.amount.amount, currency: 'NGN' };
        if (!p.hasDonated) p.donorsCount += 1; // first gift from me
        p.hasDonated = true;
      }
    }
    return d;
  }, 1500); // a little longer, like coming back from the payment page
}
