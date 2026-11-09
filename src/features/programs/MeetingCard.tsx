import { Linking, StyleSheet, View } from 'react-native';
import { Button, Card, Icon, Text } from '@/components';
import { colors, radii, spacing } from '@/theme';
import type { Meeting } from '@/types';
import { formatDateTime } from '@/utils/format';

/**
 * Meet-up status on a request (BRD). Scheduling happens on the web; the app only shows
 * where things stand and opens the meeting link. Reused by Activity details (Flow 8).
 */
export function MeetingCard({ meeting }: { meeting: Meeting }) {
  const scheduled = meeting.status === 'scheduled' && meeting.scheduledAt;
  return (
    <Card style={styles.card}>
      <View style={styles.header}>
        <View style={styles.iconWrap}>
          <Icon name={scheduled ? 'calendar-fill' : 'clock'} size={20} color="primary" />
        </View>
        <View style={styles.flex}>
          <Text variant="bodyStrong">Meeting with the organizer</Text>
          <Text variant="caption" color="textTertiary">
            {meeting.status === 'completed' ? 'Completed' : scheduled ? 'Scheduled' : 'Being scheduled'}
          </Text>
        </View>
      </View>

      {meeting.status === 'awaiting_schedule' && (
        <Text variant="body" color="textSecondary">
          The organizer will email you a few times to choose from. Once it’s booked, the date and meeting link appear here.
        </Text>
      )}

      {scheduled && meeting.status === 'scheduled' && (
        <>
          <Text variant="body" color="textSecondary">
            {formatDateTime(meeting.scheduledAt!)}
            {meeting.durationMinutes ? ` · ${meeting.durationMinutes} min` : ''}
          </Text>
          {meeting.joinUrl && (
            <Button title="Join meeting" size="md" fullWidth leftIcon="globe" onPress={() => Linking.openURL(meeting.joinUrl!)} />
          )}
        </>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.md },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  iconWrap: { width: 40, height: 40, borderRadius: radii.full, backgroundColor: colors.primaryTint, alignItems: 'center', justifyContent: 'center' },
  flex: { flex: 1 },
});
