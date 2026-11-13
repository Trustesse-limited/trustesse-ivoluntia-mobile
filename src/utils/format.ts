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

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/** "11:00 AM" */
export const formatTime = (iso: string) => {
  const d = parse(iso);
  const h = d.getHours() % 12 || 12;
  return `${h}:${String(d.getMinutes()).padStart(2, '0')} ${d.getHours() < 12 ? 'AM' : 'PM'}`;
};

/** "Thu, Nov 12 · 11:00 AM" (meetings) */
export const formatDateTime = (iso: string) => {
  const d = parse(iso);
  return `${DAYS[d.getDay()]}, ${MONTHS[d.getMonth()]} ${d.getDate()} · ${formatTime(iso)}`;
};

/** "182 KB", "4.2 MB" */
export const formatFileSize = (bytes: number) =>
  bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;

/** "Nov 2" */
export const formatShortDate = (iso: string) => {
  const d = parse(iso);
  return `${MONTHS[d.getMonth()]} ${d.getDate()}`;
};

/** "10:00 AM – 12:00 PM" */
export const formatTimeRange = (startIso: string, endIso: string) => `${formatTime(startIso)} – ${formatTime(endIso)}`;

/** "Just now", "5m ago", "3h ago", "Yesterday", "4 days ago", then "Nov 2". */
export const formatRelative = (iso: string, now = Date.now()) => {
  const minutes = Math.floor((now - parse(iso).getTime()) / 60_000);
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days} days ago`;
  return formatShortDate(iso);
};

/** "1,000" */
export const formatNumber = (n: number) => n.toLocaleString('en-NG');

/** "Just now", "5 minutes ago", "1 hour ago", "Yesterday", "3 days ago", then "Nov 2" (notifications). */
export const formatTimeAgo = (iso: string, now: number) => {
  const minutes = Math.floor((now - parse(iso).getTime()) / 60_000);
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes} minute${minutes === 1 ? '' : 's'} ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? '' : 's'} ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days} days ago`;
  return formatShortDate(iso);
};

const ordinal = (n: number) => {
  const s = ['th', 'st', 'nd', 'rd'];
  const v = n % 100;
  return `${n}${s[(v - 20) % 10] ?? s[v] ?? s[0]}`;
};

/** "October 10th 2025" (Figma badge popup). */
export const formatDateOrdinal = (iso: string) => {
  const d = parse(iso);
  return `${MONTHS_LONG[d.getMonth()]} ${ordinal(d.getDate())} ${d.getFullYear()}`;
};
