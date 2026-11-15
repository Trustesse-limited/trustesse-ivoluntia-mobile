import type {
  Interest,
  Organization,
  Program,
  ProgramEvent,
  ProgramResource,
  ProgramUpdate,
  Qualification,
  QualificationType,
  Skill,
  UploadRules,
  User,
  Volunteer,
} from '@/types';
import { mockImageUri as img } from './images';

// Taken from the Figma interests/skills dropdowns (2619:17452, 2619:17475).
export const mockInterests: Interest[] = [
  'Education', 'Health & Wellness', 'Environment', 'Equal STEM', 'Community Development',
  'Gender Equality', 'Women & Girls', 'Arts & Culture', 'Elderly Care', 'Animal Welfare',
  'Food', 'Climate Change', 'Human Right', 'Digital Skills', 'Youth Empowerment', 'Drug Abuse',
  'Disaster Relief', 'Mental Health',
].map((name, i) => ({ id: `int-${i + 1}`, name }));

export const mockSkills: Skill[] = [
  'Public Speaking', 'Teaching', 'Mentoring', 'Time Management', 'Program Management',
  'Fundraising', 'Photography', 'Graphic Design', 'Social Media Management', 'Content Writing',
  'Blogging', 'Digital Marketing', 'Event Planning', 'Data Entry', 'First Aid', 'Coaching',
  'Campaign Support', 'Football',
].map((name, i) => ({ id: `skill-${i + 1}`, name }));

const tag = <T extends { name: string }>(list: T[], name: string) => list.find((t) => t.name === name)!;

// BRD qualifications (not in Figma). Comes from GET /api/lookups/qualification-types later.
export const mockQualificationTypes: QualificationType[] = [
  { id: 'qt-cv', name: 'CV / Resume' },
  { id: 'qt-cert', name: 'Certification' },
  { id: 'qt-degree', name: 'Degree / Transcript' },
  { id: 'qt-licence', name: 'Professional licence' },
  { id: 'qt-id', name: 'ID document' },
  { id: 'qt-other', name: 'Other', requiresTitle: true },
];
const qType = (id: string) => {
  const t = mockQualificationTypes.find((x) => x.id === id)!;
  return { id: t.id, name: t.name };
};

/** Backend-defined upload rules (GET /api/lookups/upload-rules later). */
export const mockUploadRules: UploadRules = {
  allowedMimeTypes: ['application/pdf', 'image/jpeg', 'image/png'],
  allowedLabels: ['PDF', 'JPG', 'PNG'],
  maxSizeBytes: 5 * 1024 * 1024,
};

/** The logged-in volunteer already has a CV on file (so the join flow shows "pick a saved file"). */
export const mockQualifications: Qualification[] = [
  {
    id: 'qual-cv-1',
    type: qType('qt-cv'),
    file: { name: 'Abideen_Ajayi_CV.pdf', url: 'https://files.ivoluntia.com/mock/cv.pdf', mimeType: 'application/pdf', sizeBytes: 182_000 },
    uploadedAt: '2026-10-02T10:00:00Z',
  },
];

export const mockOrganizations: Organization[] = [
  {
    id: 'org-gates',
    name: 'The Gates Foundation',
    logoUrl: img('logoGates'),
    type: 'Non-profit',
    foundedYear: 2000,
    location: { country: 'Nigeria', state: 'Lagos', city: 'Lagos' },
    email: 'info@gatesfoundation.org',
    phone: '+2348000000001',
    about: 'Working to help all people lead healthy, productive lives.',
    causes: [tag(mockInterests, 'Health & Wellness'), tag(mockInterests, 'Education')],
    verified: true,
    achievements: [
      { id: 'a-1', text: '10,000+ Children vaccinated', kind: 'people' },
      { id: 'a-2', text: '1,200 Volunteers engaged', kind: 'volunteers' },
    ],
    programsCount: 0, // counted below from mockPrograms
    ratingsCount: 0, // worked out from its programs by the service
  },
  {
    id: 'org-hopespring',
    name: 'HopeSpring Foundation',
    logoUrl: img('logoHopeSpring'),
    type: 'Non-profit/NGO',
    foundedYear: 2012,
    location: { country: 'Nigeria', state: 'Lagos', city: 'Lagos' },
    email: 'info@hopesprings.org',
    phone: '+2348000000002',
    about: 'Bringing clean water and sanitation to rural communities across Nigeria.',
    causes: ['Community Development', 'Health & Wellness', 'Education', 'Drug Abuse'].map((n) => tag(mockInterests, n)),
    verified: true,
    achievements: [
      { id: 'a-3', text: '200+ Families got clean water', kind: 'people' },
      { id: 'a-4', text: '500 Volunteers engaged', kind: 'volunteers' },
    ],
    programsCount: 0, // counted below from mockPrograms
    ratingsCount: 0, // worked out from its programs by the service
  },
  {
    id: 'org-greenearth',
    name: 'Green Earth Foundation',
    logoUrl: img('logoGreenheart'),
    type: 'Non-profit',
    foundedYear: 2015,
    location: { country: 'Nigeria', state: 'Oyo', city: 'Ibadan' },
    email: 'hello@greenearth.ng',
    phone: '+2348000000003',
    about: 'Restoring green cover through community tree-planting drives.',
    causes: [tag(mockInterests, 'Environment'), tag(mockInterests, 'Climate Change')],
    verified: false,
    achievements: [{ id: 'a-5', text: '3,000 Trees planted', kind: 'other' }],
    programsCount: 0, // counted below from mockPrograms
    ratingsCount: 0, // worked out from its programs by the service
  },
  {
    // iVoluntia itself runs challenges and remote micro-volunteering (decision 33), so the feed
    // is never empty while organizations join.
    id: 'org-ivoluntia',
    name: 'iVoluntia',
    logoUrl: img('logoIvoluntia'),
    type: 'Volunteering platform',
    foundedYear: 2026,
    location: { country: 'Nigeria', state: 'Lagos', city: 'Lagos' },
    email: 'hello@ivoluntia.com',
    about: 'iVoluntia connects volunteers with causes across Nigeria. Our challenges are small actions anyone can do, anywhere.',
    causes: [tag(mockInterests, 'Community Development'), tag(mockInterests, 'Environment'), tag(mockInterests, 'Education')],
    verified: true,
    achievements: [],
    programsCount: 0, // counted below from mockPrograms
    ratingsCount: 0, // worked out from its programs by the service
  },
];

const orgRef = (id: string) => {
  const o = mockOrganizations.find((x) => x.id === id)!;
  return { id: o.id, name: o.name, logoUrl: o.logoUrl };
};

const avatars = [img('avatar1'), img('avatar1'), img('avatar2'), img('avatar3')];
const lorem =
  'Lorem ipsum urna integer suspendisse fames egestas dignissim accumsan nisl cras feugiat in mattis elit felis nullam porta orci odio.';


const PHOTOS = ['programHealth', 'programWater', 'programTrees', 'programBooks'] as const;
/** Mock highlight photos: the cover first, then the other sample photos (decision 22). */
const gallery = (cover: (typeof PHOTOS)[number]) => [cover, ...PHOTOS.filter((x) => x !== cover)].map((k) => img(k));

export const mockPrograms: Program[] = [
  {
    id: 'prg-vaccine',
    kind: 'volunteer',
    title: 'Global Health: Accelerating Vaccine Equity Initiative',
    organization: orgRef('org-gates'),
    coverImageUrl: img('programHealth'),
    images: gallery('programHealth'),
    isPromoted: false,
    startDate: '2026-07-30T09:00:00Z',
    endDate: '2026-08-20T16:00:00Z',
    schedule: '9:00 AM - 4:00 PM',
    location: { country: 'Nigeria', state: 'Lagos', city: 'Lagos', address: 'Primary Healthcare Centre, Ikeja, Lagos' },
    isRemote: false,
    status: 'active',
    description: lorem,
    goals: [
      { id: 'g-1', title: 'Provide 1,000 free vaccines to children in rural areas', status: 'in_progress', target: 1000, current: 640, unit: 'vaccines' },
      { id: 'g-2', title: 'Train 200 community health workers', status: 'achieved', target: 200, current: 200, unit: 'workers', achievedAt: '2026-10-28T12:00:00Z' },
      { id: 'g-3', title: 'Reduce malaria cases in the region by 30% within a year', status: 'not_started' },
    ],
    skillsRequired: ['Campaign Support', 'Community Development', 'Youth Empowerment', 'Drug Abuse', 'Human Right']
      .map((n) => tag([...mockSkills, ...mockInterests], n)),
    interests: [tag(mockInterests, 'Health & Wellness')],
    directions: 'Enter through the main gate on Obafemi Awolowo Way; report to the volunteer desk.',
    preparations: ['Wear comfortable shoes', 'Bring a valid ID', 'Arrive 15 minutes early'],
    participantsCount: 12,
    participantAvatars: avatars,
    averageRating: 3.4,
    ratingsCount: 8,
    requiredQualifications: [qType('qt-cv'), qType('qt-cert')],
    requiresMeeting: true,
    acceptsDonations: false,
    unreadUpdatesCount: 0,
    donorsCount: 0,
    hasDonated: false,
    isFavourite: true,
  },
  {
    id: 'prg-water',
    kind: 'donation',
    title: 'Clean Water for Rural Communities',
    organization: orgRef('org-hopespring'),
    coverImageUrl: img('programWater'),
    images: gallery('programWater'),
    isPromoted: false,
    startDate: '2026-07-30T09:00:00Z',
    endDate: '2026-08-20T16:00:00Z',
    location: { country: 'Nigeria', state: 'Oyo', city: 'Oyo' },
    isRemote: false,
    status: 'active',
    description: lorem,
    goals: [
      { id: 'g-4', title: 'Drill 10 boreholes', status: 'in_progress', target: 10, current: 4, unit: 'boreholes' },
      { id: 'g-5', title: 'Serve 5,000 residents with clean water', status: 'in_progress', target: 5000, current: 2000, unit: 'residents' },
    ],
    skillsRequired: [],
    interests: [tag(mockInterests, 'Community Development')],
    participantsCount: 10,
    participantAvatars: avatars,
    requiredQualifications: [],
    requiresMeeting: false,
    averageRating: 4.2,
    ratingsCount: 5,
    donationGoal: { amount: 2_000_000, currency: 'NGN' },
    donationRaised: { amount: 1_250_000, currency: 'NGN' },
    acceptsDonations: true,
    unreadUpdatesCount: 0,
    donorsCount: 0,
    hasDonated: false,
    isFavourite: false,
  },
  {
    id: 'prg-trees',
    kind: 'volunteer',
    title: 'Greening the Future: Community Tree Planting Drive',
    organization: orgRef('org-greenearth'),
    coverImageUrl: img('programTrees'),
    images: gallery('programTrees'),
    isPromoted: false,
    startDate: '2026-09-06T08:00:00Z',
    endDate: '2026-09-06T14:00:00Z',
    schedule: '8:00 AM - 2:00 PM',
    location: { country: 'Nigeria', state: 'Oyo', city: 'Ibadan' },
    isRemote: false,
    status: 'upcoming',
    description: lorem,
    goals: [
      { id: 'g-6', title: 'Plant 500 trees', status: 'not_started', target: 500, current: 0, unit: 'trees' },
      { id: 'g-7', title: 'Engage 100 local volunteers', status: 'in_progress', target: 100, current: 34, unit: 'volunteers' },
    ],
    skillsRequired: [tag(mockSkills, 'Event Planning')],
    interests: [tag(mockInterests, 'Environment'), tag(mockInterests, 'Climate Change')],
    participantsCount: 34,
    participantAvatars: avatars,
    requiredQualifications: [],
    requiresMeeting: false,
    averageRating: 5,
    ratingsCount: 2, // fewer than 3: shows "New"
    maxVolunteers: 40, // 34 joined → "6 of 40 spots left"
    // A volunteer program that also accepts donations: Join Now + Donate.
    acceptsDonations: true,
    donationGoal: { amount: 500_000, currency: 'NGN' },
    donationRaised: { amount: 180_000, currency: 'NGN' },
    unreadUpdatesCount: 0,
    donorsCount: 0,
    hasDonated: false,
    isFavourite: false,
  },
  {
    id: 'prg-books',
    kind: 'volunteer',
    title: 'Books for Change: Volunteer Tutoring and Mentorship Program',
    organization: orgRef('org-gates'),
    coverImageUrl: img('programBooks'),
    images: gallery('programBooks'),
    isPromoted: false,
    startDate: '2026-05-01T09:00:00Z',
    endDate: '2026-06-30T16:00:00Z',
    location: { country: 'Nigeria', state: 'Lagos', city: 'Lagos' },
    isRemote: true,
    status: 'completed',
    description: lorem,
    goals: [
      { id: 'g-8', title: 'Help 50 students improve their reading', status: 'achieved', target: 50, current: 50, unit: 'students', achievedAt: '2026-06-28T12:00:00Z' },
      { id: 'g-9', title: 'Donate 1,000 books to school libraries', status: 'achieved', achievedAt: '2026-06-30T12:00:00Z' },
    ],
    skillsRequired: [tag(mockSkills, 'Teaching'), tag(mockSkills, 'Mentoring')],
    interests: [tag(mockInterests, 'Education')],
    participantsCount: 22,
    participantAvatars: avatars,
    requiredQualifications: [],
    requiresMeeting: false,
    averageRating: 4.1,
    ratingsCount: 14,
    acceptsDonations: false,
    unreadUpdatesCount: 0,
    donorsCount: 0,
    hasDonated: false,
    isFavourite: false,
  },
];

// ---------- Relative dates ----------
// Dates are computed from "now" so the Date filter (Today / This week / ...) always has results.
const DAY = 24 * 60 * 60 * 1000;
const at = (days: number, hour = 9) => {
  const d = new Date(Date.now() + days * DAY);
  d.setHours(hour, 0, 0, 0);
  return d.toISOString();
};
const statusFor = (startDays: number, endDays: number): Program['status'] =>
  endDays < 0 ? 'completed' : startDays > 0 ? 'upcoming' : 'active';

const BASE_DATES: Record<string, [number, number]> = {
  'prg-vaccine': [-10, 11],
  'prg-water': [-5, 16],
  'prg-trees': [2, 2],
  'prg-books': [-70, -10],
};
for (const p of mockPrograms) {
  const [s, e] = BASE_DATES[p.id];
  p.startDate = at(s);
  p.endDate = at(e, 16);
  p.status = statusFor(s, e);
}

// ---------- Extra programs (for search, filters and "load more") ----------
const EXTRA: {
  title: string;
  org: string;
  image: Parameters<typeof img>[0];
  state: string;
  city: string;
  interests: string[];
  days: [number, number];
  kind?: Program['kind'];
  remote?: boolean;
  quals?: string[];
  meeting?: boolean;
  /** A volunteer program that also accepts donations. */
  donations?: boolean;
  /** An iVoluntia challenge (decision 33). */
  challenge?: boolean;
}[] = [
  { title: 'Community Health Outreach – Ibadan', org: 'org-gates', image: 'programHealth', state: 'Oyo', city: 'Ibadan', interests: ['Health & Wellness'], days: [0, 0], meeting: true },
  { title: 'Youth Digital Skills Bootcamp', org: 'org-greenearth', image: 'programBooks', state: 'Lagos', city: 'Yaba', interests: ['Digital Skills', 'Youth Empowerment'], days: [-3, 5], donations: true },
  { title: 'Beach Clean-up: Elegushi to Lekki', org: 'org-greenearth', image: 'programTrees', state: 'Lagos', city: 'Lekki', interests: ['Environment', 'Climate Change'], days: [-12, 10] },
  { title: 'Food Bank Packing Day', org: 'org-hopespring', image: 'programWater', state: 'FCT - Abuja', city: 'Abuja', interests: ['Food', 'Community Development'], days: [5, 5] },
  { title: 'Girls in STEM Mentorship', org: 'org-gates', image: 'programBooks', state: 'Lagos', city: 'Ikeja', interests: ['Equal STEM', 'Women & Girls', 'Education'], days: [9, 60], remote: true, quals: ['qt-cv'], meeting: true },
  { title: 'Flood Relief Supplies Drive', org: 'org-hopespring', image: 'programWater', state: 'Kogi', city: 'Lokoja', interests: ['Disaster Relief'], days: [-3, 20], kind: 'donation' },
  { title: 'Elderly Care Home Visits', org: 'org-hopespring', image: 'programHealth', state: 'Rivers', city: 'Port Harcourt', interests: ['Elderly Care'], days: [14, 14], meeting: true },
  { title: 'Mental Health Awareness Walk', org: 'org-gates', image: 'programTrees', state: 'Kano', city: 'Kano', interests: ['Mental Health', 'Health & Wellness'], days: [25, 25], quals: ['qt-cert', 'qt-id'] },
  { title: 'Lagos City Marathon Water Station', org: 'org-greenearth', image: 'programWater', state: 'Lagos', city: 'Lekki', interests: ['Health & Wellness', 'Community Development'], days: [6, 6] },
  // iVoluntia challenges (decision 33): open to everyone, anywhere, joined instantly.
  { title: 'Clean Your Street Challenge', org: 'org-ivoluntia', image: 'programTrees', state: 'Lagos', city: 'Anywhere', interests: ['Environment', 'Community Development'], days: [-2, 12], remote: true, challenge: true },
  { title: 'Read to a Child for One Hour', org: 'org-ivoluntia', image: 'programBooks', state: 'Lagos', city: 'Anywhere', interests: ['Education'], days: [-7, 23], remote: true, challenge: true },
  { title: 'Design a Flyer for a Local NGO (remote)', org: 'org-ivoluntia', image: 'programHealth', state: 'Lagos', city: 'Online', interests: ['Digital Skills'], days: [-1, 29], remote: true, challenge: true },
];

EXTRA.forEach((x, i) => {
  const [s, e] = x.days;
  mockPrograms.push({
    ...mockPrograms[i % 3],
    id: `prg-extra-${i + 1}`,
    kind: x.kind ?? 'volunteer',
    title: x.title,
    organization: orgRef(x.org),
    coverImageUrl: img(x.image),
    images: gallery(x.image as (typeof PHOTOS)[number]),
    isPromoted: false,
    startDate: at(s),
    endDate: at(e, 16),
    status: statusFor(s, e),
    location: { country: 'Nigeria', countryCode: 'NG', state: x.state, city: x.city },
    isRemote: !!x.remote,
    requiredQualifications: (x.quals ?? []).map(qType),
    requiresMeeting: !!x.meeting,
    interests: x.interests.map((n) => tag(mockInterests, n)),
    participantsCount: 5 + i * 3,
    isFavourite: false,
    acceptsDonations: x.kind === 'donation' || !!x.donations,
    donationGoal: x.kind === 'donation' || x.donations ? { amount: 1_500_000, currency: 'NGN' } : undefined,
    donationRaised: x.kind === 'donation' || x.donations ? { amount: 420_000, currency: 'NGN' } : undefined,
    unreadUpdatesCount: 0,
    donorsCount: 0,
    hasDonated: false,
    ...(x.challenge && {
      isChallenge: true,
      description:
        'A small action you can do on your own, wherever you are. Join, do it, then upload a photo as proof. The iVoluntia team checks it and adds the hours to your profile.',
      goals: [],
      skillsRequired: [],
      requiresMeeting: false,
      maxVolunteers: undefined,
      directions: undefined,
      preparations: undefined,
      schedule: undefined,
      participantsCount: 40 + i * 7,
    }),
  });
});

// ---------- Starting participations (so every details state can be tried) ----------
// Youth Digital Skills Bootcamp: already a participant.
// Elderly Care Home Visits (not started): on the waiting list, meeting scheduled on the web.
const participate = (id: string, p: NonNullable<Program['myParticipation']>) => {
  mockPrograms.find((x) => x.id === id)!.myParticipation = p;
};
participate('prg-extra-2', { id: 'part-1', status: 'approved', requestedAt: at(-12), joinedAt: at(-10), availability: { hours: 6, per: 'week' } });
// Books for Change (ended): completed, so it can be rated and has a certificate (decisions 15, 16).
participate('prg-books', { id: 'part-8', status: 'completed', requestedAt: at(-80), joinedAt: at(-72), availability: { hours: 5, per: 'week' } });
// Community Health Outreach (started today): request under review; the meeting was missed.
participate('prg-extra-1', {
  id: 'part-5',
  status: 'pending',
  requestedAt: at(-3),
  // The admin marked the meeting as missed.
  meeting: { status: 'missed', scheduledAt: at(-1, 15), durationMinutes: 30 },
});
// Food Bank Packing Day (not started): on the waiting list, already approved.
participate('prg-extra-4', { id: 'part-6', status: 'approved', requestedAt: at(-4), joinedAt: at(-1) });
// Lagos City Marathon Water Station: joined, then the organizer cancelled it (decision 16).
const marathon = mockPrograms.find((x) => x.id === 'prg-extra-9')!;
marathon.status = 'cancelled';
marathon.closure = { kind: 'cancelled', at: at(-1), reason: 'The marathon has been postponed by the state government. We’ll share the new date once it’s announced.' };
participate('prg-extra-9', { id: 'part-7', status: 'approved', requestedAt: at(-8), joinedAt: at(-6) });
// Mental Health Awareness Walk: the admin's volunteer limit is reached → "Program full".
const walk = mockPrograms.find((x) => x.id === 'prg-extra-8')!;
walk.maxVolunteers = walk.participantsCount;
// Books for Change: every goal was achieved before the planned end date.
mockPrograms.find((x) => x.id === 'prg-books')!.closure = { kind: 'goals_achieved', at: at(-14) };
// Donation programs (decision 26): donors instead of "already joined". I've already given to
// Clean Water (so its Updates / Resources are open); Flood Relief is still locked until I donate.
const water = mockPrograms.find((x) => x.id === 'prg-water')!;
water.donorsCount = 25;
water.hasDonated = true;
mockPrograms.find((x) => x.id === 'prg-extra-6')!.donorsCount = 9;
// Boosting is Release 2 (decision 23): no program is promoted in v1, so `isPromoted` stays false.
// Books for Change has just 2 photos; Food Bank has a single photo (no swiping).
const books = mockPrograms.find((x) => x.id === 'prg-books')!;
books.images = books.images.slice(0, 2);
const food = mockPrograms.find((x) => x.id === 'prg-extra-4')!;
food.images = food.images.slice(0, 1);
// Beach Clean-up: ended early (unsafe beach); one goal achieved, one closed (decision 16).
const beach = mockPrograms.find((x) => x.id === 'prg-extra-3')!;
beach.status = 'completed';
beach.closure = { kind: 'ended_early', at: at(-2), reason: 'Flooding has made the beach unsafe, so the remaining clean-up days are cancelled. Thank you for the work done so far.' };
beach.goals = [
  { id: 'g-b1', title: 'Collect 2 tonnes of plastic waste', status: 'achieved', target: 2, current: 2, unit: 'tonnes', achievedAt: at(-4) },
  { id: 'g-b2', title: 'Clean 5 km of shoreline', status: 'closed', target: 5, current: 3, unit: 'km' },
];
// Beach Clean-up: request not approved (My Programs → Not approved).
participate('prg-extra-3', { id: 'part-3', status: 'rejected', requestedAt: at(-6) });
// Girls in STEM (not started): on the waiting list, under review; the meeting was yesterday.
participate('prg-extra-5', {
  id: 'part-4',
  status: 'pending',
  requestedAt: at(-5),
  meeting: { status: 'scheduled', scheduledAt: at(-1, 10), durationMinutes: 30, joinUrl: 'https://meet.google.com/xyz-abcd-efg' },
});
mockPrograms.find((x) => x.id === 'prg-extra-4')!.isFavourite = true; // Food Bank Packing Day
participate('prg-extra-7', {
  id: 'part-2',
  status: 'pending',
  requestedAt: at(-2),
  meeting: { status: 'scheduled', scheduledAt: at(3, 11), durationMinutes: 30, joinUrl: 'https://meet.google.com/abc-defg-hij' },
});

for (const o of mockOrganizations) o.programsCount = mockPrograms.filter((p) => p.organization.id === o.id).length;

// ---------- Program content: Updates / Events / Resources (joined volunteers only) ----------
const HOUR = 60 * 60 * 1000;
const ago = (hours: number) => new Date(Date.now() - hours * HOUR).toISOString();
/** A time relative to a program's start date. */
const fromStart = (p: Program, days: number, hour: number) => {
  const d = new Date(new Date(p.startDate).getTime() + days * DAY);
  d.setHours(hour, 0, 0, 0);
  return d.toISOString();
};

/** The same sample content for every program, adjusted to its title and dates. */
export function mockProgramContent(p: Program): { updates: ProgramUpdate[]; events: ProgramEvent[]; resources: ProgramResource[] } {
  if (p.kind === 'donation') return donationProgramContent(p);
  const place = p.location.address ?? `${p.location.city}, ${p.location.state}`;
  // Youth Digital Skills (the joined program) starts with two unread updates.
  const unread = p.id === 'prg-extra-2' ? 2 : 0;
  const updates: ProgramUpdate[] = [
    {
      id: `${p.id}-u1`,
      title: 'Bring a valid ID on day one',
      body: 'Security at the venue will check IDs at the gate. A school ID, NIN slip, driver’s licence or passport is fine.',
      pinned: true,
      postedAt: ago(24 * 6),
      isRead: true,
    },
    {
      id: `${p.id}-u2`,
      title: 'Volunteer T-shirts are ready',
      body: 'Please fill in your T-shirt size by Friday so we can hand them out at orientation.',
      link: { title: 'T-shirt size form', url: 'https://example.com/forms/tshirt-size' },
      pinned: false,
      postedAt: ago(3),
      isRead: unread < 1,
    },
    {
      id: `${p.id}-u3`,
      title: 'Orientation venue confirmed',
      body: `Orientation holds at ${place}. Arrive 15 minutes early; light refreshments will be served.`,
      imageUrl: p.coverImageUrl,
      pinned: false,
      postedAt: ago(26),
      isRead: unread < 2,
    },
    {
      id: `${p.id}-u4`,
      title: `Welcome to ${p.title}!`,
      body: 'Thank you for joining. We’ll share updates, events and resources here, so check this page before each session.',
      pinned: false,
      postedAt: ago(24 * 9),
      isRead: true,
    },
  ];
  const events: ProgramEvent[] = [
    {
      id: `${p.id}-e1`,
      title: 'Volunteer orientation',
      description: 'Meet the team, get your role and a short safety briefing.',
      startsAt: fromStart(p, -1, 10),
      endsAt: fromStart(p, -1, 12),
      isOnline: false,
      address: place,
      // Marked by the admin after the event (decision 20).
      myAttendance: p.myParticipation?.status === 'approved' && new Date(fromStart(p, -1, 12)) < new Date() ? 'attended' : undefined,
    },
    {
      id: `${p.id}-e2`,
      title: 'Online training session',
      description: 'A one-hour walkthrough of what to expect on the day.',
      startsAt: fromStart(p, 0, 18),
      endsAt: fromStart(p, 0, 19),
      isOnline: true,
      joinUrl: 'https://meet.google.com/abc-defg-hij',
    },
    {
      id: `${p.id}-e3`,
      title: 'Wrap-up and thank-you session',
      startsAt: new Date(new Date(p.endDate).getTime() - 2 * HOUR).toISOString(),
      endsAt: p.endDate,
      isOnline: false,
      address: place,
    },
  ];
  const resources: ProgramResource[] = [
    {
      id: `${p.id}-r1`,
      kind: 'file',
      title: 'Volunteer handbook',
      description: 'Roles, code of conduct and safety tips.',
      addedAt: ago(24 * 2),
      file: {
        name: 'volunteer-handbook.pdf',
        url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
        mimeType: 'application/pdf',
        sizeBytes: 1_240_000,
      },
    },
    {
      id: `${p.id}-r2`,
      kind: 'file',
      title: 'Site map',
      addedAt: ago(24 * 12),
      file: { name: 'site-map.png', url: 'https://example.com/site-map.png', mimeType: 'image/png', sizeBytes: 380_000 },
    },
    { id: `${p.id}-r3`, kind: 'link', title: 'Volunteer group rules', url: 'https://example.com/rules', addedAt: ago(24 * 20) },
    {
      id: `${p.id}-r4`,
      kind: 'link',
      title: 'Venue on Google Maps',
      description: place,
      url: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)}`,
      addedAt: ago(24 * 4),
    },
  ];
  return { updates, events, resources };
}

/** Donation programs: progress news for donors, no events (decision 26). */
function donationProgramContent(p: Program): { updates: ProgramUpdate[]; events: ProgramEvent[]; resources: ProgramResource[] } {
  return {
    updates: [
      {
        id: `${p.id}-du1`,
        title: '4 of 10 boreholes drilled',
        body: 'Thanks to your donations, four communities now have clean water close to home. Drilling at the fifth site starts next week.',
        imageUrl: p.coverImageUrl,
        pinned: false,
        postedAt: ago(5),
        isRead: false,
      },
      {
        id: `${p.id}-du2`,
        title: 'Where the money goes',
        body: 'We publish a breakdown of every naira raised. See the budget in Resources.',
        pinned: true,
        postedAt: ago(24 * 8),
        isRead: true,
      },
    ],
    events: [],
    resources: [
      {
        id: `${p.id}-dr1`,
        kind: 'file',
        title: 'Project budget',
        description: 'How donations are spent, site by site.',
        addedAt: ago(24 * 8),
        file: { name: 'project-budget.pdf', url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf', mimeType: 'application/pdf', sizeBytes: 420_000 },
      },
    ],
  };
}

for (const p of mockPrograms) {
  p.unreadUpdatesCount = p.myParticipation?.status === 'approved' || (p.kind === 'donation' && p.hasDonated) ? mockProgramContent(p).updates.filter((u) => !u.isRead).length : 0;
}

// ---------- Joined volunteers (Program details → "10+ already joined") ----------
const NAMES = [
  'Amaka Obi', 'Tunde Bakare', 'Zainab Bello', 'Chinedu Eze', 'Fatima Sani', 'Emeka Nwosu', 'Kemi Adeyemi',
  'Ibrahim Musa', 'Ngozi Okafor', 'Segun Ajayi', 'Halima Yusuf', 'Uche Nnaji', 'Bisi Coker', 'Yemi Alade',
  'Aisha Lawal', 'Femi Ogun', 'Ada Igwe', 'Musa Danjuma', 'Tolu Ade', 'Chioma Uzor', 'Kunle Afolabi', 'Rukayat Bello',
];
const CITIES = ['Ikeja, Lagos', 'Yaba, Lagos', 'Ibadan, Oyo', 'Wuse, Abuja', 'Port Harcourt, Rivers', 'Lekki, Lagos'];
const AVATARS = [img('avatar1'), img('avatar2'), img('avatar3'), undefined];
export const mockVolunteers: Volunteer[] = NAMES.map((name, i) => ({
  id: `vol-${i + 1}`,
  name,
  avatarUrl: AVATARS[i % AVATARS.length],
  location: CITIES[i % CITIES.length],
}));

export const mockUser: User = {
  id: 'usr-abideen',
  role: 'volunteer',
  status: 'active',
  email: 'abideen@gmail.com',
  emailVerified: true,
  phone: '08098765432',
  phoneVerified: true,
  firstName: 'Abideen',
  lastName: 'Ajayi',
  gender: 'male',
  avatarUrl: img('avatarUser'),
  bio: 'Lorem ipsum cras egestas condimentum fames diam blandit nulla lacus ac commodo a turpis nunc amet vitae eget morbi est.',
  location: { country: 'Nigeria', state: 'Lagos', city: 'Lagos' },
  skills: [tag(mockSkills, 'Blogging'), tag(mockSkills, 'Mentoring')],
  interests: [tag(mockInterests, 'Community Development'), tag(mockInterests, 'Youth Empowerment'), tag(mockInterests, 'Digital Skills')],
  profileCompleteness: 100,
  onboardingCompleted: true,
  createdAt: '2026-01-10T10:00:00Z',
};
