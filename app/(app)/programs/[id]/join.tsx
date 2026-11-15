/**
 * Join Program (not in Figma). Opened by "Join Now" / "Join waiting list".
 * 1. Your availability: hours + day / week / month / year (decision 25), always.
 * 2. Documents (BRD): one card per required type, only if the program asks for them.
 * "Continue" opens the usual Join confirm popup (3198:8034).
 */
import { useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { Button, ListCardSkeleton, QueryState, Screen, ScreenHeader, Text, InfoBanner } from '@/components';
import { JoinDialogs, type JoinStep } from '@/features/programs/JoinDialogs';
import { isAlreadyJoined, useJoinProgram } from '@/features/programs/useParticipation';
import { uploadRulesHint } from '@/features/qualifications/pickDocument';
import { AvailabilityField, availabilityError } from '@/features/programs/AvailabilityField';
import { RequirementPicker } from '@/features/qualifications/RequirementPicker';
import { getProgram, qualificationService, queryKeys } from '@/services';
import { spacing } from '@/theme';
import type { AvailabilityPeriod, ID, Program, Qualification, UploadRules } from '@/types';

export default function JoinWithDocuments() {
  // `invite`: from an organization's invitation link (decision 33).
  const { id, invite } = useLocalSearchParams<{ id: string; invite?: string }>();
  const program = useQuery({ queryKey: queryKeys.program(id), queryFn: () => getProgram(id) });
  const saved = useQuery({ queryKey: queryKeys.myQualifications, queryFn: qualificationService.getMyQualifications });
  const rules = useQuery({ queryKey: queryKeys.uploadRules, queryFn: qualificationService.getUploadRules, staleTime: Infinity });

  // Combine the three queries into one for QueryState (loading / error / ready).
  const all = {
    data: program.data && saved.data && rules.data ? { program: program.data, saved: saved.data, rules: rules.data } : undefined,
    isPending: program.isPending || saved.isPending || rules.isPending,
    isError: program.isError || saved.isError || rules.isError,
    error: program.error ?? saved.error ?? rules.error,
    refetch: () => Promise.all([program.refetch(), saved.refetch(), rules.refetch()]),
  };

  if (all.data) return <JoinForm {...all.data} inviteCode={invite} />;
  return (
    <Screen header={<ScreenHeader title="Join Program" back />}>
      <QueryState
        query={all}
        loading={
          <View style={styles.list}>
            <ListCardSkeleton />
            <ListCardSkeleton />
          </View>
        }
      >
        {() => null}
      </QueryState>
    </Screen>
  );
}

function JoinForm({ program, saved, rules, inviteCode }: { program: Program; saved: Qualification[]; rules: UploadRules; inviteCode?: string }) {
  const join = useJoinProgram(program.id);
  // iVoluntia challenges (decision 33): no hours to offer, no review.
  const challenge = !!program.isChallenge;
  const [step, setStep] = useState<JoinStep>(null);
  const [picks, setPicks] = useState<Record<ID, ID>>({});
  const [hours, setHours] = useState('');
  const [per, setPer] = useState<AvailabilityPeriod>('week');
  const [touched, setTouched] = useState(false);
  const needsDocs = program.requiredQualifications.length > 0;

  // Default to the newest saved file of each type until the volunteer picks one.
  const selectedFor = (typeId: ID) => picks[typeId] ?? saved.find((q) => q.type.id === typeId)?.id;
  const selectedIds = program.requiredQualifications.map((t) => selectedFor(t.id));
  const missing = selectedIds.filter((x) => !x).length;
  const hoursInvalid = !challenge && !!availabilityError(hours, per);

  const next = () => {
    setTouched(true);
    if (hoursInvalid || missing) return;
    setStep('confirm');
  };

  const confirm = () =>
    join.mutate({ qualificationIds: selectedIds as ID[], availability: challenge ? undefined : { hours: Number(hours), per }, inviteCode }, {
      // Challenges and valid invitations are approved straight away.
      onSuccess: (p) => setStep(p.myParticipation?.status === 'approved' ? 'approved' : 'pending'),
      onError: (e) => {
        if (isAlreadyJoined(e)) return setStep('already');
        setStep(null);
        Alert.alert('Couldn’t join', e.message);
      },
    });

  return (
    <Screen
      header={<ScreenHeader title="Join Program" back />}
      footer={
        <Button title={missing ? `Add ${missing} more document${missing > 1 ? 's' : ''}` : 'Continue'} disabled={missing > 0} onPress={next} />
      }
    >
      <View style={styles.list}>
        <View style={styles.intro}>
          <Text variant="titleLarge">{program.title}</Text>
          {challenge ? (
            <Text variant="body" color="textSecondary">
              This is an iVoluntia challenge: you join straight away, no review needed. Once you’ve done it, upload a photo as proof from the program page.
            </Text>
          ) : (
            <Text variant="body" color="textSecondary">
              Tell <Text variant="bodyStrong">{program.organization.name}</Text> how much time you can give
              {needsDocs ? ' and add the documents they ask for' : ''}. Only this organizer sees it.
            </Text>
          )}
        </View>

        {inviteCode && !challenge && (
          <InfoBanner tone="success" message={`${program.organization.name} invited you, so your request will be approved straight away${needsDocs ? ' once you add the documents below' : ''}.`} />
        )}

        {!challenge && <AvailabilityField hours={hours} per={per} onChangeHours={setHours} onChangePer={setPer} showError={touched} />}

        {needsDocs && (
          <View style={styles.intro}>
            <Text variant="title">Documents</Text>
            <Text variant="caption" color="textTertiary">
              Accepted: {uploadRulesHint(rules)}
            </Text>
          </View>
        )}

        {program.requiredQualifications.map((type) => (
          <RequirementPicker
            key={type.id}
            type={type}
            saved={saved.filter((q) => q.type.id === type.id)}
            selectedId={selectedFor(type.id)}
            onSelect={(qid) => setPicks((p) => ({ ...p, [type.id]: qid }))}
            rules={rules}
          />
        ))}
      </View>

      <JoinDialogs
        program={program}
        step={step}
        onClose={() => setStep(null)}
        onConfirm={confirm}
        confirming={join.isPending}
        onDone={() => router.back()}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.lg },
  intro: { gap: spacing.sm, marginBottom: spacing.xs },
});
