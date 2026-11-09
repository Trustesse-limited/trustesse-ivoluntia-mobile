/** TEMPORARY: the More menu (profile, settings, support) arrives in Flow 9. */
import { router } from 'expo-router';
import { Button } from '@/components';
import { PlaceholderScreen } from '@/components/PlaceholderScreen';
import { useAuth } from '@/providers/AuthProvider';

export default function MorePlaceholder() {
  const { user, signOut } = useAuth();
  return (
    <PlaceholderScreen
      title="More"
      icon="settings"
      heading={`${user?.firstName ?? ''} ${user?.lastName ?? ''}`.trim() || 'More'}
      message={`${user?.email}. Profile, impact, preferences, security and support are built in Flow 9.`}
    >
      <Button title="My Programs" leftIcon="hand-heart" onPress={() => router.push('/my-programs')} />
      <Button title="Open component gallery" variant="outline" onPress={() => router.push('/dev/gallery')} />
      <Button title="Log out" variant="danger" onPress={signOut} />
    </PlaceholderScreen>
  );
}
