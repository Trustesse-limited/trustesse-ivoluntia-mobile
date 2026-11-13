/**
 * Donation receipt (improvised; Figma only has the "Download receipt" link on 8.6).
 * Drawn in the app from the donation, with Share (the phone's share menu, as text).
 * A PDF download needs expo-file-system / expo-sharing (not approved yet) and the API's receipt URL.
 */
import { Share, StyleSheet, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Image } from 'expo-image';
import { useQuery } from '@tanstack/react-query';
import { Button, Card, Divider, QueryState, Screen, ScreenHeader, Skeleton, Text } from '@/components';
import { IVOLUNTIA_LOGO } from '@/features/activity/ActivityCard';
import { useAuth } from '@/providers/AuthProvider';
import { activityService, queryKeys } from '@/services';
import { radii, spacing } from '@/theme';
import type { Donation } from '@/types';
import { formatDateTime, formatMoney } from '@/utils/format';

const lines = (d: Donation, donor: string): [string, string][] => [
  ['Receipt no.', d.reference],
  ['Date', formatDateTime(d.createdAt)],
  ['Donor', donor],
  ['Recipient', d.program?.organization.name ?? 'iVoluntia'],
  ...(d.program ? ([['Program', d.program.title]] as [string, string][]) : []),
  ['Payment method', d.paidWith ?? 'Online payment'],
  ['Status', 'Successful'],
];

export default function Receipt() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const query = useQuery({ queryKey: queryKeys.receipt(id), queryFn: () => activityService.getReceipt(id) });
  const donor = user ? `${user.firstName} ${user.lastName}`.trim() : '';

  const share = (d: Donation) =>
    Share.share({
      title: 'Donation receipt',
      message: [`iVoluntia donation receipt`, `Amount: ${formatMoney(d.amount)}`, ...lines(d, donor).map(([k, v]) => `${k}: ${v}`)].join('\n'),
    });

  return (
    <Screen
      header={<ScreenHeader title="Receipt" back />}
      footer={query.data && <Button title="Share receipt" leftIcon="share" onPress={() => void share(query.data)} />}
    >
      <QueryState query={query} loading={<Skeleton height={420} radius={radii.lg} />}>
        {(d) => (
          <Card style={styles.card}>
            <Image source={IVOLUNTIA_LOGO} style={styles.logo} contentFit="contain" accessibilityLabel="iVoluntia" />
            <Text variant="body" color="textSecondary" align="center">
              Donation receipt
            </Text>
            <Text variant="titleLarge" align="center">
              {formatMoney(d.amount)}
            </Text>
            <Divider />
            {lines(d, donor).map(([label, value]) => (
              <View key={label} style={styles.line} accessible>
                <Text variant="body" color="textSecondary">
                  {label}
                </Text>
                <Text variant="bodyStrong" align="right" style={styles.value}>
                  {value}
                </Text>
              </View>
            ))}
            <Divider />
            <Text variant="caption" color="textTertiary" align="center">
              Thank you for your generosity. Keep this receipt for your records.
            </Text>
          </Card>
        )}
      </QueryState>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.md, padding: spacing.lg },
  logo: { width: 120, height: 40, alignSelf: 'center' },
  line: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.lg },
  value: { flex: 1 },
});
