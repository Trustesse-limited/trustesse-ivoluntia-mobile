/**
 * Root layout: Expo Router renders this around every screen (like AppComponent + its providers).
 * Files in app/ become routes automatically: app/(auth)/login.tsx → "/login".
 * Folders in (parentheses) are "groups": they organise files without adding to the URL.
 */
import { useEffect } from 'react';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { QueryClientProvider } from '@tanstack/react-query';
import { Inter_300Light } from '@expo-google-fonts/inter/300Light';
import { Inter_400Regular } from '@expo-google-fonts/inter/400Regular';
import { Inter_400Regular_Italic } from '@expo-google-fonts/inter/400Regular_Italic';
import { Inter_500Medium } from '@expo-google-fonts/inter/500Medium';
import { Inter_600SemiBold } from '@expo-google-fonts/inter/600SemiBold';
import { Inter_600SemiBold_Italic } from '@expo-google-fonts/inter/600SemiBold_Italic';
import { Inter_700Bold } from '@expo-google-fonts/inter/700Bold';
import { AuthProvider, useAuth } from '@/providers/AuthProvider';
import { queryClient } from '@/services';
import { ThemeProvider, useTheme } from '@/theme';

// Keep the native splash visible until fonts are ready, so there's no flash of system font.
SplashScreen.preventAutoHideAsync();

/**
 * Route guards. `Stack.Protected` hides a group unless `guard` is true.
 * When the guard flips (log in / log out), Expo Router redirects to the
 * anchor route (app/index.tsx, our splash), which then routes onward.
 */
function RootNavigator() {
  const { colors, scheme } = useTheme();
  const { isLoggedIn } = useAuth();
  return (
    <>
    {/* Light icons on dark screens and the reverse. */}
    <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
    <Stack
      screenOptions={{
        headerShown: false, // every screen draws <ScreenHeader> to match Figma
        contentStyle: { backgroundColor: colors.background },
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen name="index" options={{ animation: 'fade' }} />
      <Stack.Protected guard={!isLoggedIn}>
        <Stack.Screen name="(auth)" />
      </Stack.Protected>
      <Stack.Protected guard={isLoggedIn}>
        <Stack.Screen name="(app)" options={{ animation: 'fade' }} />
      </Stack.Protected>
      <Stack.Screen name="dev/gallery" />
    </Stack>
    </>
  );
}

export default function RootLayout() {
  // Keys must match `fonts` in src/theme/typography.ts.
  const [fontsLoaded, fontError] = useFonts({
    Inter_300Light,
    Inter_400Regular,
    Inter_400Regular_Italic,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_600SemiBold_Italic,
    Inter_700Bold,
  });

  useEffect(() => {
    if (fontsLoaded || fontError) SplashScreen.hideAsync();
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) return null;

  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <QueryClientProvider client={queryClient}>
          <AuthProvider>
            <RootNavigator />
          </AuthProvider>
        </QueryClientProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
