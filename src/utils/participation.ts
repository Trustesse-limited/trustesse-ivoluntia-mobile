import type { PillTone } from '@/components';
import type { Program, ProgramSummary } from '@/types';

/**
 * Decision 14: joining a published program that hasn't started yet puts you on its
 * waiting list. The admin reviews the waiting list before the start; when the program
 * starts (start date, or the admin starts it early), approved people become volunteers.
 */
export const isWaitlist = (p: Pick<Program, 'status'>) => p.status === 'upcoming';

/** Badge on program cards ("Cancelled", "Joined", "Waiting list", "Under review", "Not approved"). */
export function participationBadge(p: Pick<ProgramSummary, 'status' | 'myParticipation'>): { label: string; tone: PillTone } | undefined {
  if (p.status === 'cancelled') return { label: 'Cancelled', tone: 'neutral' };
  const s = p.myParticipation?.status;
  if (!s) return undefined;
  if (isWaitlist(p) && (s === 'pending' || s === 'approved'))
    return s === 'approved' ? { label: 'Waiting list ✓', tone: 'success' } : { label: 'Waiting list', tone: 'warning' };
  if (s === 'approved' || s === 'completed') return { label: 'Joined', tone: 'success' };
  if (s === 'pending') return { label: 'Under review', tone: 'warning' };
  if (s === 'rejected') return { label: 'Not approved', tone: 'error' };
  return undefined;
}
