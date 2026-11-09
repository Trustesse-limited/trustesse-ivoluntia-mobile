/** TEMPORARY: the real Home (programs list + tabs) arrives in Flow 3. */
import { router } from 'expo-router';
import { Button } from '@/components';
import { PlaceholderScreen } from '@/components/PlaceholderScreen';
import { useAuth } from '@/providers/AuthProvider';

export default function HomePlaceholder() {
  const { user, signOut } = useAuth();
  return (
    <PlaceholderScreen
      title="Home"
      icon="home"
      heading={`Hello, ${user?.lastName || user?.firstName || 'there'}!`}
      message={`You're logged in as ${user?.email}. The programs feed and bottom tabs are built in Flow 3.`}
    >
      <Button title="Open component gallery" variant="outline" onPress={() => router.push('/dev/gallery')} />
      <Button title="Log out" onPress={signOut} />
    </PlaceholderScreen>
  );
}
