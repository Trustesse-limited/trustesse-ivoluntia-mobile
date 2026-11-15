/**
 * Profile and Identity (Flow 9.2). Figma: 1249:272. Photo, name, location, completeness bar,
 * personal information, skills and interests, "Edit".
 * The user comes from AuthProvider (already loaded at sign-in), so there's no loading state.
 */
import { Pressable, View } from 'react-native';
import { router } from 'expo-router';
import { Avatar, Button, Card, Icon, ProgressBar, Screen, ScreenHeader, Tag, Text } from '@/components';
import { useAuth } from '@/providers/AuthProvider';
import { makeStyles, radii, spacing } from '@/theme';
import { formatLocation } from '@/utils/format';

export default function Profile() {
  const styles = useStyles();
  const { user } = useAuth();
  if (!user) return null;
  const name = `${user.firstName} ${user.lastName}`.trim();
  const edit = () => router.push('/profile/edit');
  const tags = [...user.interests, ...user.skills];

  return (
    <Screen header={<ScreenHeader title="Profile and Identity" back />} footer={<Button title="Edit" onPress={edit} />}>
      <View style={styles.body}>
        <View style={styles.top}>
          <Pressable onPress={edit} accessibilityRole="button" accessibilityLabel="Edit photo">
            <Avatar uri={user.avatarUrl} name={name} size={96} />
            <View style={styles.editChip}>
              <Text variant="labelSmall" color="primaryText">
                Edit
              </Text>
              <Icon name="edit" size={12} color="primaryText" />
            </View>
          </Pressable>
          <Text variant="titleLarge">{name}</Text>
          {user.location && (
            <Text variant="body" color="textSecondary">
              {formatLocation(user.location)}
            </Text>
          )}
          <View style={styles.progress}>
            <View style={styles.progressLabel}>
              <Text variant="labelSmall" color="textSecondary">
                Profile Completeness
              </Text>
              <Text variant="labelSmall">{user.profileCompleteness}%</Text>
            </View>
            <ProgressBar value={user.profileCompleteness} max={100} />
          </View>
        </View>

        <Card style={styles.card}>
          <Text variant="title">Personal Information</Text>
          <Field label="Name" value={name} />
          <Field label="Email" value={user.email} />
          <Field label="Location" value={user.location ? formatLocation(user.location) : undefined} />
          <Field label="Phone" value={user.phone} />
          <Field label="Bio" value={user.bio} />
        </Card>

        <Card style={styles.card}>
          <Text variant="title">Skills and Interests</Text>
          {tags.length ? (
            <View style={styles.tags}>
              {tags.map((t) => (
                <Tag key={t.id} label={t.name} tone="onWhite" />
              ))}
            </View>
          ) : (
            <Text variant="body" color="textTertiary">
              Add skills and interests so organizations can find you.
            </Text>
          )}
        </Card>
      </View>
    </Screen>
  );
}

function Field({ label, value }: { label: string; value?: string }) {
  const styles = useStyles();
  return (
    <View style={styles.field}>
      <Text variant="bodyStrong">{label}</Text>
      <Text variant="body" color={value ? 'textPrimary' : 'textTertiary'}>
        {value || 'Not added yet'}
      </Text>
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  body: { gap: spacing.lg },
  top: { alignItems: 'center', gap: spacing.xs },
  editChip: {
    position: 'absolute',
    bottom: -6,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xxs,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radii.full,
    backgroundColor: colors.surface,
  },
  progress: { alignSelf: 'stretch', gap: spacing.xs, marginTop: spacing.sm, paddingHorizontal: spacing.xxl },
  progressLabel: { flexDirection: 'row', justifyContent: 'space-between' },
  card: { gap: spacing.md },
  field: { gap: spacing.xxs },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
}));
