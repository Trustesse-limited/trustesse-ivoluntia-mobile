/**
 * New program alert (decision 33): where (a state, or anywhere) + which causes (optional).
 * Opened from Program alerts, the end of the Home feed, and Home's empty state
 * (`?state=` pre-fills the place the user was filtering by).
 */
import { useState } from 'react';
import { View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Button, ChipSelector, FormError, Screen, ScreenHeader, SelectField, Text } from '@/components';
import { communityService, lookupService, queryKeys } from '@/services';
import { makeStyles, spacing } from '@/theme';

const ANYWHERE = 'anywhere';

export default function NewProgramAlert() {
  const styles = useStyles();
  const params = useLocalSearchParams<{ state?: string }>();
  const qc = useQueryClient();
  const states = useQuery({ queryKey: queryKeys.states('NG'), queryFn: () => lookupService.getStates('NG'), staleTime: Infinity });
  const interests = useQuery({ queryKey: queryKeys.interests, queryFn: lookupService.getInterests, staleTime: Infinity });
  const [state, setState] = useState<string>(params.state ?? ANYWHERE);
  const [interestIds, setInterestIds] = useState<string[]>([]);

  const save = useMutation({
    mutationFn: communityService.createProgramAlert,
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.programAlerts });
      router.back();
    },
  });

  return (
    <Screen
      keyboard
      header={<ScreenHeader title="New alert" back />}
      footer={
        <Button
          title="Notify me"
          loading={save.isPending}
          onPress={() => save.mutate({ state: state === ANYWHERE ? undefined : state, interestIds })}
        />
      }
    >
      <View style={styles.body}>
        <Text variant="body" color="textSecondary">
          We’ll send you a notification when a program like this opens on iVoluntia.
        </Text>
        <SelectField
          label="Where"
          value={state}
          loading={states.isPending}
          options={[{ value: ANYWHERE, label: 'Anywhere (incl. remote)' }, ...(states.data ?? []).map((s) => ({ value: s, label: s }))]}
          onChange={setState}
          error={states.isError ? 'Couldn’t load the list of states. Try again.' : undefined}
        />
        <ChipSelector
          label="Causes (optional)"
          options={interests.data ?? []}
          selected={interestIds}
          onChange={setInterestIds}
          max={5}
          searchPlaceholder="Search causes…"
        />
        {interests.isError && <FormError message="Couldn’t load causes. You can still save an alert for any cause." />}
        {save.isError && <FormError message={save.error.message} />}
      </View>
    </Screen>
  );
}

const useStyles = makeStyles(() => ({ body: { gap: spacing.lg } }));
