import { Stack } from 'expo-router';
import { useAuth } from '@/providers/AuthProvider';
import { useTheme } from '@/theme';

/**
 * Logged-in area: the bottom tabs, plus screens pushed on top of them
 * (program details, notifications, donate...). Profile setup is only reachable
 * while it's unfinished.
 */
export default function AppLayout() {
  const { colors } = useTheme();
  const { needsSetup } = useAuth();
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background }, animation: 'slide_from_right' }}>
      <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
      <Stack.Protected guard={needsSetup}>
        <Stack.Screen name="setup" options={{ gestureEnabled: false }} />
      </Stack.Protected>
    </Stack>
  );
}
