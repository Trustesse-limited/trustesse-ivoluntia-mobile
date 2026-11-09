import { Stack } from 'expo-router';
import { colors } from '@/theme';

/** Onboarding & auth screens (Flow 1). White background, custom headers. */
export default function AuthLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.surface },
        animation: 'slide_from_right',
      }}
    />
  );
}
