/**
 * Withdraw from a program (Flow 4.9–4.11). Figma: 3020:1410 (reason), 3229:8308 (confirm),
 * 4977:8262 (success). Reason → "Leave Program?" → "You've left the program".
 */
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { Button, Dialog, FormError, RadioOption, Screen, ScreenHeader, Text, TextField } from '@/components';
import { useWithdraw } from '@/features/programs/useParticipation';
import { getProgram, queryKeys } from '@/services';
import { spacing } from '@/theme';
import type { WithdrawReason } from '@/types';

const REASONS: { value: WithdrawReason; label: string }[] = [
  { value: 'schedule_conflict', label: 'My schedule changed' },
  { value: 'personal', label: 'Personal reasons' },
  { value: 'location', label: 'The location is too far' },
  { value: 'found_other', label: 'I found another opportunity' },
  { value: 'other', label: 'Other' },
];

type Step = 'confirm' | 'done' | null;

export default function Withdraw() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const program = useQuery({ queryKey: queryKeys.program(id), queryFn: () => getProgram(id) });
  const withdraw = useWithdraw(id);

  const [reason, setReason] = useState<WithdrawReason>();
  const [details, setDetails] = useState('');
  const [submitted, setSubmitted] = useState(false);
  // One dialog with changing content (see JoinDialogs for why).
  const [step, setStep] = useState<Step>(null);
  const [shown, setShown] = useState<Exclude<Step, null>>('confirm');
  if (step && step !== shown) setShown(step);

  const detailsRequired = reason === 'other' && !details.trim();
  const title = program.data?.title ?? 'this program';

  const next = () => {
    setSubmitted(true);
    if (!reason || detailsRequired) return;
    setStep('confirm');
  };

  const confirm = () =>
    withdraw.mutate(
      { reason: reason!, details: details.trim() || undefined },
      { onSuccess: () => setStep('done'), onError: () => setStep(null) },
    );

  const finish = () => {
    setStep(null);
    router.back();
  };

  return (
    <Screen
      keyboard
      header={<ScreenHeader title="Withdraw" back />}
      footer={<Button title="Withdraw" variant="danger" onPress={next} />}
    >
      <View style={styles.body}>
        <View style={styles.intro}>
          <Text variant="titleLarge">Why are you leaving?</Text>
          <Text variant="body" color="textSecondary">
            Tell the organizer of “{title}” why you’re withdrawing. It helps them plan.
          </Text>
        </View>

        <View style={styles.reasons} accessibilityRole="radiogroup">
          {REASONS.map((r) => (
            <RadioOption key={r.value} label={r.label} selected={reason === r.value} onPress={() => setReason(r.value)} />
          ))}
          {submitted && !reason && (
            <Text variant="caption" color="error">
              Please choose a reason.
            </Text>
          )}
        </View>

        <TextField
          label={reason === 'other' ? 'Tell us more' : 'Tell us more (optional)'}
          placeholder="Anything the organizer should know"
          multiline
          value={details}
          onChangeText={setDetails}
          maxLength={500}
          error={submitted && detailsRequired ? 'Please tell us a little more.' : undefined}
        />

        {withdraw.isError && <FormError message={withdraw.error.message} />}
      </View>

      <Dialog
        visible={step !== null}
        onClose={shown === 'done' ? finish : () => !withdraw.isPending && setStep(null)}
        dismissable={!withdraw.isPending}
        success={shown === 'done'}
        title={shown === 'done' ? 'You’ve Left the Program' : 'Leave Program?'}
        message={
          shown === 'done'
            ? 'We’re sorry to see you go. You can join again any time while the program is open.'
            : `Are you sure you want to leave “${title}”? Your spot may be given to another volunteer.`
        }
        actions={
          shown === 'done'
            ? [{ label: 'Ok', onPress: finish }]
            : [
                { label: 'Cancel', variant: 'outline', onPress: () => setStep(null) },
                { label: 'Leave', variant: 'danger', onPress: confirm, loading: withdraw.isPending },
              ]
        }
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { gap: spacing.xl },
  intro: { gap: spacing.sm },
  reasons: { gap: spacing.md },
});
