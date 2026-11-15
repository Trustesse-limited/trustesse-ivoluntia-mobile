import { Stack } from 'expo-router';
import { useTheme } from '@/theme';

/** Profile setup steps (Flow 2): /setup/bio-data → /setup/location → /setup/interests → /setup/skills → /setup/photo → /setup/complete */
export default function SetupLayout() {
  const { colors } = useTheme();
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.surface }, animation: 'slide_from_right' }}>
      {/* Listed first so it's the stack's first screen when /setup is opened directly. */}
      <Stack.Screen name="bio-data" />
      <Stack.Screen name="complete" options={{ animation: 'fade', gestureEnabled: false }} />
    </Stack>
  );
}
