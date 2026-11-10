/**
 * Report organization (Flow 5.2–5.4). Figma: 4804:1473 (empty), 4806:1580 (filled),
 * 4808:1658 ("Report Submitted"). "Submit Report" is disabled until a reason is chosen.
 * Reports go to the iVoluntia team (reviewed on the web), not to the organization.
 */
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Button, Dialog, FormError, QueryState, RadioOption, Screen, ScreenHeader, Skeleton, Text, TextField } from '@/components';
import { OrgBanner } from '@/features/organizations/OrgBanner';
import { organizationService, queryKeys } from '@/services';
import { radii, spacing } from '@/theme';
import type { ReportReason } from '@/types';

const REASONS: { value: ReportReason; label: string }[] = [
  { value: 'fraud', label: 'Fraudulent activity' },
  { value: 'misuse_of_funds', label: 'Misuse of funds' },
  { value: 'harassment', label: 'Harassment or misconduct' },
  { value: 'spam', label: 'Spam / Irrelevant program' },
  { value: 'other', label: 'Other' },
];

export default function ReportOrganization() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const org = useQuery({ queryKey: queryKeys.organization(id), queryFn: () => organizationService.getOrganization(id) });
  const [reason, setReason] = useState<ReportReason>();
  const [details, setDetails] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const report = useMutation({
    mutationFn: () => organizationService.reportOrganization(id, { reason: reason!, details: details.trim() || undefined }),
    onSuccess: () => setSubmitted(true),
  });

  // "Other" needs a description; for the listed reasons it's optional (as in Figma).
  const needsDetails = reason === 'other' && !details.trim();
  const done = () => {
    setSubmitted(false);
    router.back();
  };

  return (
    <Screen
      keyboard
      header={<ScreenHeader title="Report Organization" back />}
      footer={
        <View style={styles.footer}>
          <Button
            title="Submit Report"
            disabled={!reason || needsDetails}
            loading={report.isPending}
            onPress={() => report.mutate()}
          />
          <Button title="Cancel" variant="ghost" size="md" onPress={() => router.back()} />
        </View>
      }
    >
      <QueryState query={org} loading={<Skeleton height={84} radius={radii.lg} />}>
        {(o) => (
          <View style={styles.body}>
            <OrgBanner organization={o} wideLogo showFounded />

            <View style={styles.group}>
              <Text variant="title" accessibilityRole="header">
                Reason for Report
              </Text>
              <View style={styles.reasons} accessibilityRole="radiogroup">
                {REASONS.map((r) => (
                  <RadioOption key={r.value} label={r.label} selected={reason === r.value} onPress={() => setReason(r.value)} />
                ))}
              </View>
            </View>

            <TextField
              label={reason === 'other' ? 'Additional Details' : 'Additional Details (Optional)'}
              placeholder="Describe what happened..."
              multiline
              value={details}
              onChangeText={setDetails}
              maxLength={1000}
              helper={reason === 'other' ? 'Please tell us what happened.' : undefined}
            />

            {report.isError && <FormError message={report.error.message} />}

            <Dialog
              visible={submitted}
              onClose={done}
              success
              title="Report Submitted"
              message={
                <Text variant="bodyItalic" color="textTertiary" align="center">
                  Thank you for helping keep our community safe. Our team will review your report on{' '}
                  <Text variant="bodyStrong" color="textPrimary">
                    {o.name}
                  </Text>
                  .
                </Text>
              }
              actions={[{ label: 'Done', onPress: done }]}
            />
          </View>
        )}
      </QueryState>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { gap: spacing.xl },
  group: { gap: spacing.md },
  reasons: { gap: spacing.md },
  footer: { gap: spacing.xs },
});
