import { Stack } from 'expo-router';
import { useAuth } from '@/providers/AuthProvider';
import { colors } from '@/theme';

/**
 * Logged-in area. Profile setup is only reachable while it's unfinished.
 * Flow 3 turns `home` into the bottom-tab navigator (Home / Activity / More).
 */
export default function AppLayout() {
  const { needsSetup } = useAuth();
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
      <Stack.Screen name="home" />
      <Stack.Protected guard={needsSetup}>
        <Stack.Screen name="setup" options={{ gestureEnabled: false }} />
      </Stack.Protected>
    </Stack>
  );
}
