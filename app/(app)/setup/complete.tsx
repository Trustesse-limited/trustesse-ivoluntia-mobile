/**
 * Onboarding complete (Flow 2.6). Figma: 2619:17510 (success modal on a dimmed screen).
 * "Explore iVoluntia" marks onboarding complete and opens Home. No account approval step
 * (decided after Flow 3): approval only applies when joining a program.
 */
import { View } from 'react-native';
import { router } from 'expo-router';
import { useMutation } from '@tanstack/react-query';
import { Dialog } from '@/components';
import { useAuth } from '@/providers/AuthProvider';
import { profileService } from '@/services';
import { makeStyles } from '@/theme';

export default function Complete() {
  const styles = useStyles();
  const { user, updateUser } = useAuth();
  const complete = useMutation({
    mutationFn: () => {
      if (!user) throw new Error('You are signed out. Please log in again.');
      return profileService.completeOnboarding(user);
    },
    onSuccess: (updated) => {
      // Navigate first, then flip `needsSetup` (which hides the setup screens).
      router.replace('/home');
      updateUser(updated);
    },
  });

  return (
    <View style={styles.backdrop}>
      <Dialog
        visible
        onClose={() => {}}
        dismissable={false}
        success
        title="Success!"
        message={
          complete.error
            ? complete.error.message
            : 'You have completed onboarding. Go ahead and explore iVoluntia.'
        }
        actions={[{ label: complete.isError ? 'Try again' : 'Explore iVoluntia', onPress: () => complete.mutate(), loading: complete.isPending }]}
      />
    </View>
  );
}

const useStyles = makeStyles((colors) => ({ backdrop: { flex: 1, backgroundColor: colors.surface } }));
