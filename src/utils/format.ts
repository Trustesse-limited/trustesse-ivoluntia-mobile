import type { Money } from '@/types';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTHS_LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/** "₦55,000" */
export const formatMoney = ({ amount }: Money) => `₦${amount.toLocaleString('en-NG')}`;

/** "Jul 30, 2026" */
export const formatDate = (iso: string) => {
  const d = new Date(iso);
  return `${MONTHS[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
};

/** "September 06, 2026" */
export const formatDateLong = (iso: string) => {
  const d = new Date(iso);
  return `${MONTHS_LONG[d.getMonth()]} ${String(d.getDate()).padStart(2, '0')}, ${d.getFullYear()}`;
};

/** "July 30 - Aug 20, 2026", the format used on program cards. */
export const formatDateRange = (startIso: string, endIso: string) => {
  const s = new Date(startIso);
  const e = new Date(endIso);
  const startLabel = `${MONTHS_LONG[s.getMonth()]} ${s.getDate()}`;
  const endLabel = `${MONTHS[e.getMonth()]} ${e.getDate()}, ${e.getFullYear()}`;
  return `${startLabel} - ${endLabel}`;
};

/** "Lagos, Nigeria" */
export const formatLocation = (l: { city?: string; state?: string; country?: string }) =>
  [l.city ?? l.state, l.country].filter(Boolean).join(', ');
