import { View } from 'react-native';
import { router } from 'expo-router';
import { Button, Icon, Text } from '@/components';
import { makeStyles, radii, spacing } from '@/theme';

/**
 * "Not finding what you're looking for?" (decision 33). At the end of the Home feed and in
 * its empty state: Notify me (program alert) or Invite an organization. Turns a thin feed
 * into something to do instead of a dead end.
 */
export function FeedSuggestions({ title = 'Not finding what you’re looking for?', state }: { title?: string; state?: string }) {
  const styles = useStyles();
  return (
    <View style={styles.card}>
      <View style={styles.head}>
        <Icon name="bell" color="primaryText" />
        <Text variant="title" style={styles.flex}>
          {title}
        </Text>
      </View>
      <Text variant="body" color="textSecondary">
        Get notified when a matching program opens, or invite an organization you know to post on iVoluntia.
      </Text>
      <View style={styles.actions}>
        <Button title="Notify me" size="md" fullWidth={false} style={styles.flex} onPress={() => router.push({ pathname: '/alerts/new', params: state ? { state } : {} })} />
        <Button title="Invite an NGO" variant="outline" size="md" fullWidth={false} style={styles.flex} onPress={() => router.push('/suggest-organization')} />
      </View>
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  card: { backgroundColor: colors.primaryTint, borderRadius: radii.lg, padding: spacing.lg, gap: spacing.sm },
  head: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  flex: { flex: 1 },
  actions: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.xs },
}));
