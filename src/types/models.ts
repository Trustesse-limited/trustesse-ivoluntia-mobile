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

/** More → Preferences (Figma 4610:8279). */
export interface UserPreferences {
  /** Appearance: follow the phone, or always light / dark (decision 32). Also saved on the phone. */
  theme: 'system' | 'light' | 'dark';
  emailNotifications: boolean;
  pushNotifications: boolean;
  smsNotifications: boolean;
  language: string; // BCP-47, e.g. "en"
  locationPreference: 'nearby' | 'any' | 'remote';
  /** Content preference: which program kinds appear on Home. */
  showDonationPrograms: boolean;
  showVolunteerPrograms: boolean;
  /** Notify me about new programs that match my interests and location (decision 33). */
  matchNotifications: boolean;
}

/** More → Security & Privacy (Figma 4686:1220). */
export interface PrivacySettings {
  profileVisibility: 'public' | 'volunteers' | 'private';
  twoFactorEnabled: boolean;
  /** Other volunteers can see which programs I've joined. */
  showJoinedPrograms: boolean;
  /** My activity progress (hours, badges) can appear to others, e.g. on volunteer lists. */
  shareActivityProgress: boolean;
  /** Organizations can find my profile and invite me to their programs (decision 33). */
  allowInvites: boolean;
}

export interface Faq {
  id: ID;
  question: string;
  answer: string;
  category: string;
}

export type LegalSlug = 'terms' | 'privacy' | 'guidelines';

/** Terms, Privacy Policy, Community Guidelines: managed by the iVoluntia team, shown in the app. */
export interface LegalDocument {
  slug: LegalSlug;
  title: string;
  updatedAt: ISODate;
  sections: { heading: string; body: string }[];
}

export type ProblemCategory = 'bug' | 'account' | 'payment' | 'program' | 'other';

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
  /** Sum of the volunteers' recorded contributions (decision 20). */
  current?: number;
  unit?: string;
  /** Standard metric the admin picks for measurable goals, so My Impact can total it across programs. */
  metricId?: ID;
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
  /** First photo; used for thumbnails and share previews. */
  coverImageUrl?: string;
  /** 1–5 highlight photos, swipeable (decision 22). The first is the cover. */
  images: string[];
  /** A paid boost is running (decision 23): "Promoted" label + featured at the top of Home. */
  isPromoted: boolean;
  /**
   * An iVoluntia challenge (decision 33): run by iVoluntia, open to everyone, no review (joining
   * approves straight away), no hours to offer. Done = upload a photo as proof; the iVoluntia
   * team verifies it and records the hours.
   */
  isChallenge?: boolean;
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
  /** Donation programs: people who gave (shown instead of "already joined", decision 26). */
  donorsCount: number;
  /** I've made a successful donation to this program (unlocks Updates / Resources on donation programs). */
  hasDonated: boolean;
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
  myParticipation?: Pick<Participation, 'id' | 'status' | 'meeting' | 'requestedAt' | 'joinedAt' | 'proof'> & { availability?: Availability };
  /** Organizer updates I haven't read (joined volunteers only). */
  unreadUpdatesCount: number;
}

/** Alias so the brief's naming ("Opportunity") also works. */
export type Opportunity = Program;

export type ProgramSummary = Pick<
  Program,
  'id' | 'kind' | 'title' | 'organization' | 'coverImageUrl' | 'images' | 'isPromoted' | 'isChallenge' | 'startDate' | 'endDate' | 'location' | 'status' | 'isFavourite' | 'unreadUpdatesCount'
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
  /** `missed` = the admin marked that the volunteer didn't attend; the organizer then decides (no auto action). */
  status: 'awaiting_schedule' | 'scheduled' | 'completed' | 'missed';
  scheduledAt?: ISODate;
  durationMinutes?: number;
  /** Google Meet (or similar) link, set once scheduled. */
  joinUrl?: string;
}

export type AvailabilityPeriod = 'day' | 'week' | 'month' | 'year';

/** Hours the volunteer offers when joining, e.g. 5 per week (decision 25). */
export interface Availability {
  hours: number;
  per: AvailabilityPeriod;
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
  /** Hours offered when joining (decision 25). */
  availability: Availability;
  meeting?: Meeting;
  withdrawnAt?: ISODate;
  withdrawReason?: string;
  /** Filled in by the admin on the web; final when the program ends (decision 20). */
  impact?: ImpactRecord;
  rating?: ProgramRating;
  certificateId?: ID;
  /** iVoluntia challenges: the photo proving it was done (decision 33). */
  proof?: ChallengeProof;
}

/** Proof for an iVoluntia challenge, verified by the iVoluntia team (decision 33). */
export interface ChallengeProof {
  status: 'submitted' | 'verified' | 'rejected';
  photoUrl: string;
  hours: number;
  note?: string;
  submittedAt: ISODate;
  /** Why it wasn't accepted (rejected): the volunteer can send a new photo. */
  reviewNote?: string;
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
  /** My attendance, marked by the admin after the event (decision 20). Hours come from attended events. */
  myAttendance?: 'attended' | 'missed';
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
  /** From the payment provider, e.g. "Card (•••• •••• •••• 1234)" or "Bank transfer". */
  paidWith?: string;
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

/**
 * Activity tab (Flow 8, decision 29). One row per approved participation (ongoing, upcoming,
 * completed, left, cancelled) or successful donation. Active = ongoing / upcoming programs and
 * gifts to programs still running; History = everything else.
 */
export type ActivityStatus = 'ongoing' | 'upcoming' | 'completed' | 'left' | 'cancelled' | 'donated' | 'self_reported';

export interface ActivityItem {
  /** The participation id, or the donation id. */
  id: ID;
  kind: 'volunteer' | 'donation' | 'external';
  status: ActivityStatus;
  /** Undefined = a donation to iVoluntia itself, or volunteering logged by the user (`external`). */
  program?: ProgramSummary;
  /** Volunteering done outside iVoluntia, logged by the user (decision 33). */
  external?: Pick<ExternalActivity, 'title' | 'organizationName' | 'hours'>;
  /** "Helped plant 10 trees" / "Contributed ₦5,000". Generated by the API. */
  summary: string;
  /** Joined, completed, left, cancelled or donated on. */
  date: ISODate;
}

/** Activity details (8.3–8.6). */
export interface ActivityDetails extends ActivityItem {
  program?: Program;
  participation?: Participation;
  donation?: Donation;
  /** The full entry, for volunteering logged by the user. */
  externalActivity?: ExternalActivity;
}

/**
 * Volunteering done outside iVoluntia, logged by the volunteer (decision 33): church, school,
 * community work. Always "Self-reported": never counted as verified hours, in certificates or
 * in hours badges, so those stay trustworthy.
 */
export interface ExternalActivity {
  id: ID;
  title: string;
  organizationName: string;
  date: ISODate;
  hours: number;
  cause?: Interest;
  description?: string;
  createdAt: ISODate;
}

/**
 * "My Volunteer Profile" (decision 33): a CV of verified experience (from organizations) and
 * self-reported experience, shareable as a public web page when the profile is public.
 */
export interface VolunteerProfile {
  user: Pick<User, 'id' | 'firstName' | 'lastName' | 'avatarUrl' | 'bio' | 'location' | 'skills' | 'interests'>;
  visibility: PrivacySettings['profileVisibility'];
  verifiedHours: number;
  selfReportedHours: number;
  programsCompleted: number;
  topVolunteer: boolean;
  badges: Badge[];
  /** From organizations: completed programs with hours. */
  experience: { program: ProgramSummary; hours: number; completedAt: ISODate; topVolunteer: boolean }[];
  selfReported: ExternalActivity[];
}

/** "Rate your experience" (decision 15): one rating per completed volunteer, editable for 14 days. */
export interface MyRating {
  canRate: boolean;
  /** Why not, e.g. "Only volunteers who completed this program can rate it." */
  reason?: string;
  rating?: ProgramRating;
  /** Set once rated: after this date the rating can't be changed. */
  editableUntil?: ISODate;
}

/**
 * A standard impact unit from a fixed lookup (decision 20), e.g. { id: 'trees_planted',
 * name: 'Trees Planted', unit: 'trees' }. Measurable goals use one so totals add up.
 */
export interface ImpactMetric {
  id: ID;
  name: string;
  unit: string;
  icon?: string;
}

/**
 * One volunteer's impact in one program (decision 20). The admin records contributions
 * ("10 trees") and attendance on the web; the summary sentence is generated from them.
 */
export interface ImpactRecord {
  hours: number;
  eventsAttended: number;
  eventsTotal: number;
  contributions: { goalId: ID; metric: ImpactMetric; amount: number }[];
  /** e.g. "Helped plant 10 trees" (Figma My Impact history). */
  summary?: string;
  /** Awarded by the organization for this program. */
  topVolunteer: boolean;
}

/** My Impact header (Figma 3861:1256). */
export interface ImpactStats {
  programsCount: number;
  donationsTotal: Money;
  certificatesCount: number;
  hoursTotal: number;
  badgesCount: number;
  /** Shows the "Top Volunteer" badge on the profile card if awarded in any program. */
  topVolunteer: boolean;
  /** "Trees Planted: 50", "Families Reached: 200"... */
  totals: { metric: ImpactMetric; amount: number }[];
}

/** Fixed catalogue managed by the iVoluntia team (decision 20); awarded automatically. */
export type BadgeCategory = 'milestone' | 'hours' | 'impact' | 'cause' | 'recruiter' | 'donor' | 'recognition';

export interface Badge {
  id: ID;
  name: string; // e.g. "Eco Champion"
  description: string; // e.g. "Complete 3 Environment programs"
  category: BadgeCategory;
  imageUrl?: string;
  earnedAt?: ISODate; // undefined = locked
  /** Locked badges: how close I am, e.g. { current: 2, target: 3 }. */
  progress?: { current: number; target: number };
}

/** Issued when a volunteer completes a program (decisions 16, 20). Figma 10.2–10.4. */
export interface Certificate {
  id: ID;
  program: ProgramSummary;
  recipientName: string;
  /** From the impact record (attended events). */
  hours: number;
  issuedAt: ISODate;
  previewUrl?: string;
  /** PDF. */
  downloadUrl?: string;
}

/** My Impact → history (Figma 3861:1256): one row per program volunteered in or donated to. */
export interface ImpactHistoryItem {
  id: ID;
  kind: 'volunteered' | 'donation';
  program: Pick<ProgramSummary, 'id' | 'title' | 'organization' | 'coverImageUrl'>;
  /** "Helped plant 10 trees" / "Contributed ₦5,000 towards boreholes". */
  summary: string;
  date: ISODate;
}

// ---------- Notifications ----------

/** Every notification a volunteer can get (decision 28; triggers in API_NOTES §14). */
export type NotificationType =
  | 'badge' // a badge was earned → "Badge earned" popup
  | 'certificate' // a certificate was issued
  | 'participation_approved' // request / waiting-list entry approved
  | 'participation_rejected'
  | 'meeting_scheduled'
  | 'program_starting' // waiting list: the program starts
  | 'program_update' // organizer posted an update
  | 'program_reminder' // event reminder
  | 'program_impact' // goal progress, e.g. "200 trees planted"
  | 'program_ended' // ended early (with reason) or completed early
  | 'program_cancelled'
  | 'rate_reminder' // "Rate your experience"
  | 'program_match' // a new program matches my interests or one of my alerts (decision 33)
  | 'program_invite' // an organization invited me to a program (decision 33)
  | 'donation' // donation confirmed
  | 'security' // password changed, new login...
  | 'system';

export interface AppNotification {
  id: ID;
  type: NotificationType;
  title: string;
  body: string;
  read: boolean;
  createdAt: ISODate;
  /** Where the main button / a tap goes, e.g. "/programs/123?tab=updates". */
  link?: string;
  /** Main button on the details screen, e.g. "View badge", "Rate program". */
  actionLabel?: string;
  /** For `badge` notifications: opens the "Badge earned" popup. */
  badge?: Badge;
}

// ---------- Growth: alerts and invitations (decision 33) ----------

/** "Notify me when a program opens" for a place and/or causes. */
export interface ProgramAlert {
  id: ID;
  /** A state, e.g. "Lagos". Undefined = anywhere (incl. remote). */
  state?: string;
  /** Empty = any cause. */
  interests: Interest[];
  createdAt: ISODate;
}

// ---------- Reports & support ----------

/** Figma 4804:1473: Fraudulent activity · Misuse of funds · Harassment or misconduct · Spam / Irrelevant program · Other. */
export type ReportReason = 'fraud' | 'misuse_of_funds' | 'harassment' | 'spam' | 'other';

export interface OrganizationReport {
  organizationId: ID;
  reason: ReportReason;
  details?: string;
}

// Support requests and FAQs: see Faq, SupportMessageRequest, ReportProblemRequest (Flow 9).
