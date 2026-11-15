/**
 * Splash (Flow 1.1) and the app's entry point / anchor route.
 * Shows the logo briefly on cold start, then decides where to go:
 *   logged in   → profile setup (Flow 2) or home
 *   logged out  → intro carousel (first time) or login
 */
import { useEffect } from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import { Logo } from '@/components';
import { useAuth } from '@/providers/AuthProvider';
import { makeStyles } from '@/theme';

const SPLASH_MS = 1200;
// Module-level flag: the delay only applies to the first launch, not to later redirects here.
let coldStart = true;

export default function Splash() {
  const styles = useStyles();
  const { isLoggedIn, needsSetup, hasSeenIntro } = useAuth();

  useEffect(() => {
    const go = () => {
      coldStart = false;
      if (isLoggedIn) router.replace(needsSetup ? '/setup/bio-data' : '/home');
      else router.replace(hasSeenIntro ? '/login' : '/intro');
    };
    if (!coldStart) return go();
    const id = setTimeout(go, SPLASH_MS);
    return () => clearTimeout(id);
  }, [isLoggedIn, needsSetup, hasSeenIntro]);

  return (
    <View style={styles.container}>
      <Logo size={96} />
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  container: { flex: 1, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
}));
