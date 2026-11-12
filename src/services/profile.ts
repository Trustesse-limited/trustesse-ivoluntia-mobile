/**
 * Current-user profile (mocked). Each onboarding step saves as it goes, so a user who quits
 * halfway keeps their progress. Planned endpoints:
 *   PATCH /api/me                    (bio data, location, bio)
 *   PUT   /api/me/interests          { ids }
 *   PUT   /api/me/skills             { ids }
 *   POST  /api/me/avatar             multipart/form-data (file)
 *   POST  /api/me/onboarding/complete
 *   PUT   /api/me/profile          (Edit Profile: name, phone, location, bio, interests, skills; avatar via /api/me/avatar)
 *
 * The mock merges changes into the user it's given and returns the updated user,
 * which the screen passes to AuthProvider.updateUser().
 */
import { mockInterests, mockSkills } from '@/mocks/data';
import { ApiError, type BioDataRequest, type ID, type Location, type UpdateProfileRequest, type User } from '@/types';
import { mockRequest } from './client';

const completeness = (u: User) => {
  const checks = [
    u.firstName && u.lastName,
    u.gender,
    u.dateOfBirth,
    u.phone,
    u.location?.city,
    u.interests.length > 0,
    u.skills.length > 0,
    u.avatarUrl,
    u.bio,
    u.emailVerified,
  ];
  return Math.round((checks.filter(Boolean).length / checks.length) * 100);
};

const save = (user: User, patch: Partial<User>) =>
  mockRequest(() => {
    const next = { ...user, ...patch };
    return { ...next, profileCompleteness: completeness(next) };
  });

export const saveBioData = (user: User, data: BioDataRequest) => save(user, data);

export const saveLocation = (user: User, location: Location) => save(user, { location });

export const saveInterests = (user: User, ids: ID[]) =>
  save(user, { interests: mockInterests.filter((i) => ids.includes(i.id)) });

export const saveSkills = (user: User, ids: ID[]) => save(user, { skills: mockSkills.filter((s) => ids.includes(s.id)) });

/** In the real API the photo is uploaded as multipart and the server returns its URL. */
export const saveProfileDetails = (user: User, data: { avatarUri?: string; bio?: string }) =>
  save(user, { avatarUrl: data.avatarUri, bio: data.bio?.trim() || undefined });

/** Edit Profile (Flow 9.3): everything except email in one save. */
export const updateProfile = (user: User, r: UpdateProfileRequest) => {
  if (!r.firstName.trim()) return Promise.reject(new ApiError('Please enter your name.', 422, 'validation_failed', { name: 'Please enter your name' }));
  return save(user, {
    firstName: r.firstName.trim(),
    lastName: r.lastName.trim(),
    phone: r.phone?.trim() || undefined,
    location: r.location ?? user.location,
    bio: r.bio?.trim() || undefined,
    avatarUrl: r.avatarUri ?? user.avatarUrl,
    interests: mockInterests.filter((i) => r.interestIds.includes(i.id)),
    skills: mockSkills.filter((s) => r.skillIds.includes(s.id)),
  });
};

/** No account approval: volunteers are active straight away (approval happens per program, when joining). */
export const completeOnboarding = (user: User) => save(user, { onboardingCompleted: true, status: 'active' });
