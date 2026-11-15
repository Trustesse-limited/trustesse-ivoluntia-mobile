import type { ActivityItem, Availability, ID, Location, Money, PaymentMethod, ProblemCategory, Program, ReportReason, User, WithdrawReason } from './models';

/** Standard paginated list envelope (mirrors the planned ASP.NET Core response). */
export interface Paginated<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalCount: number;
  hasNextPage: boolean;
}

/** My Programs filter (More → My Programs). */
export type MyProgramsFilter = 'all' | 'approved' | 'waitlist' | 'pending' | 'favourite' | 'rejected';

/** A page of My Programs, plus how many programs each filter has (for the chip labels). */
export interface MyProgramsPage extends Paginated<Program> {
  counts: Record<MyProgramsFilter, number>;
}

export interface ReportOrganizationRequest {
  reason: ReportReason;
  details?: string;
}

/** Make a donation (Flow 6). No `programId` = a donation to iVoluntia itself. */
export interface CreateDonationRequest {
  programId?: ID;
  amount: Money;
  message?: string;
  paymentMethod: PaymentMethod;
}

export interface PageParams {
  page?: number;
  pageSize?: number;
}

/** Error shape thrown by the services layer (maps to RFC 7807 ProblemDetails on the API). */
export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly code?: string,
    public readonly fieldErrors?: Record<string, string>,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

// ---------- Auth ----------

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresAt: string; // ISO date
}

export interface AuthSession {
  user: User;
  tokens: AuthTokens;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface SignUpRequest {
  email: string;
  password: string;
  acceptTerms: boolean;
}

export type OtpChannel = 'email' | 'phone';

export interface VerifyOtpRequest {
  channel: OtpChannel;
  destination: string;
  code: string;
}

export interface ResetPasswordRequest {
  resetToken: string;
  newPassword: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

export type SocialProvider = 'google' | 'apple';

// ---------- More / account (Flow 9) ----------

/** Edit Profile (Figma 4339:1130). Email is read-only here (changing it needs verification). */
export interface UpdateProfileRequest {
  firstName: string;
  lastName: string;
  phone?: string;
  location?: Location;
  bio?: string;
  /** Local file URI of a new photo; becomes a multipart upload on the real API. */
  avatarUri?: string;
  interestIds: ID[];
  skillIds: ID[];
}

export interface SupportMessageRequest {
  subject: string;
  message: string;
}

export interface ReportProblemRequest {
  category: ProblemCategory;
  description: string;
}

// ---------- Onboarding payloads ----------

export interface BioDataRequest {
  firstName: string;
  lastName: string;
  gender?: User['gender'];
  dateOfBirth?: string;
  phone?: string;
}

export interface ProfileSetupRequest {
  avatarUri?: string; // local file URI; becomes multipart upload later
  bio?: string;
}

export interface TagSelection {
  ids: ID[];
}

// ---------- Participation & qualifications ----------

export interface JoinProgramRequest {
  qualificationIds: ID[];
  /** Hours the volunteer can give (decision 25). */
  availability?: Availability;
  /** From an organization's invitation link (decision 33): approved straight away when valid. */
  inviteCode?: string;
}

export interface WithdrawRequest {
  reason: WithdrawReason;
  details?: string;
}

/** A file picked on the device, before upload (multipart/form-data on the real API). */
export interface LocalFile {
  uri: string;
  name: string;
  mimeType: string;
  sizeBytes: number;
}

export interface UploadQualificationRequest {
  typeId: ID;
  title?: string;
  file: LocalFile;
}

// ---------- Activity (Flow 8) ----------

export type ActivityTab = 'active' | 'history';

export interface ActivityPage extends Paginated<ActivityItem> {
  /** Header tiles: programs volunteered in (ongoing, upcoming, completed) and money given. */
  totals: { programsCount: number; donationsTotal: Money };
}

export interface RateProgramRequest {
  stars: 1 | 2 | 3 | 4 | 5;
  comment?: string;
}

// ---------- Growth (decision 33) ----------

export interface CreateProgramAlertRequest {
  state?: string;
  interestIds: ID[];
}

/** "Invite an NGO": a volunteer suggests an organization; the iVoluntia team follows up. */
export interface SuggestOrganizationRequest {
  name: string;
  contactName?: string;
  email?: string;
  phone?: string;
  city?: string;
  note?: string;
}

export interface CreateExternalActivityRequest {
  title: string;
  organizationName: string;
  date: string;
  hours: number;
  causeId?: string;
  description?: string;
}

export interface SubmitChallengeProofRequest {
  /** Local photo; uploaded as multipart in the real API. */
  photoUri: string;
  hours: number;
  note?: string;
}
