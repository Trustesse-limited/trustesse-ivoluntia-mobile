import { View } from 'react-native';
import { Icon, type IconName } from '@/components';
import { makeStyles, radii } from '@/theme';
import type { NotificationType } from '@/types';

/** Icon per notification type, white on a blue circle (Figma 5064:8413). */
export const NOTIFICATION_ICONS: Record<NotificationType, IconName> = {
  badge: 'badge',
  certificate: 'file-document',
  participation_approved: 'check-circle',
  participation_rejected: 'close',
  meeting_scheduled: 'calendar-fill',
  program_starting: 'calendar',
  program_update: 'bell',
  program_reminder: 'clock',
  program_impact: 'hand-heart',
  program_ended: 'flag',
  program_cancelled: 'alert',
  rate_reminder: 'star',
  program_match: 'search',
  program_invite: 'mail',
  donation: 'naira',
  security: 'lock',
  system: 'info',
};

export function NotificationIcon({ type, size = 40 }: { type: NotificationType; size?: number }) {
  const styles = useStyles();
  return (
    <View style={[styles.circle, { width: size, height: size }]}>
      <Icon name={NOTIFICATION_ICONS[type]} size={size * 0.5} color="white" />
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  circle: { borderRadius: radii.full, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
}));
