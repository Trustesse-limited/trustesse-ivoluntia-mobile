/**
 * Domain models. They mirror what the ASP.NET Core API will return (camelCase JSON).
 * IDs are strings so they can be GUIDs on the backend.
 * Dates are ISO-8601 strings, as JSON carries them. Format them in the UI.
 */

export type ID = string;
export type ISODate = string;

/** Amounts are in major units (whole naira), as the design shows them. */
export type Money = { amount: number; currency: 'NGN' };

// ---------- Users ----------

export type UserRole = 'volunteer' | 'organization';
export type AccountStatus = 'pending_verification' | 'under_review' | 'active' | 'suspended';
export type Gender = 'male' | 'female' | 'other' | 'prefer_not_to_say';

export interface Location {
  /** ISO 3166-1 alpha-2, e.g. "NG". Used for lookups; `country` is the display name. */
  countryCode?: string;
  country: string;
  state: string;
  city: string;
  address?: string;
}

export interface Tag {
  id: ID;
  name: string;
}
export type Skill = Tag;
export type Interest = Tag;

export interface User {
  id: ID;
  role: UserRole;
  status: AccountStatus;
  email: string;
  emailVerified: boolean;
  phone?: string;
  phoneVerified: boolean;
  firstName: string;
  lastName: string;
  gender?: Gender;
  dateOfBirth?: ISODate;
  avatarUrl?: string;
  bio?: string;
  location?: Location;
  skills: Skill[];
  interests: Interest[];
  /** 0–100, shown on Profile & Identity. */
  profileCompleteness: number;
  onboardingCompleted: boolean;
  createdAt: ISODate;
}

export interface UserPreferences {
  darkMode: boolean;
  emailNotifications: boolean;
  pushNotifications: boolean;
  language: string; // BCP-47, e.g. "en"
  locationPreference: 'nearby' | 'any' | 'remote';
}

export interface PrivacySettings {
  profileVisibility: 'public' | 'volunteers' | 'private';
  twoFactorEnabled: boolean;
}

// ---------- Organizations ----------

export interface Organization {
  id: ID;
  name: string;
  logoUrl?: string;
  type: string; // e.g. "Non-profit/NGO"
  foundedYear?: number;
  location: Location;
  email?: string;
  phone?: string; // also used for the WhatsApp "Chat with organizers" link
  website?: string;
  about?: string;
  causes: Interest[];
  verified: boolean;
}

// ---------- Programs (a.k.a. opportunities) ----------

export type ProgramStatus = 'upcoming' | 'active' | 'completed' | 'cancelled';
export type ProgramKind = 'volunteer' | 'donation';
/** Whether joining is instant or needs organizer approval (the "Request Pending Approval" modal). */
export type JoinPolicy = 'open' | 'approval_required';

export interface Program {
  id: ID;
  kind: ProgramKind;
  title: string;
  organization: Pick<Organization, 'id' | 'name' | 'logoUrl'>;
  coverImageUrl?: string;
  startDate: ISODate;
  endDate: ISODate;
  /** Optional daily schedule, e.g. "9:00 AM - 4:00 PM". */
  schedule?: string;
  location: Location;
  isRemote: boolean;
  status: ProgramStatus;
  joinPolicy: JoinPolicy;
  description: string;
  goals: string[];
  skillsRequired: Skill[];
  interests: Interest[];
  directions?: string;
  preparations?: string[];
  participantsCount: number;
  participantAvatars: string[];
  averageRating?: number; // 0–5
  /** Only for donation programs. */
  donationGoal?: Money;
  donationRaised?: Money;
  /** Per-user fields, resolved for the logged-in volunteer. */
  isFavourite: boolean;
  myParticipation?: Pick<Participation, 'id' | 'status'>;
}

/** Alias so the brief's naming ("Opportunity") also works. */
export type Opportunity = Program;

export type ProgramSummary = Pick<
  Program,
  'id' | 'kind' | 'title' | 'organization' | 'coverImageUrl' | 'startDate' | 'endDate' | 'location' | 'status' | 'isFavourite'
>;

export interface ProgramFilters {
  search?: string;
  date?: 'any' | 'today' | 'tomorrow' | 'this_week' | 'this_month' | { from: ISODate; to: ISODate };
  location?: string; // state or city
  interestIds?: ID[];
  organizationIds?: ID[];
}

// ---------- Participation (a.k.a. application) ----------

export type ParticipationStatus = 'pending' | 'approved' | 'rejected' | 'withdrawn' | 'completed';

export interface Participation {
  id: ID;
  program: ProgramSummary;
  status: ParticipationStatus;
  role: string; // e.g. "Volunteer"
  joinedAt: ISODate;
  withdrawnAt?: ISODate;
  withdrawReason?: string;
  impactSummary?: string; // e.g. "Delivered 200 doses of vaccine"
  rating?: ProgramRating;
  certificateId?: ID;
}
export type Application = Participation;

export interface Volunteer {
  id: ID;
  name: string;
  avatarUrl?: string;
  location: string;
}

export interface ProgramRating {
  stars: 1 | 2 | 3 | 4 | 5;
  comment?: string;
  createdAt: ISODate;
}

// ---------- Donations ----------

export type PaymentMethod = 'paystack' | 'bank_transfer' | 'flutterwave' | 'interswitch';
export type DonationStatus = 'pending' | 'successful' | 'failed' | 'cancelled';

export interface Donation {
  id: ID;
  /** Undefined = a donation to iVoluntia itself. */
  program?: ProgramSummary;
  amount: Money;
  message?: string;
  paymentMethod: PaymentMethod;
  status: DonationStatus;
  reference: string;
  createdAt: ISODate;
}

export interface DonationIntent {
  donationId: ID;
  /** URL of the payment provider's checkout page (e.g. Paystack). */
  checkoutUrl: string;
  reference: string;
}

// ---------- Activity / impact ----------

export type ActivityItem =
  | { type: 'participation'; id: ID; participation: Participation }
  | { type: 'donation'; id: ID; donation: Donation };

export interface ImpactStats {
  programsCount: number;
  donationsTotal: Money;
  certificatesCount: number;
  title?: string; // e.g. "Top Volunteer"
  goals: { label: string; value: string; icon: 'tree' | 'family' | 'vaccine' | string }[];
}

export interface Badge {
  id: ID;
  name: string; // e.g. "Volunteer Star"
  description: string;
  imageUrl?: string;
  earnedAt?: ISODate; // undefined = locked
}

export interface Certificate {
  id: ID;
  program: ProgramSummary;
  issuedAt: ISODate;
  previewUrl?: string;
  downloadUrl?: string;
}

// ---------- Notifications ----------

export type NotificationType =
  | 'badge'
  | 'participation_approved'
  | 'participation_rejected'
  | 'program_update'
  | 'program_reminder'
  | 'donation'
  | 'system';

export interface AppNotification {
  id: ID;
  type: NotificationType;
  title: string;
  body: string;
  read: boolean;
  createdAt: ISODate;
  /** Optional deep link, e.g. "/programs/123". */
  link?: string;
  badge?: Badge;
}

// ---------- Reports & support ----------

export type ReportReason =
  | 'fraud'
  | 'inappropriate_content'
  | 'misleading_information'
  | 'harassment'
  | 'other';

export interface OrganizationReport {
  organizationId: ID;
  reason: ReportReason;
  details?: string;
}

export interface SupportTicket {
  subject: string;
  message: string;
  category?: 'bug' | 'account' | 'payment' | 'other';
}

export interface Faq {
  id: ID;
  question: string;
  answer: string;
}
