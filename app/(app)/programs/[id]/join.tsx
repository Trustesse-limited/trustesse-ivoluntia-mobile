/**
 * Join: provide documents (BRD, not in Figma). Opened from "Join Now" when the program
 * has `requiredQualifications`. One card per required type: pick a saved file or upload
 * a new one. "Continue" opens the usual Join confirm popup (3198:8034).
 */
import { useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { Button, ListCardSkeleton, QueryState, Screen, ScreenHeader, Text } from '@/components';
import { JoinDialogs, type JoinStep } from '@/features/programs/JoinDialogs';
import { isAlreadyJoined, useJoinProgram } from '@/features/programs/useParticipation';
import { uploadRulesHint } from '@/features/qualifications/pickDocument';
import { RequirementPicker } from '@/features/qualifications/RequirementPicker';
import { getProgram, qualificationService, queryKeys } from '@/services';
import { spacing } from '@/theme';
import type { ID, Program, Qualification, UploadRules } from '@/types';

export default function JoinWithDocuments() {
  const { id } = useLocalSearchParams<{ id: string }>();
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

  if (all.data) return <JoinForm {...all.data} />;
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

function JoinForm({ program, saved, rules }: { program: Program; saved: Qualification[]; rules: UploadRules }) {
  const join = useJoinProgram(program.id);
  const [step, setStep] = useState<JoinStep>(null);
  const [picks, setPicks] = useState<Record<ID, ID>>({});

  // Default to the newest saved file of each type until the volunteer picks one.
  const selectedFor = (typeId: ID) => picks[typeId] ?? saved.find((q) => q.type.id === typeId)?.id;
  const selectedIds = program.requiredQualifications.map((t) => selectedFor(t.id));
  const missing = selectedIds.filter((x) => !x).length;

  const confirm = () =>
    join.mutate(selectedIds as ID[], {
      onSuccess: (p) => setStep(p.myParticipation?.status === 'pending' ? 'pending' : 'joined'),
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
        <Button
          title={missing ? `Add ${missing} more document${missing > 1 ? 's' : ''}` : 'Continue'}
          disabled={missing > 0}
          onPress={() => setStep('confirm')}
        />
      }
    >
      <View style={styles.list}>
        <View style={styles.intro}>
          <Text variant="titleLarge">Add your documents</Text>
          <Text variant="body" color="textSecondary">
            <Text variant="bodyStrong">{program.organization.name}</Text> asks for the documents below to review your request for “
            {program.title}”. They’re only shared with this organizer.
          </Text>
          <Text variant="caption" color="textTertiary">
            Accepted: {uploadRulesHint(rules)}
          </Text>
        </View>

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
