/**
 * Growing the network (decision 33, mocked). Planned endpoints:
 *   GET    /api/me/program-alerts                 → ProgramAlert[]
 *   POST   /api/me/program-alerts  { state?, interestIds }  → ProgramAlert
 *          409 alert_exists (same place + causes) · 422 too_many_alerts (max 10)
 *   DELETE /api/me/program-alerts/{id}            → 204
 *   POST   /api/organization-suggestions  { name, contactName?, email?, phone?, city?, note? }
 *          → { inviteUrl }  (a sign-up link for the organization, credited to the volunteer)
 *          422 contact_required (email or phone)
 *
 * When a matching program is published, the server sends a `program_match` notification
 * (push + in-app) to everyone with a matching alert.
 */
import { getInterests } from './lookups';
import { ApiError, type CreateProgramAlertRequest, type ID, type ProgramAlert, type SuggestOrganizationRequest } from '@/types';
import { mockRequest, WEB_BASE_URL } from './client';
import { db, newId } from './mockDb';

export const MAX_ALERTS = 10;

export const getProgramAlerts = (): Promise<ProgramAlert[]> => mockRequest(() => db.programAlerts);

export async function createProgramAlert({ state, interestIds }: CreateProgramAlertRequest): Promise<ProgramAlert> {
  const all = await getInterests();
  return mockRequest(() => {
    if (db.programAlerts.length >= MAX_ALERTS) throw new ApiError(`You can have up to ${MAX_ALERTS} alerts.`, 422, 'too_many_alerts');
    const key = (s: string | undefined, ids: string[]) => `${s ?? ''}|${[...ids].sort().join(',')}`;
    if (db.programAlerts.some((a) => key(a.state, a.interests.map((i) => i.id)) === key(state, interestIds))) {
      throw new ApiError('You already have this alert.', 409, 'alert_exists');
    }
    const alert: ProgramAlert = { id: newId('alert'), state, interests: all.filter((i) => interestIds.includes(i.id)), createdAt: new Date().toISOString() };
    db.programAlerts.unshift(alert);
    return alert;
  });
}

export const deleteProgramAlert = (id: ID): Promise<void> =>
  mockRequest(() => {
    db.programAlerts = db.programAlerts.filter((a) => a.id !== id);
  });

export function suggestOrganization(r: SuggestOrganizationRequest): Promise<{ inviteUrl: string }> {
  return mockRequest(() => {
    if (!r.email?.trim() && !r.phone?.trim()) throw new ApiError('Add an email or phone number so we can reach them.', 422, 'contact_required');
    return { inviteUrl: `${WEB_BASE_URL}/organizations/join?ref=${newId('ref')}` };
  });
}
