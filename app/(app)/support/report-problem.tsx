/** Report a Problem (not in Figma; same style as Report Organization): category + description. */
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { useMutation } from '@tanstack/react-query';
import { Button, Dialog, FormError, RadioOption, Screen, ScreenHeader, Text, TextField } from '@/components';
import { supportService } from '@/services';
import { spacing } from '@/theme';
import type { ProblemCategory } from '@/types';

const CATEGORIES: { value: ProblemCategory; label: string }[] = [
  { value: 'bug', label: 'Something isn’t working' },
  { value: 'account', label: 'Account or login' },
  { value: 'payment', label: 'Donation or payment' },
  { value: 'program', label: 'A program or organization' },
  { value: 'other', label: 'Something else' },
];

export default function ReportProblem() {
  const [category, setCategory] = useState<ProblemCategory>();
  const [description, setDescription] = useState('');
  const [sent, setSent] = useState(false);
  const send = useMutation({ mutationFn: () => supportService.reportProblem({ category: category!, description }), onSuccess: () => setSent(true) });
  const ready = !!category && description.trim().length >= 10;
  const finish = () => {
    setSent(false);
    router.back();
  };

  return (
    <Screen keyboard header={<ScreenHeader title="Report a Problem" back />} footer={<Button title="Submit" disabled={!ready} loading={send.isPending} onPress={() => send.mutate()} />}>
      <View style={styles.body}>
        <View style={styles.group}>
          <Text variant="title" accessibilityRole="header">
            What’s the problem about?
          </Text>
          <View style={styles.group} accessibilityRole="radiogroup">
            {CATEGORIES.map((c) => (
              <RadioOption key={c.value} label={c.label} selected={category === c.value} onPress={() => setCategory(c.value)} />
            ))}
          </View>
        </View>
        <TextField label="Describe what happened" placeholder="What were you doing, and what went wrong?" multiline value={description} onChangeText={setDescription} maxLength={1000} helper="At least 10 characters" />
        {send.isError && <FormError message={send.error.message} />}
      </View>
      <Dialog visible={sent} onClose={finish} success title="Thanks for Telling Us" message="Our team will look into it. If we need more details, we’ll email you." actions={[{ label: 'Done', onPress: finish }]} />
    </Screen>
  );
}

const styles = StyleSheet.create({ body: { gap: spacing.xl }, group: { gap: spacing.md } });
