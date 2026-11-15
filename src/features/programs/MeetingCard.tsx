import { View } from 'react-native';
import { Button, Card, Icon, Text } from '@/components';
import { makeStyles, radii, spacing } from '@/theme';
import type { Meeting } from '@/types';
import { formatDateTime, formatShortDate } from '@/utils/format';
import { openUrl } from '@/utils/openUrl';

/** Default length when the organizer didn't set one. */
const DEFAULT_MINUTES = 60;

/** Has the meeting's time slot finished? (Also true once the web marks it completed.) */
export const isMeetingOver = (m: Meeting, now = Date.now()) =>
  m.status === 'completed' ||
  (m.status === 'scheduled' && !!m.scheduledAt && new Date(m.scheduledAt).getTime() + (m.durationMinutes ?? DEFAULT_MINUTES) * 60_000 < now);

/**
 * Meet-up status on a request (BRD, decision 9). Scheduling happens on the web; the app only
 * shows where things stand. Shown while the request is under review:
 * - being scheduled → "the organizer will email you times"
 * - scheduled       → date, time and "Join meeting" until the slot ends
 * - over            → "Meeting held on Nov 12 · waiting for the organizer's decision" (no button)
 * - missed          → "You missed the meeting on Nov 12" (marked by the admin; the organizer decides)
 * Once the request is approved or rejected, the card leaves Program details.
 */
export function MeetingCard({ meeting }: { meeting: Meeting }) {
  const styles = useStyles();
  if (meeting.status === 'missed') return <MissedMeeting meeting={meeting} />;
  const over = isMeetingOver(meeting);
  const scheduled = meeting.status === 'scheduled' && !!meeting.scheduledAt && !over;
  const subtitle = over ? 'Held' : scheduled ? 'Scheduled' : 'Being scheduled';

  return (
    <Card style={styles.card}>
      <View style={styles.header}>
        <View style={[styles.iconWrap, over && styles.iconDone]}>
          <Icon name={over ? 'check-circle' : scheduled ? 'calendar-fill' : 'clock'} size={20} color={over ? 'success' : 'primaryText'} />
        </View>
        <View style={styles.flex}>
          <Text variant="bodyStrong">Meeting with the organizer</Text>
          <Text variant="caption" color="textTertiary">
            {subtitle}
          </Text>
        </View>
      </View>

      {meeting.status === 'awaiting_schedule' && (
        <Text variant="body" color="textSecondary">
          The organizer will email you a few times to choose from. Once it’s booked, the date and meeting link appear here.
        </Text>
      )}

      {scheduled && (
        <>
          <Text variant="body" color="textSecondary">
            {formatDateTime(meeting.scheduledAt!)}
            {meeting.durationMinutes ? ` · ${meeting.durationMinutes} min` : ''}
          </Text>
          {meeting.joinUrl && <Button title="Join meeting" size="md" fullWidth leftIcon="globe" onPress={() => openUrl(meeting.joinUrl!)} />}
        </>
      )}

      {over && (
        <Text variant="body" color="textSecondary">
          {meeting.scheduledAt ? `Meeting held on ${formatShortDate(meeting.scheduledAt)}. ` : 'Meeting held. '}
          The organizer will let you know their decision soon.
        </Text>
      )}
    </Card>
  );
}

/** The admin marked the meeting as missed. Nothing is decided automatically: the organizer reviews the request. */
function MissedMeeting({ meeting }: { meeting: Meeting }) {
  const styles = useStyles();
  return (
    <Card style={styles.card}>
      <View style={styles.header}>
        <View style={[styles.iconWrap, styles.iconMissed]}>
          <Icon name="alert" size={20} color="error" />
        </View>
        <View style={styles.flex}>
          <Text variant="bodyStrong">Meeting with the organizer</Text>
          <Text variant="caption" color="error">
            Missed
          </Text>
        </View>
      </View>
      <Text variant="body" color="textSecondary">
        {meeting.scheduledAt ? `You missed the meeting on ${formatShortDate(meeting.scheduledAt)}. ` : 'You missed the meeting. '}
        The organizer will decide on your request. Use Contact admin on the organization’s page if you’d like to explain.
      </Text>
    </Card>
  );
}

const useStyles = makeStyles((colors) => ({
  card: { gap: spacing.md },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  iconWrap: { width: 40, height: 40, borderRadius: radii.full, backgroundColor: colors.primaryTint, alignItems: 'center', justifyContent: 'center' },
  iconDone: { backgroundColor: colors.successTint },
  iconMissed: { backgroundColor: colors.errorTint },
  flex: { flex: 1 },
}));
