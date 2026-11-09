import { StyleSheet, View } from 'react-native';
import { Button, Icon, Text } from '@/components';
import { spacing } from '@/theme';
import type { Program } from '@/types';

/**
 * The bottom call-to-action of Program details. It depends on the program and on the
 * volunteer's participation:
 * - donation program        → "Donate"                         (details built in Flow 6)
 * - ended / cancelled       → disabled "Program ended"         (decision 4)
 * - not joined              → "Join Now"                       (Figma 4.1)
 * - request pending         → disabled "Pending request" + "Cancel request" (Figma 4.2)
 * - participant             → "You're a participant" + "Leave program" (Figma 4.3)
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
  if (program.kind === 'donation') return <Button title="Donate" leftIcon="donation" onPress={onDonate} />;
  if (program.status === 'cancelled') return <Button title="Program cancelled" disabled />;

  const status = program.myParticipation?.status;
  if (status === 'approved') {
    return (
      <View style={styles.stack}>
        <View style={styles.badge}>
          <Icon name="check-circle" size={18} color="success" />
          <Text variant="bodyStrong">You’re a participant</Text>
        </View>
        {program.status !== 'completed' && <Button title="Leave program" variant="outline" onPress={onLeave} />}
      </View>
    );
  }
  if (program.status === 'completed') return <Button title="Program ended" disabled />;
  if (status === 'pending') {
    return (
      <View style={styles.stack}>
        <Button title="Request under review" leftIcon="clock" disabled />
        <Button title="Cancel request" variant="ghost" size="md" fullWidth onPress={onCancelRequest} />
      </View>
    );
  }
  return <Button title="Join Now" onPress={onJoin} />;
}

const styles = StyleSheet.create({
  stack: { gap: spacing.sm },
  badge: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm },
});
