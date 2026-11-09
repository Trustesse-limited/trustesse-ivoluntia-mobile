/** TEMPORARY: profile setup arrives in Flow 2. New accounts land here after verification. */
import { router } from 'expo-router';
import { Button } from '@/components';
import { PlaceholderScreen } from '@/components/PlaceholderScreen';
import { useAuth } from '@/providers/AuthProvider';

export default function SetupPlaceholder() {
  const { user, updateUser, signOut } = useAuth();
  return (
    <PlaceholderScreen
      title="Profile Setup"
      icon="user"
      heading="Account verified 🎉"
      message={`Signed in as ${user?.email}. Profile setup (bio data, location, interests, skills, photo) is built in Flow 2.`}
    >
      <Button
        title="Skip to home (dev)"
        onPress={() => {
          updateUser({ onboardingCompleted: true, firstName: 'Volunteer' });
          router.replace('/home');
        }}
      />
      <Button title="Log out" variant="outline" onPress={signOut} />
    </PlaceholderScreen>
  );
}
