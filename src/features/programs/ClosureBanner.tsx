import { InfoBanner } from '@/components';
import type { Program } from '@/types';
import { formatDate } from '@/utils/format';

/** Why a program ended before its end date, or was cancelled (decision 16). Program and Activity details. */
export function ClosureBanner({ program: p }: { program: Program }) {
  const c = p.closure;
  if (!c) return null;
  const on = formatDate(c.at);
  if (c.kind === 'goals_achieved')
    return <InfoBanner tone="success" title="Completed early 🎉" message={`Every goal was achieved, so this program ended on ${on}. Thank you to everyone who took part.`} />;
  if (c.kind === 'ended_early')
    return <InfoBanner tone="warning" title={`This program ended early on ${on}`} message={c.reason ?? 'The organizer ended it before the planned date.'} />;
  return <InfoBanner tone="error" title={`Cancelled on ${on}`} message={c.reason ?? 'The organizer cancelled this program.'} />;
}
