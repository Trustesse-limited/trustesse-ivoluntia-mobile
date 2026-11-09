import { Stack } from 'expo-router';
import { colors } from '@/theme';

/**
 * Logged-in area. Flow 3 turns this into the bottom-tab navigator (Home / Activity / More).
 */
export default function AppLayout() {
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }} />;
}
