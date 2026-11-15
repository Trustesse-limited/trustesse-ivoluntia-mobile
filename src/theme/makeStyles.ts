import { StyleSheet } from 'react-native';
import { darkColors, lightColors, type Palette } from './colors';
import { useTheme } from './ThemeProvider';

/** The object shape StyleSheet.create accepts (its exported type has an internal name in RN 0.88). */
type Styles = Parameters<typeof StyleSheet.create>[0];

/**
 * Themed styles. Replaces `StyleSheet.create` wherever a style uses colours:
 *
 *   const useStyles = makeStyles((colors) => ({ card: { backgroundColor: colors.surface } }));
 *   function Card() { const styles = useStyles(); ... }
 *
 * Both versions (light and dark) are built once, when the file loads; the hook just picks
 * the one for the current theme, so switching themes costs nothing.
 */
export function makeStyles<T extends Styles>(build: (colors: Palette) => T) {
  const sheets = { light: StyleSheet.create(build(lightColors)), dark: StyleSheet.create(build(darkColors)) };
  return function useStyles(): Readonly<T> {
    return sheets[useTheme().scheme];
  };
}
