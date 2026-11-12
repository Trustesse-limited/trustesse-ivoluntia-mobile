/**
 * Auth service (mocked). Maps 1:1 to the planned ASP.NET Core endpoints:
 *   POST /api/auth/login, /register, /social, /otp/send, /otp/verify,
 *   /password/forgot, /password/reset, /logout
 *
 * Mock rules, for testing failure paths on device:
 *   - OTP code is always MOCK_OTP ("123456").
 *   - fail@ivoluntia.com   → login fails (invalid credentials)
 *   - taken@ivoluntia.com  → sign-up fails (email already registered)
 */
import { mockUser } from '@/mocks/data';
import {
  ApiError,
  type AuthSession,
  type LoginRequest,
  type OtpChannel,
  type ResetPasswordRequest,
  type SignUpRequest,
  type SocialProvider,
  type User,
  type VerifyOtpRequest,
} from '@/types';
import { mockRequest } from './client';

export const MOCK_OTP = '123456';
export const OTP_LENGTH = 6;

const tokens = () => ({
  accessToken: `mock-access-${Date.now()}`,
  refreshToken: `mock-refresh-${Date.now()}`,
  expiresAt: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
});

/** A brand-new account that still needs verification + profile setup (Flow 2). */
const newUser = (email: string): User => ({
  ...mockUser,
  id: `usr-${Date.now()}`,
  email,
  emailVerified: false,
  phone: undefined,
  phoneVerified: false,
  firstName: '',
  lastName: '',
  avatarUrl: undefined,
  bio: undefined,
  location: undefined,
  skills: [],
  interests: [],
  profileCompleteness: 10,
  onboardingCompleted: false,
  status: 'pending_verification',
  createdAt: new Date().toISOString(),
});

/** POST /api/auth/login */
export function login({ email, password }: LoginRequest): Promise<AuthSession> {
  return mockRequest(() => {
    if (email.trim().toLowerCase() === 'fail@ivoluntia.com' || password.length < 8) {
      throw new ApiError('Incorrect email or password.', 401, 'invalid_credentials');
    }
    return { user: { ...mockUser, email: email.trim() }, tokens: tokens() };
  });
}

/** POST /api/auth/register. Creates the account and sends an email OTP. */
export function signUp({ email }: SignUpRequest): Promise<{ email: string }> {
  return mockRequest(() => {
    if (email.trim().toLowerCase() === 'taken@ivoluntia.com') {
      throw new ApiError('An account with this email already exists.', 409, 'email_taken', {
        email: 'This email is already registered. Try logging in.',
      });
    }
    return { email: email.trim() };
  });
}

/**
 * POST /api/auth/social. Google / Apple sign-in (mocked until the API phase).
 *
 * The real API finds or creates the account from the provider's verified email:
 * a brand-new account comes back with onboardingCompleted=false, so the app sends
 * the user through profile setup; an existing account goes straight to Home.
 * The mock uses `intent` to simulate both cases: 'signup' = new account, 'login' = existing.
 */
export function socialLogin(provider: SocialProvider, intent: 'signup' | 'login' = 'login'): Promise<AuthSession> {
  const email = provider === 'google' ? 'abideen@gmail.com' : 'abideen@icloud.com';
  return mockRequest(() => {
    if (intent === 'login') return { user: { ...mockUser, email }, tokens: tokens() };
    // New account: email already verified by Google/Apple; name prefilled from the provider profile.
    const user = newUser(email);
    user.emailVerified = true;
    user.status = 'active';
    user.firstName = 'Abideen';
    user.lastName = 'Ajayi';
    return { user, tokens: tokens() };
  });
}

/** POST /api/auth/otp/send */
export function sendOtp(channel: OtpChannel, destination: string): Promise<{ channel: OtpChannel; destination: string }> {
  return mockRequest(() => ({ channel, destination }));
}

export type OtpPurpose = 'signup' | 'reset';

/**
 * POST /api/auth/otp/verify.
 * For sign-up it returns a session (the account is now verified).
 * For password reset it returns a short-lived reset token.
 */
export function verifyOtp(
  req: VerifyOtpRequest & { purpose: OtpPurpose },
): Promise<{ session?: AuthSession; resetToken?: string }> {
  return mockRequest(() => {
    if (req.code !== MOCK_OTP) {
      throw new ApiError('That code is incorrect or has expired.', 400, 'invalid_otp');
    }
    if (req.purpose === 'reset') return { resetToken: `mock-reset-${Date.now()}` };
    const user = newUser(req.channel === 'email' ? req.destination : 'new.volunteer@ivoluntia.com');
    if (req.channel === 'email') user.emailVerified = true;
    else {
      user.phone = req.destination;
      user.phoneVerified = true;
    }
    user.status = 'active';
    return { session: { user, tokens: tokens() } };
  });
}

/** POST /api/auth/password/forgot. Always succeeds, so we don't reveal which emails exist. */
export function requestPasswordReset(email: string): Promise<{ email: string }> {
  return mockRequest(() => ({ email: email.trim() }));
}

/** POST /api/auth/password/reset */
export function resetPassword({ resetToken, newPassword }: ResetPasswordRequest): Promise<void> {
  return mockRequest(() => {
    if (!resetToken) throw new ApiError('Your reset link has expired. Please start again.', 400, 'invalid_token');
    if (newPassword.length < 8) throw new ApiError('Password must be at least 8 characters.', 400, 'weak_password');
  });
}

/** POST /api/auth/logout */
export function logout(): Promise<void> {
  return mockRequest(() => undefined);
}
