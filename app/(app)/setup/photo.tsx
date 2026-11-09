/**
 * Step 5: Setup your profile (Flow 2.5). Figma: 2619:17410.
 * Photo and bio are optional: "Skip for now" moves on without them.
 */
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { PhotoPicker, SetupStep, Text, TextField } from '@/components';
import { useSaveStep } from '@/hooks/useSaveStep';
import { useAuth } from '@/providers/AuthProvider';
import { profileService } from '@/services';
import { spacing } from '@/theme';

const BIO_MAX = 300;

export default function PhotoStep() {
  const { user } = useAuth();
  const [avatarUri, setAvatarUri] = useState(user?.avatarUrl);
  const [bio, setBio] = useState(user?.bio ?? '');

  const save = useSaveStep(
    (u, data: { avatarUri?: string; bio?: string }) => profileService.saveProfileDetails(u, data),
    '/setup/complete',
  );

  return (
    <SetupStep
      step={5}
      title="Setup your profile"
      subtitle="Upload a photo and write a short bio."
      continueLabel="Finish"
      onContinue={() => save.mutate({ avatarUri, bio })}
      loading={save.isPending}
      error={save.error?.message}
      secondaryAction={{ label: 'Skip for now', onPress: () => router.push('/setup/complete') }}
    >
      <View style={styles.photo}>
        <PhotoPicker uri={avatarUri} onChange={setAvatarUri} />
        <Text variant="caption" color="textTertiary" align="center">
          A clear photo helps organizations recognise you.
        </Text>
      </View>
      <TextField
        label="Short Bio"
        placeholder="Tell organizations a little about yourself…"
        multiline
        value={bio}
        onChangeText={(t) => setBio(t.slice(0, BIO_MAX))}
        helper={`${bio.length}/${BIO_MAX}`}
      />
    </SetupStep>
  );
}

const styles = StyleSheet.create({
  photo: { gap: spacing.sm, alignItems: 'center', paddingVertical: spacing.sm },
});
