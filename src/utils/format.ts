import type { Money } from '@/types';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTHS_LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/** Date-only strings ("2001-05-14") are read as local dates; full ISO strings as-is. */
const parse = (iso: string) => {
  if (/^\d{4}-\d{2}-\d{2}$/.test(iso)) {
    const [y, m, d] = iso.split('-').map(Number);
    return new Date(y, m - 1, d);
  }
  return new Date(iso);
};

/** "₦55,000" */
export const formatMoney = ({ amount }: Money) => `₦${amount.toLocaleString('en-NG')}`;

/** "Jul 30, 2026" */
export const formatDate = (iso: string) => {
  const d = parse(iso);
  return `${MONTHS[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
};

/** "September 06, 2026" */
export const formatDateLong = (iso: string) => {
  const d = parse(iso);
  return `${MONTHS_LONG[d.getMonth()]} ${String(d.getDate()).padStart(2, '0')}, ${d.getFullYear()}`;
};

/** "July 30 - Aug 20, 2026", the format used on program cards. */
export const formatDateRange = (startIso: string, endIso: string) => {
  const s = parse(startIso);
  const e = parse(endIso);
  const startLabel = `${MONTHS_LONG[s.getMonth()]} ${s.getDate()}`;
  const endLabel = `${MONTHS[e.getMonth()]} ${e.getDate()}, ${e.getFullYear()}`;
  return `${startLabel} - ${endLabel}`;
};

/** "Lagos, Nigeria" */
export const formatLocation = (l: { city?: string; state?: string; country?: string }) =>
  [l.city ?? l.state, l.country].filter(Boolean).join(', ');
