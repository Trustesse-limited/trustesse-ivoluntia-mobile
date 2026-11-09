import { StyleSheet, View } from 'react-native';
import { Tag } from '@/components';
import { spacing } from '@/theme';
import type { Program } from '@/types';
import { DetailSection } from '../DetailSection';
import { DonationProgress } from '../DonationProgress';
import { GoalsSection } from '../GoalsSection';
import { MeetingCard } from '../MeetingCard';
import { ReadMoreText } from '../ReadMoreText';
import { RequirementsSection } from '../RequirementsSection';

/** Overview tab (everyone): description first, then goals, donations, needs and the meeting. */
export function OverviewTab({ program: p }: { program: Program }) {
  const meeting = p.myParticipation?.status === 'pending' ? p.myParticipation.meeting : undefined;
  return (
    <View style={styles.sections}>
      <DetailSection title="Description">
        <ReadMoreText text={p.description} />
      </DetailSection>
      <GoalsSection goals={p.goals} />
      <DonationProgress program={p} />
      <RequirementsSection program={p} />
      {p.skillsRequired.length > 0 && (
        <DetailSection title="Skills Required" divider={!!meeting}>
          <View style={styles.tags}>
            {p.skillsRequired.map((s) => (
              <Tag key={s.id} label={s.name} />
            ))}
          </View>
        </DetailSection>
      )}
      {meeting && <MeetingCard meeting={meeting} />}
    </View>
  );
}

const styles = StyleSheet.create({
  sections: { gap: spacing.lg },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 11 },
});
