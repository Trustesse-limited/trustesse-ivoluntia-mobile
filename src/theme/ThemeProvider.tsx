/**
 * Light / dark theme (decision 32).
 *
 * The user picks Follow phone setting / Light / Dark in Preferences. The choice is saved on
 * the phone (expo-secure-store), so it applies at launch and on the login screens, before
 * any account data loads. (The server copy, `theme` in /api/me/preferences, is synced later.)
 *
 * `Appearance.setColorScheme` makes the phone's own UI follow the choice too: alerts, the date
 * picker, the keyboard. Screens read colours with `useTheme()` or `makeStyles()`.
 *
 * React note: like an Angular root service with a BehaviorSubject; components re-render
 * when the theme changes because they read it from context.
 */
import { createContext, use, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Appearance, useColorScheme } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import * as SystemUI from 'expo-system-ui';
import { darkColors, lightColors, type Palette } from './colors';

export type ThemePreference = 'system' | 'light' | 'dark';
export type ColorScheme = 'light' | 'dark';

const STORAGE_KEY = 'ivoluntia.theme';

function readSaved(): ThemePreference {
  try {
    const v = SecureStore.getItem(STORAGE_KEY);
    return v === 'light' || v === 'dark' || v === 'system' ? v : 'system';
  } catch {
    return 'system'; // storage unavailable: follow the phone
  }
}

interface ThemeValue {
  /** The user's choice. */
  preference: ThemePreference;
  setPreference: (p: ThemePreference) => void;
  /** What's on screen now. */
  scheme: ColorScheme;
  colors: Palette;
}

const ThemeContext = createContext<ThemeValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  // Read once, synchronously, so the first frame already has the right colours.
  const [preference, setPreferenceState] = useState<ThemePreference>(readSaved);
  const system = useColorScheme();
  const scheme: ColorScheme = preference === 'system' ? (system === 'dark' ? 'dark' : 'light') : preference;
  const colors = scheme === 'dark' ? darkColors : lightColors;

  // Native UI (alerts, pickers, keyboard) follows the choice; 'auto' = the phone's setting.
  useEffect(() => {
    Appearance.setColorScheme(preference === 'system' ? 'auto' : preference);
  }, [preference]);

  // The window behind every screen (visible during transitions and behind the keyboard).
  useEffect(() => {
    void SystemUI.setBackgroundColorAsync(colors.background).catch(() => {});
  }, [colors]);

  const value = useMemo<ThemeValue>(
    () => ({
      preference,
      scheme,
      colors,
      setPreference: (p) => {
        setPreferenceState(p);
        void SecureStore.setItemAsync(STORAGE_KEY, p).catch(() => {});
      },
    }),
    [preference, scheme, colors],
  );

  return <ThemeContext value={value}>{children}</ThemeContext>;
}

/**
 * Forces one theme inside a part of the screen, e.g. the certificate stays light like paper
 * even in dark mode. (Like providing a different service instance to one component subtree.)
 */
export function ThemeScope({ scheme, children }: { scheme: ColorScheme; children: ReactNode }) {
  const parent = useTheme();
  const value = useMemo<ThemeValue>(() => ({ ...parent, scheme, colors: scheme === 'dark' ? darkColors : lightColors }), [parent, scheme]);
  return <ThemeContext value={value}>{children}</ThemeContext>;
}

export function useTheme() {
  const ctx = use(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside <ThemeProvider>');
  return ctx;
}
