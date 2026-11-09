/**
 * Root layout: Expo Router renders this around every screen (like AppComponent + its providers).
 * Files in app/ become routes automatically: app/index.tsx → "/", app/programs/[id].tsx → "/programs/123".
 */
import { useEffect } from 'react';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { QueryClientProvider } from '@tanstack/react-query';
import { OpenSans_300Light } from '@expo-google-fonts/open-sans/300Light';
import { OpenSans_400Regular } from '@expo-google-fonts/open-sans/400Regular';
import { OpenSans_400Regular_Italic } from '@expo-google-fonts/open-sans/400Regular_Italic';
import { OpenSans_600SemiBold } from '@expo-google-fonts/open-sans/600SemiBold';
import { OpenSans_600SemiBold_Italic } from '@expo-google-fonts/open-sans/600SemiBold_Italic';
import { OpenSans_700Bold } from '@expo-google-fonts/open-sans/700Bold';
import { queryClient } from '@/services';
import { colors } from '@/theme';

// Keep the native splash visible until fonts are ready, so there's no flash of system font.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  // Keys must match `fonts` in src/theme/typography.ts.
  const [fontsLoaded, fontError] = useFonts({
    OpenSans_300Light,
    OpenSans_400Regular,
    OpenSans_400Regular_Italic,
    OpenSans_600SemiBold,
    OpenSans_600SemiBold_Italic,
    OpenSans_700Bold,
  });

  useEffect(() => {
    if (fontsLoaded || fontError) SplashScreen.hideAsync();
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) return null;

  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <StatusBar style="dark" />
        <Stack
          screenOptions={{
            headerShown: false, // every screen draws <ScreenHeader> to match Figma
            contentStyle: { backgroundColor: colors.background },
            animation: 'slide_from_right',
          }}
        />
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}
