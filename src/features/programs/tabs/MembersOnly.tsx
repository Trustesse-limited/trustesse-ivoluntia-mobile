import { EmptyState } from '@/components';
import type { Program } from '@/types';

/** What the Updates / Events / Resources tabs show to people who aren't approved participants. */
export function MembersOnly({ program, what }: { program: Program; what: string }) {
  const pending = program.myParticipation?.status === 'pending';
  if (program.kind === 'donation')
    return (
      <EmptyState
        icon="lock"
        title="For donors"
        message={`Make a donation to see ${what} from the organizer and follow how your gift is used.`}
      />
    );
  return (
    <EmptyState
      icon="lock"
      title="For participants only"
      message={
        pending
          ? `You’ll see ${what} here once the organizer approves your request.`
          : `Join this program to see ${what} from the organizer.`
      }
    />
  );
}
