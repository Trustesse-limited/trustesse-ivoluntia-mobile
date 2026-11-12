/**
 * Preferences, security and privacy (Flow 9, mocked). Planned endpoints:
 *   GET   /api/me/preferences           → UserPreferences
 *   PATCH /api/me/preferences           (any subset)
 *   GET   /api/me/privacy               → PrivacySettings
 *   PATCH /api/me/privacy               (any subset; enabling 2FA may require an OTP check ❓)
 *   POST  /api/me/password  { currentPassword, newPassword }   400 wrong_password · 422 weak_password
 *   POST  /api/me/data-export           → 202 (a download link is emailed within 48 hours)
 *   DELETE /api/me  { password? }       → 204 (account deleted; tokens revoked)
 *
 * Mock rule: the current password "wrongpass" is rejected.
 */
import { ApiError, type ChangePasswordRequest, type PrivacySettings, type UserPreferences } from '@/types';
import { mockRequest } from './client';
import { db } from './mockDb';

export const getPreferences = (): Promise<UserPreferences> => mockRequest(() => db.preferences);

export function updatePreferences(patch: Partial<UserPreferences>): Promise<UserPreferences> {
  return mockRequest(() => Object.assign(db.preferences, patch));
}

export const getPrivacy = (): Promise<PrivacySettings> => mockRequest(() => db.privacy);

export function updatePrivacy(patch: Partial<PrivacySettings>): Promise<PrivacySettings> {
  return mockRequest(() => Object.assign(db.privacy, patch));
}

export function changePassword({ currentPassword, newPassword }: ChangePasswordRequest): Promise<void> {
  return mockRequest(() => {
    if (currentPassword === 'wrongpass') throw new ApiError('Your current password is incorrect.', 400, 'wrong_password', { currentPassword: 'Incorrect password' });
    if (newPassword === currentPassword) throw new ApiError('Choose a password you haven’t used here before.', 422, 'weak_password', { newPassword: 'Must be different from your current password' });
  });
}

export const requestDataExport = (): Promise<void> => mockRequest(() => undefined);

export const deleteAccount = (): Promise<void> => mockRequest(() => undefined);
