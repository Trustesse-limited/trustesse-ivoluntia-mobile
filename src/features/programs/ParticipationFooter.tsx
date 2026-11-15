import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, Icon, Text } from '@/components';
import { spacing } from '@/theme';
import type { Program } from '@/types';
import { formatShortDate } from '@/utils/format';
import { isWaitlist } from '@/utils/participation';

/**
 * The bottom call-to-action of Program details. It depends on the program and on the
 * volunteer's participation:
 * - donation program        → "Donate"                         (details built in Flow 6)
 * - ended / cancelled       → disabled "Program ended"         (decision 4)
 * - not joined              → "Join Now"                       (Figma 4.1)
 * - request under review    → disabled "Request under review" + "Cancel request" (Figma 4.2)
 * - participant             → "You're a participant" + "Leave program" (Figma 4.3)
 * Full programs (admin limit reached) show a disabled "Program full" (decision 17).
 * Programs that haven't started use waiting-list wording (decision 14).
 * Volunteer programs that also accept donations get a "Donate" button beside the main one.
 */
export function ParticipationFooter({
  program,
  onJoin,
  onDonate,
  onCancelRequest,
  onLeave,
}: {
  program: Program;
  onJoin: () => void;
  onDonate: () => void;
  onCancelRequest: () => void;
  onLeave: () => void;
}) {
  if (program.kind === 'donation')
    return program.status === 'completed' || program.status === 'cancelled' ? (
      <Button title="Donations closed" disabled />
    ) : (
      <Button title="Donate" leftIcon="donation" onPress={onDonate} />
    );
  if (program.status === 'cancelled') return <Button title="Program cancelled" disabled />;

  const canDonate = program.acceptsDonations && program.status !== 'completed';
  const donate = <Button title="Donate" variant="outline" leftIcon="donation" fullWidth={false} style={styles.donate} onPress={onDonate} />;
  /** The main button, with Donate beside it when the program accepts donations. */
  const withDonate = (main: ReactNode) =>
    canDonate ? (
      <View style={styles.row}>
        <View style={styles.flex}>{main}</View>
        {donate}
      </View>
    ) : (
      main
    );

  const status = program.myParticipation?.status;
  const waitlist = isWaitlist(program);
  if (status === 'approved' || status === 'completed') {
    return (
      <View style={styles.stack}>
        <View style={styles.badge}>
          <Icon name="check-circle" size={18} color="success" />
          <Text variant="bodyStrong">{waitlist ? `You’re approved · starts ${formatShortDate(program.startDate)}` : 'You’re a participant'}</Text>
        </View>
        {program.status !== 'completed' ? withDonate(<Button title="Leave program" variant="outline" onPress={onLeave} />) : null}
      </View>
    );
  }
  if (program.status === 'completed') return <Button title="Program ended" disabled />;
  if (status === 'pending') {
    return (
      <View style={styles.stack}>
        {withDonate(<Button title={waitlist ? 'On the waiting list' : 'Request under review'} leftIcon="clock" disabled />)}
        <Button title={waitlist ? 'Leave waiting list' : 'Cancel request'} variant="ghost" size="md" fullWidth onPress={onCancelRequest} />
      </View>
    );
  }
  const full = program.maxVolunteers != null && program.participantsCount >= program.maxVolunteers;
  if (full) return withDonate(<Button title="Program full" leftIcon="users" disabled />);
  return withDonate(<Button title={program.isChallenge ? 'Join Challenge' : waitlist ? 'Join waiting list' : 'Join Now'} onPress={onJoin} />);
}

const styles = StyleSheet.create({
  stack: { gap: spacing.sm },
  row: { flexDirection: 'row', gap: spacing.sm },
  flex: { flex: 1 },
  donate: { paddingHorizontal: spacing.lg },
  badge: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm },
});
