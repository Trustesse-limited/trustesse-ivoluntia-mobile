/**
 * Support & legal (Flow 9.8, mocked). Planned endpoints:
 *   GET  /api/faqs                         → Faq[]           (managed by the iVoluntia team)
 *   POST /api/support/messages  { subject, message }  → 201 (reply by email)
 *   POST /api/support/problems  { category, description }  → 201 (device / app version added by the app later)
 *   GET  /api/legal/{terms|privacy|guidelines}  → LegalDocument
 */
import { mockFaqs, mockLegal } from '@/mocks/account';
import { ApiError, type Faq, type LegalDocument, type LegalSlug, type ReportProblemRequest, type SupportMessageRequest } from '@/types';
import { mockRequest } from './client';

export const getFaqs = (): Promise<Faq[]> => mockRequest(() => mockFaqs);

export function sendSupportMessage({ subject, message }: SupportMessageRequest): Promise<void> {
  return mockRequest(() => {
    if (!subject.trim() || message.trim().length < 10) throw new ApiError('Please add a subject and a short message.', 422, 'validation_failed');
  });
}

export function reportProblem({ description }: ReportProblemRequest): Promise<void> {
  return mockRequest(() => {
    if (description.trim().length < 10) throw new ApiError('Please describe the problem in a few words.', 422, 'validation_failed');
  });
}

export const getLegalDocument = (slug: LegalSlug): Promise<LegalDocument> => mockRequest(() => mockLegal[slug]);
