/**
 * Mock data for the More area (Flow 9) and My Impact / certificates (Flow 10).
 * Shapes match src/types; the real API replaces all of this.
 */
import type {
  AppNotification,
  Badge,
  Certificate,
  Faq,
  ImpactHistoryItem,
  ImpactStats,
  LegalDocument,
  PrivacySettings,
  Program,
  ProgramSummary,
  UserPreferences,
} from '@/types';
import { mockPrograms, mockUser } from './data';

export const programSummary = (id: string): ProgramSummary => {
  const p = mockPrograms.find((x) => x.id === id) as Program;
  return {
    id: p.id,
    kind: p.kind,
    title: p.title,
    organization: p.organization,
    coverImageUrl: p.coverImageUrl,
    images: p.images,
    isPromoted: p.isPromoted,
    startDate: p.startDate,
    endDate: p.endDate,
    location: p.location,
    status: p.status,
    isFavourite: p.isFavourite,
    unreadUpdatesCount: p.unreadUpdatesCount,
  };
};

export const mockPreferences: UserPreferences = {
  theme: 'system',
  emailNotifications: true,
  pushNotifications: true,
  smsNotifications: true,
  language: 'en',
  locationPreference: 'nearby',
  showDonationPrograms: true,
  showVolunteerPrograms: true,
  matchNotifications: true,
};

export const mockPrivacy: PrivacySettings = {
  profileVisibility: 'public',
  twoFactorEnabled: true,
  showJoinedPrograms: true,
  shareActivityProgress: true,
  allowInvites: true,
};

const metric = (id: string, name: string, unit: string, icon: string) => ({ id, name, unit, icon });

export const mockImpactStats: ImpactStats = {
  programsCount: 10,
  donationsTotal: { amount: 55_000, currency: 'NGN' },
  certificatesCount: 5,
  hoursTotal: 126,
  badgesCount: 5,
  topVolunteer: true,
  totals: [
    { metric: metric('trees_planted', 'Trees Planted', 'trees', 'tree'), amount: 50 },
    { metric: metric('families_reached', 'Families Reached', 'families', 'users'), amount: 200 },
    { metric: metric('doses_delivered', 'Vaccinations Delivered', 'doses', 'vaccine'), amount: 2_000 },
  ],
};

export const mockImpactHistory: ImpactHistoryItem[] = [
  { id: 'ih-1', kind: 'donation', program: programSummary('prg-water'), summary: 'Contributed ₦5,000 towards boreholes', date: '2026-10-30T10:00:00Z' },
  { id: 'ih-2', kind: 'volunteered', program: programSummary('prg-trees'), summary: 'Helped plant 10 trees', date: '2026-09-06T14:00:00Z' },
  { id: 'ih-3', kind: 'volunteered', program: programSummary('prg-vaccine'), summary: 'Delivered 200 doses of vaccine', date: '2026-08-20T16:00:00Z' },
  { id: 'ih-4', kind: 'volunteered', program: programSummary('prg-books'), summary: 'Tutored 6 students in reading', date: '2026-06-30T16:00:00Z' },
];

/** From the Figma badge popup (5403:8536). */
export const volunteerStar: Badge = {
  id: 'b-star',
  name: 'Volunteer Star',
  description: 'Awarded for exceptional volunteer commitment',
  category: 'recognition',
  earnedAt: '2025-10-10T12:00:00Z',
};

export const mockBadges: Badge[] = [
  volunteerStar,
  { id: 'b-first', name: 'First Step', description: 'Complete your first program', category: 'milestone', earnedAt: '2026-06-30T16:00:00Z' },
  { id: 'b-top', name: 'Top Volunteer', description: 'Recognised by an organization for outstanding work', category: 'recognition', earnedAt: '2026-08-21T10:00:00Z' },
  { id: 'b-hours-100', name: 'Century', description: 'Volunteer 100 hours', category: 'hours', earnedAt: '2026-09-07T10:00:00Z' },
  { id: 'b-donor', name: 'Giver', description: 'Make your first donation', category: 'donor', earnedAt: '2026-10-30T10:00:00Z' },
  { id: 'b-eco', name: 'Eco Champion', description: 'Complete 3 Environment programs', category: 'cause', earnedAt: '2026-09-06T14:00:00Z' },
  { id: 'b-5', name: 'Regular', description: 'Complete 5 programs', category: 'milestone', progress: { current: 4, target: 5 } },
  { id: 'b-hours-250', name: 'Dedicated', description: 'Volunteer 250 hours', category: 'hours', progress: { current: 126, target: 250 } },
  { id: 'b-recruiter', name: 'Recruiter', description: '3 people join through your shared links', category: 'recruiter', progress: { current: 1, target: 3 } },
];

const name = `${mockUser.firstName} ${mockUser.lastName}`;
const SAMPLE_PDF = 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf';

export const mockCertificates: Certificate[] = [
  { id: 'cert-1', program: programSummary('prg-extra-1'), recipientName: name, hours: 8, issuedAt: '2026-10-30T10:00:00Z', downloadUrl: SAMPLE_PDF },
  { id: 'cert-2', program: programSummary('prg-water'), recipientName: name, hours: 24, issuedAt: '2026-10-12T10:00:00Z', downloadUrl: SAMPLE_PDF },
  { id: 'cert-3', program: programSummary('prg-trees'), recipientName: name, hours: 6, issuedAt: '2026-09-07T10:00:00Z', downloadUrl: SAMPLE_PDF },
  { id: 'cert-4', program: programSummary('prg-vaccine'), recipientName: name, hours: 88, issuedAt: '2026-08-21T10:00:00Z', downloadUrl: SAMPLE_PDF },
  // Books for Change (completed in the mock, decision 16): opened from its Activity details.
  { id: 'cert-5', program: programSummary('prg-books'), recipientName: name, hours: 40, issuedAt: mockPrograms.find((x) => x.id === 'prg-books')!.endDate, downloadUrl: SAMPLE_PDF },
];

export const mockFaqs: Faq[] = [
  { id: 'f1', category: 'Joining', question: 'How do I join a program?', answer: 'Open a program and tap Join Now (or Join waiting list if it hasn’t started). Tell the organizer how many hours you can give and add any documents they ask for. Every request is reviewed by the organizer, and you’ll be notified of their decision.' },
  { id: 'f2', category: 'Joining', question: 'What is the waiting list?', answer: 'Programs that haven’t started yet collect requests on a waiting list. The organizer reviews them before the start, and approved people become volunteers when the program starts.' },
  { id: 'f3', category: 'Joining', question: 'Why was my request not approved?', answer: 'Organizers choose volunteers based on their needs, such as skills, availability or the number of spots. You can request to join again or try another program.' },
  { id: 'f4', category: 'Donations', question: 'Do I need to join a program to donate?', answer: 'No. Anyone can donate to a donation program, a volunteer program that accepts donations, or to iVoluntia itself.' },
  { id: 'f5', category: 'Donations', question: 'Is my payment secure?', answer: 'Payments are handled by licensed providers (Paystack, Flutterwave, Interswitch). iVoluntia never sees or stores your card details.' },
  { id: 'f6', category: 'Impact', question: 'How are my hours counted?', answer: 'Organizers mark attendance for each event or session. Your hours are the length of the sessions you attended.' },
  { id: 'f7', category: 'Impact', question: 'When do I get a certificate?', answer: 'When a program you completed ends, your certificate appears under My Impact → Certification, with your hours.' },
  { id: 'f8', category: 'Account', question: 'How do I delete my account?', answer: 'Go to More → Security & Privacy → Delete Account. This permanently removes your profile; certificates and donation receipts can’t be recovered afterwards.' },
];

const LOREM =
  'This is placeholder text until the final document is provided. It explains, in plain language, what iVoluntia does with your information, what you agree to when you use the app, and how to contact us with questions.';

export const mockLegal: Record<LegalDocument['slug'], LegalDocument> = {
  terms: {
    slug: 'terms',
    title: 'Terms & Conditions',
    updatedAt: '2026-10-01T00:00:00Z',
    sections: [
      { heading: '1. Using iVoluntia', body: LOREM },
      { heading: '2. Volunteering', body: LOREM },
      { heading: '3. Donations and payments', body: LOREM },
      { heading: '4. Your account', body: LOREM },
    ],
  },
  privacy: {
    slug: 'privacy',
    title: 'Privacy Policy',
    updatedAt: '2026-10-01T00:00:00Z',
    sections: [
      { heading: 'What we collect', body: LOREM },
      { heading: 'How we use it', body: LOREM },
      { heading: 'Who we share it with', body: LOREM },
      { heading: 'Your choices', body: LOREM },
    ],
  },
  guidelines: {
    slug: 'guidelines',
    title: 'Community Guidelines',
    updatedAt: '2026-10-01T00:00:00Z',
    sections: [
      { heading: 'Be respectful', body: LOREM },
      { heading: 'Show up', body: LOREM },
      { heading: 'Keep people safe', body: LOREM },
    ],
  },
};

// ---------- Notifications (Flow 7, decision 28) ----------
const HOUR = 60 * 60 * 1000;
const ago = (hours: number) => new Date(Date.now() - hours * HOUR).toISOString();

export const mockNotifications: AppNotification[] = [
  // Today
  {
    id: 'n-11', type: 'program_invite', title: 'You’re invited!', read: false, createdAt: ago(0.5),
    body: 'The Gates Foundation invited you to join Global Health: Accelerating Vaccine Equity Initiative. Because you were invited, your request is approved straight away.',
    link: '/programs/prg-vaccine?invite=INV-GATES7', actionLabel: 'View invitation',
  },
  {
    id: 'n-12', type: 'program_match', title: 'A new program matches your interests', read: false, createdAt: ago(3),
    body: 'Clean Your Street Challenge: an iVoluntia challenge in Community Development. Join instantly and do it wherever you are.',
    link: '/programs/prg-extra-10', actionLabel: 'View program',
  },
  {
    id: 'n-1', type: 'badge', title: 'New Badge Unlocked', read: false, createdAt: ago(1),
    body: 'You’ve unlocked the Volunteer Star badge for exceptional volunteer commitment. Keep it up!',
    actionLabel: 'View badge', badge: volunteerStar,
  },
  {
    id: 'n-2', type: 'donation', title: 'Donation confirmed', read: false, createdAt: ago(1.2),
    body: 'Thank you for your donation of ₦5,000 to Clean Water for Rural Communities.',
    link: '/programs/prg-water', actionLabel: 'View program',
  },
  {
    id: 'n-3', type: 'program_update', title: 'New update: Clean Water', read: true, createdAt: ago(5),
    body: '4 of 10 boreholes drilled. Thanks to your donations, four communities now have clean water close to home.',
    link: '/programs/prg-water?tab=updates', actionLabel: 'Read update',
  },
  // Yesterday
  {
    id: 'n-4', type: 'security', title: 'Password Updated', read: true, createdAt: ago(26),
    body: 'Your account password was successfully changed. If this wasn’t you, contact support right away.',
    link: '/support/contact', actionLabel: 'Contact support',
  },
  {
    id: 'n-5', type: 'certificate', title: 'Certificate earned', read: false, createdAt: ago(28),
    body: 'You’ve earned a certificate for completing Greening the Future: Community Tree Planting Drive.',
    link: '/certificates/cert-3', actionLabel: 'View certificate',
  },
  // Last week
  {
    id: 'n-6', type: 'program_impact', title: 'Program Impact', read: true, createdAt: ago(24 * 3),
    body: 'Greening the Future has successfully planted 200 trees. Thank you for being part of it!',
    link: '/programs/prg-trees', actionLabel: 'View program',
  },
  {
    id: 'n-7', type: 'participation_approved', title: 'Request approved', read: true, createdAt: ago(24 * 4),
    body: 'You’re now a volunteer in Youth Digital Skills Bootcamp. Check the Updates and Events tabs to get ready.',
    link: '/programs/prg-extra-2', actionLabel: 'View program',
  },
  {
    id: 'n-8', type: 'rate_reminder', title: 'How was Books for Change?', read: true, createdAt: ago(24 * 5),
    body: 'The program has ended. Rate your experience to help other volunteers and the organizer.',
    link: '/programs/prg-books/rate', actionLabel: 'Rate program',
  },
  // Earlier
  {
    id: 'n-9', type: 'program_cancelled', title: 'Program cancelled', read: true, createdAt: ago(24 * 9),
    body: 'Lagos City Marathon Water Station was cancelled: the marathon has been postponed by the state government.',
    link: '/programs/prg-extra-9', actionLabel: 'View details',
  },
  {
    id: 'n-10', type: 'participation_rejected', title: 'Request not approved', read: true, createdAt: ago(24 * 12),
    body: 'Your request to join Beach Clean-up wasn’t approved this time. There are many other programs looking for volunteers.',
    link: '/home', actionLabel: 'Browse programs',
  },
];
