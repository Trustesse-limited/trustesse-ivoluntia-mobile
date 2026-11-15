/**
 * Log volunteering done elsewhere (decision 33, not in Figma): church, school, community work.
 * Shows in Activity → History and on My Volunteer Profile as "Self-reported", never as verified
 * hours, so certificates and hours badges stay trustworthy.
 */
import { useState } from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Button, DateField, FormError, InfoBanner, Screen, ScreenHeader, SelectField, TextField } from '@/components';
import { activityService, lookupService, queryKeys } from '@/services';
import { makeStyles, spacing } from '@/theme';

/** "Today" for the date picker's limit, captured once (no Date.now() during render). */
const today = () => new Date();

export default function LogVolunteering() {
  const styles = useStyles();
  const qc = useQueryClient();
  const causes = useQuery({ queryKey: queryKeys.interests, queryFn: lookupService.getInterests, staleTime: Infinity });
  const [maxDate] = useState(today);
  const [title, setTitle] = useState('');
  const [organizationName, setOrganizationName] = useState('');
  const [date, setDate] = useState('');
  const [hours, setHours] = useState('');
  const [causeId, setCauseId] = useState<string>();
  const [description, setDescription] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const save = useMutation({
    mutationFn: activityService.logExternalActivity,
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['programs'] }); // Activity History + volunteer profile
      router.back();
    },
  });

  const n = Number(hours.replace(',', '.'));
  const errors = {
    title: !title.trim() ? 'What did you do?' : undefined,
    organizationName: !organizationName.trim() ? 'Who did you volunteer with?' : undefined,
    date: !date ? 'Pick the date' : undefined,
    hours: !hours.trim() ? 'How many hours?' : !(n >= 0.5 && n <= activityService.MAX_HOURS_PER_ENTRY) ? `Between 0.5 and ${activityService.MAX_HOURS_PER_ENTRY} hours` : undefined,
  };
  const show = (e?: string) => (submitted ? e : undefined);

  const submit = () => {
    setSubmitted(true);
    if (Object.values(errors).some(Boolean)) return;
    save.mutate({ title, organizationName, date, hours: n, causeId, description });
  };

  return (
    <Screen keyboard header={<ScreenHeader title="Log volunteering" back />} footer={<Button title="Save" loading={save.isPending} onPress={submit} />}>
      <View style={styles.body}>
        <InfoBanner message="Volunteered somewhere that isn’t on iVoluntia yet? Add it here. It shows as self-reported on your profile." />
        <TextField label="What did you do?" placeholder="e.g. Sunday school teaching" value={title} onChangeText={setTitle} error={show(errors.title)} maxLength={100} />
        <TextField label="Organization or group" placeholder="e.g. Grace Chapel Youth Church" value={organizationName} onChangeText={setOrganizationName} error={show(errors.organizationName)} maxLength={100} />
        <DateField label="Date" value={date} onChange={setDate} maximumDate={maxDate} error={show(errors.date)} />
        <TextField label="Hours" placeholder="e.g. 3" value={hours} onChangeText={setHours} keyboardType="decimal-pad" error={show(errors.hours)} helper="For several days, add one entry per day or a total for a short period." />
        <SelectField
          label="Cause (optional)"
          value={causeId}
          loading={causes.isPending}
          options={(causes.data ?? []).map((c) => ({ value: c.id, label: c.name }))}
          onChange={setCauseId}
        />
        <TextField label="Details (optional)" placeholder="What you did, who it helped…" value={description} onChangeText={setDescription} multiline maxLength={500} />
        {save.isError && <FormError message={save.error.message} />}
      </View>
    </Screen>
  );
}

const useStyles = makeStyles(() => ({ body: { gap: spacing.lg } }));
