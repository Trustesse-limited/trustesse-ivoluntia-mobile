import { StyleSheet, View } from 'react-native';
import { ProgressBar, Text } from '@/components';
import { spacing } from '@/theme';
import type { Program } from '@/types';
import { formatMoney } from '@/utils/format';
import { DetailSection } from './DetailSection';

/** "Donations": raised so far vs the goal. Shown on any program that accepts donations. */
export function DonationProgress({ program }: { program: Program }) {
  const { donationGoal: goal, donationRaised: raised } = program;
  if (!program.acceptsDonations || !goal) return null;
  const amount = raised?.amount ?? 0;
  const pct = Math.min(100, Math.round((amount / goal.amount) * 100));
  return (
    <DetailSection
      title="Donations"
      right={
        <Text variant="labelSmall" color="primaryText">
          {pct}%
        </Text>
      }
    >
      <View style={styles.body}>
        <ProgressBar value={amount} max={goal.amount} />
        <Text variant="body" color="textSecondary">
          <Text variant="bodyStrong">{formatMoney({ amount, currency: goal.currency })}</Text> raised of {formatMoney(goal)}
        </Text>
      </View>
    </DetailSection>
  );
}

const styles = StyleSheet.create({ body: { gap: spacing.sm } });
