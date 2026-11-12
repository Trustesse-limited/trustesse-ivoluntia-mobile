/**
 * Mock data for the More area (Flow 9) and My Impact / certificates (Flow 10).
 * Shapes match src/types; the real API replaces all of this.
 */
import type {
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

const summary = (id: string): ProgramSummary => {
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
  darkMode: false,
  emailNotifications: true,
  pushNotifications: true,
  smsNotifications: true,
  language: 'en',
  locationPreference: 'nearby',
  showDonationPrograms: true,
  showVolunteerPrograms: true,
};

export const mockPrivacy: PrivacySettings = {
  profileVisibility: 'public',
  twoFactorEnabled: true,
  showJoinedPrograms: true,
  shareActivityProgress: true,
};

const metric = (id: string, name: string, unit: string, icon: string) => ({ id, name, unit, icon });

export const mockImpactStats: ImpactStats = {
  programsCount: 10,
  donationsTotal: { amount: 55_000, currency: 'NGN' },
  certificatesCount: 4,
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
  { id: 'ih-1', kind: 'donation', program: summary('prg-water'), summary: 'Contributed ₦5,000 towards boreholes', date: '2026-10-30T10:00:00Z' },
  { id: 'ih-2', kind: 'volunteered', program: summary('prg-trees'), summary: 'Helped plant 10 trees', date: '2026-09-06T14:00:00Z' },
  { id: 'ih-3', kind: 'volunteered', program: summary('prg-vaccine'), summary: 'Delivered 200 doses of vaccine', date: '2026-08-20T16:00:00Z' },
  { id: 'ih-4', kind: 'volunteered', program: summary('prg-books'), summary: 'Tutored 6 students in reading', date: '2026-06-30T16:00:00Z' },
];

export const mockBadges: Badge[] = [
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
  { id: 'cert-1', program: summary('prg-extra-1'), recipientName: name, hours: 8, issuedAt: '2026-10-30T10:00:00Z', downloadUrl: SAMPLE_PDF },
  { id: 'cert-2', program: summary('prg-water'), recipientName: name, hours: 24, issuedAt: '2026-10-12T10:00:00Z', downloadUrl: SAMPLE_PDF },
  { id: 'cert-3', program: summary('prg-trees'), recipientName: name, hours: 6, issuedAt: '2026-09-07T10:00:00Z', downloadUrl: SAMPLE_PDF },
  { id: 'cert-4', program: summary('prg-vaccine'), recipientName: name, hours: 88, issuedAt: '2026-08-21T10:00:00Z', downloadUrl: SAMPLE_PDF },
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
