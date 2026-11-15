import { Pressable, View } from 'react-native';
import { router } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { Icon } from '@/components';
import { notificationService, queryKeys } from '@/services';
import { makeStyles, radii } from '@/theme';

/** Bell with a red dot when there are unread notifications (Home and More headers). */
export function NotificationBell() {
  const styles = useStyles();
  const unread = useQuery({ queryKey: queryKeys.unreadCount, queryFn: notificationService.getUnreadCount });
  return (
    <Pressable
      onPress={() => router.push('/notifications')}
      hitSlop={10}
      accessibilityRole="button"
      accessibilityLabel={unread.data ? `Notifications, ${unread.data} unread` : 'Notifications'}
    >
      <Icon name="bell" color="black" />
      {!!unread.data && <View style={styles.dot} />}
    </Pressable>
  );
}

const useStyles = makeStyles((colors) => ({
  dot: { position: 'absolute', top: 1, right: 2, width: 8, height: 8, borderRadius: radii.full, backgroundColor: colors.notificationDot },
}));
