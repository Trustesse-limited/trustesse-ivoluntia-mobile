import { View } from 'react-native';
import { Icon, ProgressBar, Text } from '@/components';
import { makeStyles, radii, spacing } from '@/theme';
import type { ProgramGoal } from '@/types';
import { formatNumber, formatShortDate } from '@/utils/format';
import { DetailSection } from './DetailSection';

/**
 * "Program Goals" with progress (decision 11). The admin updates each goal on the web:
 * ○ not started · ◐ in progress (with a bar when it has a target) · ✅ achieved ·
 * ⊘ closed (the program ended before it was reached; grey, not counted as achieved).
 */
export function GoalsSection({ goals }: { goals: ProgramGoal[] }) {
  const styles = useStyles();
  if (!goals.length) return null;
  const achieved = goals.filter((g) => g.status === 'achieved').length;
  return (
    <DetailSection
      title="Program Goals"
      right={
        <Text variant="labelSmall" color={achieved === goals.length ? 'success' : 'textTertiary'}>
          {achieved} of {goals.length} achieved
        </Text>
      }
    >
      <View style={styles.list}>
        {goals.map((g) => (
          <GoalRow key={g.id} goal={g} />
        ))}
      </View>
    </DetailSection>
  );
}

function GoalRow({ goal }: { goal: ProgramGoal }) {
  const styles = useStyles();
  const measurable = goal.target != null && goal.target > 0;
  const count = measurable ? `${formatNumber(goal.current ?? 0)} / ${formatNumber(goal.target!)}${goal.unit ? ` ${goal.unit}` : ''}` : '';
  const caption =
    goal.status === 'closed'
      ? ['Closed · not reached', measurable && `${count} reached`].filter(Boolean).join(' · ')
      : goal.status === 'achieved'
      ? ['Achieved', goal.achievedAt && formatShortDate(goal.achievedAt), count].filter(Boolean).join(' · ')
      : goal.status === 'in_progress'
        ? measurable
          ? count
          : 'In progress'
        : 'Not started';

  return (
    <View style={styles.row} accessible accessibilityLabel={`${goal.title}. ${caption}`}>
      <StatusIcon status={goal.status} />
      <View style={styles.text}>
        <Text variant="bodyStrong" color={goal.status === 'achieved' ? 'textPrimary' : goal.status === 'closed' ? 'textTertiary' : 'textSecondary'}>
          {goal.title}
        </Text>
        {(goal.status === 'in_progress' || goal.status === 'closed') && measurable && (
          <ProgressBar value={goal.current ?? 0} max={goal.target!} color={goal.status === 'closed' ? 'textTertiary' : 'primaryText'} />
        )}
        <Text variant="caption" color={goal.status === 'achieved' ? 'success' : 'textTertiary'}>
          {caption}
        </Text>
      </View>
    </View>
  );
}

function StatusIcon({ status }: { status: ProgramGoal['status'] }) {
  const styles = useStyles();
  if (status === 'achieved') return <Icon name="check-circle" size={22} color="success" />;
  if (status === 'closed')
    return (
      <View style={[styles.circle, styles.circleClosed]}>
        <View style={styles.slash} />
      </View>
    );
  if (status === 'in_progress')
    return (
      <View style={[styles.circle, styles.circleActive]}>
        <View style={styles.half} />
      </View>
    );
  return <View style={styles.circle} />;
}

const useStyles = makeStyles((colors) => ({
  list: { gap: spacing.lg },
  row: { flexDirection: 'row', gap: spacing.md, alignItems: 'flex-start' },
  text: { flex: 1, gap: spacing.xs },
  circle: { width: 20, height: 20, margin: 1, borderRadius: radii.full, borderWidth: 2, borderColor: colors.divider, overflow: 'hidden' },
  circleActive: { borderColor: colors.primary },
  circleClosed: { borderColor: colors.textTertiary, alignItems: 'center', justifyContent: 'center' },
  slash: { width: 2, height: '120%', backgroundColor: colors.textTertiary, transform: [{ rotate: '45deg' }] },
  half: { position: 'absolute', right: 0, top: 0, bottom: 0, width: '50%', backgroundColor: colors.primary },
}));
