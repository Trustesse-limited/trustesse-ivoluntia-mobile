import type { TextStyle } from 'react-native';

/**
 * Font family names. They must match the keys passed to `useFonts` in app/_layout.tsx.
 * On React Native each weight is a separate family, so we pick the family (not fontWeight)
 * to get the right weight on both iOS and Android.
 */
export const fonts = {
  light: 'OpenSans_300Light',
  regular: 'OpenSans_400Regular',
  italic: 'OpenSans_400Regular_Italic',
  semiBold: 'OpenSans_600SemiBold',
  semiBoldItalic: 'OpenSans_600SemiBold_Italic',
  bold: 'OpenSans_700Bold',
} as const;

const t = (fontFamily: string, fontSize: number, lineHeight: number, letterSpacing = 0): TextStyle => ({
  fontFamily,
  fontSize,
  lineHeight,
  letterSpacing,
});

/** Type scale from the Figma text styles (see docs/DESIGN_TOKENS.md). */
export const typography = {
  headline: t(fonts.bold, 24, 32),
  titleLarge: t(fonts.semiBold, 20, 28),
  titleModal: t(fonts.semiBold, 18, 24, 0.5),
  title: t(fonts.semiBold, 16, 24, 0.15),
  button: t(fonts.semiBold, 16, 24, 0.5),
  buttonCompact: t(fonts.bold, 14, 20, 0.1),
  bodyLarge: t(fonts.regular, 16, 24, 0.5),
  body: t(fonts.regular, 14, 20, 0.25),
  bodyLong: t(fonts.regular, 14, 24, 0),
  bodyItalic: t(fonts.italic, 14, 20, 0.25),
  bodyStrong: t(fonts.semiBold, 14, 20, 0.25),
  inputLabel: t(fonts.semiBold, 14, 19, 0.44),
  label: t(fonts.semiBold, 14, 16, 0.4),
  labelSmall: t(fonts.semiBold, 12, 16, 0.5),
  caption: t(fonts.regular, 12, 16, 0.4),
  captionLight: t(fonts.light, 12, 16, 0),
  overline: t(fonts.regular, 11, 16, 0.5),
} as const satisfies Record<string, TextStyle>;

export type TypographyVariant = keyof typeof typography;
