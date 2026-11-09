import type { Interest, Organization, Program, Qualification, QualificationType, Skill, UploadRules, User, Volunteer } from '@/types';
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
    causes: [tag(mockInterests, 'Community Development'), tag(mockInterests, 'Environment')],
    verified: true,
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
  },
];

const orgRef = (id: string) => {
  const o = mockOrganizations.find((x) => x.id === id)!;
  return { id: o.id, name: o.name, logoUrl: o.logoUrl };
};

const avatars = [img('avatar1'), img('avatar1'), img('avatar2'), img('avatar3')];
const lorem =
  'Lorem ipsum urna integer suspendisse fames egestas dignissim accumsan nisl cras feugiat in mattis elit felis nullam porta orci odio.';

export const mockPrograms: Program[] = [
  {
    id: 'prg-vaccine',
    kind: 'volunteer',
    title: 'Global Health: Accelerating Vaccine Equity Initiative',
    organization: orgRef('org-gates'),
    coverImageUrl: img('programHealth'),
    startDate: '2026-07-30T09:00:00Z',
    endDate: '2026-08-20T16:00:00Z',
    schedule: '9:00 AM - 4:00 PM',
    location: { country: 'Nigeria', state: 'Lagos', city: 'Lagos', address: 'Primary Healthcare Centre, Ikeja, Lagos' },
    isRemote: false,
    status: 'active',
    joinPolicy: 'approval_required',
    description: lorem,
    goals: [
      'Provide 1,000 free vaccines to children in rural areas.',
      'Train 200 community health workers.',
      'Reduce malaria cases in the region by 30% within a year.',
    ],
    skillsRequired: ['Campaign Support', 'Community Development', 'Youth Empowerment', 'Drug Abuse', 'Human Right']
      .map((n) => tag([...mockSkills, ...mockInterests], n)),
    interests: [tag(mockInterests, 'Health & Wellness')],
    directions: 'Enter through the main gate on Obafemi Awolowo Way; report to the volunteer desk.',
    preparations: ['Wear comfortable shoes', 'Bring a valid ID', 'Arrive 15 minutes early'],
    participantsCount: 12,
    participantAvatars: avatars,
    averageRating: 3,
    requiredQualifications: [qType('qt-cv'), qType('qt-cert')],
    requiresMeeting: true,
    isFavourite: true,
  },
  {
    id: 'prg-water',
    kind: 'donation',
    title: 'Clean Water for Rural Communities',
    organization: orgRef('org-hopespring'),
    coverImageUrl: img('programWater'),
    startDate: '2026-07-30T09:00:00Z',
    endDate: '2026-08-20T16:00:00Z',
    location: { country: 'Nigeria', state: 'Oyo', city: 'Oyo' },
    isRemote: false,
    status: 'active',
    joinPolicy: 'open',
    description: lorem,
    goals: ['Drill 10 boreholes', 'Serve 5,000 residents with clean water'],
    skillsRequired: [],
    interests: [tag(mockInterests, 'Community Development')],
    participantsCount: 10,
    participantAvatars: avatars,
    requiredQualifications: [],
    requiresMeeting: false,
    averageRating: 4,
    donationGoal: { amount: 2_000_000, currency: 'NGN' },
    donationRaised: { amount: 1_250_000, currency: 'NGN' },
    isFavourite: false,
  },
  {
    id: 'prg-trees',
    kind: 'volunteer',
    title: 'Greening the Future: Community Tree Planting Drive',
    organization: orgRef('org-greenearth'),
    coverImageUrl: img('programTrees'),
    startDate: '2026-09-06T08:00:00Z',
    endDate: '2026-09-06T14:00:00Z',
    schedule: '8:00 AM - 2:00 PM',
    location: { country: 'Nigeria', state: 'Oyo', city: 'Ibadan' },
    isRemote: false,
    status: 'upcoming',
    joinPolicy: 'open',
    description: lorem,
    goals: ['Plant 500 trees', 'Engage 100 local volunteers'],
    skillsRequired: [tag(mockSkills, 'Event Planning')],
    interests: [tag(mockInterests, 'Environment'), tag(mockInterests, 'Climate Change')],
    participantsCount: 34,
    participantAvatars: avatars,
    requiredQualifications: [],
    requiresMeeting: false,
    averageRating: 5,
    isFavourite: false,
  },
  {
    id: 'prg-books',
    kind: 'volunteer',
    title: 'Books for Change: Volunteer Tutoring and Mentorship Program',
    organization: orgRef('org-gates'),
    coverImageUrl: img('programBooks'),
    startDate: '2026-05-01T09:00:00Z',
    endDate: '2026-06-30T16:00:00Z',
    location: { country: 'Nigeria', state: 'Lagos', city: 'Lagos' },
    isRemote: true,
    status: 'completed',
    joinPolicy: 'open',
    description: lorem,
    goals: ['Help 50 students improve their reading'],
    skillsRequired: [tag(mockSkills, 'Teaching'), tag(mockSkills, 'Mentoring')],
    interests: [tag(mockInterests, 'Education')],
    participantsCount: 22,
    participantAvatars: avatars,
    requiredQualifications: [],
    requiresMeeting: false,
    averageRating: 4,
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
  /** Joining needs organizer approval (default: open). */
  approval?: boolean;
  quals?: string[];
  meeting?: boolean;
}[] = [
  { title: 'Community Health Outreach – Ibadan', org: 'org-gates', image: 'programHealth', state: 'Oyo', city: 'Ibadan', interests: ['Health & Wellness'], days: [0, 0] },
  { title: 'Youth Digital Skills Bootcamp', org: 'org-greenearth', image: 'programBooks', state: 'Lagos', city: 'Yaba', interests: ['Digital Skills', 'Youth Empowerment'], days: [1, 5] },
  { title: 'Beach Clean-up: Elegushi to Lekki', org: 'org-greenearth', image: 'programTrees', state: 'Lagos', city: 'Lekki', interests: ['Environment', 'Climate Change'], days: [3, 3] },
  { title: 'Food Bank Packing Day', org: 'org-hopespring', image: 'programWater', state: 'FCT - Abuja', city: 'Abuja', interests: ['Food', 'Community Development'], days: [5, 5] },
  { title: 'Girls in STEM Mentorship', org: 'org-gates', image: 'programBooks', state: 'Lagos', city: 'Ikeja', interests: ['Equal STEM', 'Women & Girls', 'Education'], days: [9, 60], remote: true, approval: true, quals: ['qt-cv'] },
  { title: 'Flood Relief Supplies Drive', org: 'org-hopespring', image: 'programWater', state: 'Kogi', city: 'Lokoja', interests: ['Disaster Relief'], days: [-3, 20], kind: 'donation' },
  { title: 'Elderly Care Home Visits', org: 'org-hopespring', image: 'programHealth', state: 'Rivers', city: 'Port Harcourt', interests: ['Elderly Care'], days: [14, 14], approval: true, meeting: true },
  { title: 'Mental Health Awareness Walk', org: 'org-gates', image: 'programTrees', state: 'Kano', city: 'Kano', interests: ['Mental Health', 'Health & Wellness'], days: [25, 25], approval: true, quals: ['qt-cert', 'qt-id'] },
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
    startDate: at(s),
    endDate: at(e, 16),
    status: statusFor(s, e),
    location: { country: 'Nigeria', countryCode: 'NG', state: x.state, city: x.city },
    isRemote: !!x.remote,
    joinPolicy: x.approval ? 'approval_required' : 'open',
    requiredQualifications: (x.quals ?? []).map(qType),
    requiresMeeting: !!x.meeting,
    interests: x.interests.map((n) => tag(mockInterests, n)),
    participantsCount: 5 + i * 3,
    isFavourite: false,
    donationGoal: x.kind === 'donation' ? { amount: 1_500_000, currency: 'NGN' } : undefined,
    donationRaised: x.kind === 'donation' ? { amount: 420_000, currency: 'NGN' } : undefined,
  });
});

// ---------- Starting participations (so every details state can be tried) ----------
// Youth Digital Skills Bootcamp: already a participant.
// Elderly Care Home Visits: request pending, meeting already scheduled on the web.
const participate = (id: string, p: NonNullable<Program['myParticipation']>) => {
  mockPrograms.find((x) => x.id === id)!.myParticipation = p;
};
participate('prg-extra-2', { id: 'part-1', status: 'approved' });
participate('prg-extra-7', {
  id: 'part-2',
  status: 'pending',
  meeting: { status: 'scheduled', scheduledAt: at(3, 11), durationMinutes: 30, joinUrl: 'https://meet.google.com/abc-defg-hij' },
});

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
