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
export type AccountStatus = 'pending_verification' | 'active' | 'suspended';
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
  /** Headline results, e.g. "200+ Families got clean water". Entered by the admin on the web. */
  achievements: OrganizationAchievement[];
  /** Total programs, for "See all programs (N)". */
  programsCount: number;
  /** All ratings of all its programs combined (decision 15: program ratings = organization rating). */
  averageRating?: number;
  ratingsCount: number;
}

export interface OrganizationAchievement {
  id: ID;
  text: string;
  /** Picks the icon. */
  kind: 'people' | 'volunteers' | 'other';
}

// ---------- Programs (a.k.a. opportunities) ----------

export type ProgramStatus = 'upcoming' | 'active' | 'completed' | 'cancelled';
export type ProgramKind = 'volunteer' | 'donation';

/** A program goal. The organization's admin updates progress on the web; the app only shows it. */
export interface ProgramGoal {
  id: ID;
  title: string;
  /** `closed` = the program ended before this goal was reached (decision 16). Not counted as achieved. */
  status: 'not_started' | 'in_progress' | 'achieved' | 'closed';
  /** Measurable goals only, e.g. target 1000, current 640, unit "vaccines". */
  target?: number;
  current?: number;
  unit?: string;
  achievedAt?: ISODate;
}

/**
 * How a program ended other than on its end date (decision 16):
 * - goals_achieved: every goal was marked achieved, so it completed automatically
 * - ended_early:    the admin completed it before the end date (unmet goals become `closed`)
 * - cancelled:      the admin cancelled it
 * Everyone involved is notified; `reason` is required for ended_early and cancelled.
 */
export interface ProgramClosure {
  kind: 'goals_achieved' | 'ended_early' | 'cancelled';
  reason?: string;
  at: ISODate;
}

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
  description: string;
  goals: ProgramGoal[];
  skillsRequired: Skill[];
  interests: Interest[];
  directions?: string;
  preparations?: string[];
  /** Approved volunteers. */
  participantsCount: number;
  participantAvatars: string[];
  /** Optional limit set by the admin (decision 17). Only approved volunteers count. */
  maxVolunteers?: number;
  closure?: ProgramClosure;
  /** 0–5, from volunteers who completed it (decision 15). Shown once there are MIN_RATINGS. */
  averageRating?: number;
  ratingsCount: number;
  /** Donate button + progress. Always true for donation programs; volunteer programs may also accept donations. */
  acceptsDonations: boolean;
  donationGoal?: Money;
  donationRaised?: Money;
  /** BRD: documents the volunteer must provide when joining (empty = none). */
  requiredQualifications: QualificationTypeRef[];
  /** BRD: a meeting with the organizer is part of the process (scheduled on the web). */
  requiresMeeting: boolean;
  /** Per-user fields, resolved for the logged-in volunteer. */
  isFavourite: boolean;
  myParticipation?: Pick<Participation, 'id' | 'status' | 'meeting' | 'requestedAt' | 'joinedAt'>;
  /** Organizer updates I haven't read (joined volunteers only). */
  unreadUpdatesCount: number;
}

/** Alias so the brief's naming ("Opportunity") also works. */
export type Opportunity = Program;

export type ProgramSummary = Pick<
  Program,
  'id' | 'kind' | 'title' | 'organization' | 'coverImageUrl' | 'startDate' | 'endDate' | 'location' | 'status' | 'isFavourite' | 'unreadUpdatesCount'
> & {
  /** Status and dates, so lists can show a "Joined" / "Under review" badge. */
  myParticipation?: Pick<Participation, 'status' | 'requestedAt' | 'joinedAt'>;
};

export interface ProgramFilters {
  search?: string;
  date?: 'any' | 'today' | 'tomorrow' | 'this_week' | 'this_month' | { from: ISODate; to: ISODate };
  location?: string; // state or city
  interestIds?: ID[];
  organizationIds?: ID[];
}

// ---------- Participation (a.k.a. application) ----------

export type ParticipationStatus = 'pending' | 'approved' | 'rejected' | 'withdrawn' | 'completed';

/**
 * Meet-up for programs with `requiresMeeting`. Scheduled on the web (Google Calendar);
 * the app only displays it.
 */
export interface Meeting {
  status: 'awaiting_schedule' | 'scheduled' | 'completed';
  scheduledAt?: ISODate;
  durationMinutes?: number;
  /** Google Meet (or similar) link, set once scheduled. */
  joinUrl?: string;
}

export interface Participation {
  id: ID;
  program: ProgramSummary;
  status: ParticipationStatus;
  role: string; // e.g. "Volunteer"
  /** When the volunteer sent the request. */
  requestedAt: ISODate;
  /** When the admin approved it. */
  joinedAt?: ISODate;
  /** Qualifications shared with the organizer for this request. */
  qualificationIds: ID[];
  meeting?: Meeting;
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

// ---------- Program content for joined volunteers (Updates / Events / Resources tabs) ----------

/** A broadcast from the organizer to everyone in the program. Text, plus at most one image and one link. */
export interface ProgramUpdate {
  id: ID;
  title: string;
  body: string;
  imageUrl?: string;
  link?: { title: string; url: string };
  pinned: boolean;
  postedAt: ISODate;
  isRead: boolean;
}

/** A dated activity inside a program (orientation, training day...). Informational only: no RSVP. */
export interface ProgramEvent {
  id: ID;
  title: string;
  description?: string;
  startsAt: ISODate;
  endsAt: ISODate;
  isOnline: boolean;
  /** In-person events. Used for the Directions button. */
  address?: string;
  /** Online events. */
  joinUrl?: string;
}

/** A file or link the organizer shared with participants. */
export type ProgramResource = {
  id: ID;
  title: string;
  description?: string;
  addedAt: ISODate;
} & ({ kind: 'file'; file: UploadedFile } | { kind: 'link'; url: string });

export type WithdrawReason = 'schedule_conflict' | 'personal' | 'location' | 'found_other' | 'other';

// ---------- Qualifications (BRD, not in Figma) ----------

/** Lookup item, e.g. "CV / Resume". `requiresTitle` = ask for a name ("Other"). */
export interface QualificationType {
  id: ID;
  name: string;
  requiresTitle?: boolean;
}
export type QualificationTypeRef = Pick<QualificationType, 'id' | 'name'>;

/** A file stored by the API (multipart upload → URL). */
export interface UploadedFile {
  name: string;
  url: string;
  mimeType: string;
  sizeBytes: number;
}

export interface Qualification {
  id: ID;
  type: QualificationTypeRef;
  /** Optional name, e.g. "First Aid (Red Cross)"; required for "Other". */
  title?: string;
  file: UploadedFile;
  uploadedAt: ISODate;
}

/** Allowed uploads, decided by the backend. */
export interface UploadRules {
  allowedMimeTypes: string[];
  /** For display, e.g. ["PDF", "JPG", "PNG"]. */
  allowedLabels: string[];
  maxSizeBytes: number;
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

/** Figma 4804:1473: Fraudulent activity · Misuse of funds · Harassment or misconduct · Spam / Irrelevant program · Other. */
export type ReportReason = 'fraud' | 'misuse_of_funds' | 'harassment' | 'spam' | 'other';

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
