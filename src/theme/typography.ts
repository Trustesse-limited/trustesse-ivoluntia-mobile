import type { TextStyle } from 'react-native';

/**
 * Font family names. They must match the keys passed to `useFonts` in app/_layout.tsx.
 * On React Native each weight is a separate family, so we pick the family (not fontWeight)
 * to get the right weight on both iOS and Android.
 *
 * Typeface: Inter (replaced Open Sans on 2026-11-09, at the product owner's request).
 */
export const fonts = {
  light: 'Inter_300Light',
  regular: 'Inter_400Regular',
  italic: 'Inter_400Regular_Italic',
  medium: 'Inter_500Medium',
  semiBold: 'Inter_600SemiBold',
  semiBoldItalic: 'Inter_600SemiBold_Italic',
  bold: 'Inter_700Bold',
} as const;

const t = (fontFamily: string, fontSize: number, lineHeight: number, letterSpacing = 0): TextStyle => ({
  fontFamily,
  fontSize,
  lineHeight,
  letterSpacing,
});

/**
 * Type scale. Sizes and line heights follow the Figma text styles (docs/DESIGN_TOKENS.md).
 * Weights and tracking are re-balanced for Inter:
 * - Medium (500) for labels and small UI text instead of SemiBold, which looks heavy.
 * - SemiBold (600) for titles and buttons; Bold only for big numbers.
 * - Tighter tracking than the Material values in Figma (Inter is designed for ~0 tracking).
 */
export const typography = {
  headline: t(fonts.bold, 24, 32, -0.3),
  titleLarge: t(fonts.semiBold, 20, 28, -0.2),
  titleModal: t(fonts.semiBold, 18, 24, -0.1),
  title: t(fonts.semiBold, 16, 24, -0.1),
  button: t(fonts.semiBold, 16, 24, 0),
  buttonCompact: t(fonts.semiBold, 14, 20, 0),
  bodyLarge: t(fonts.regular, 16, 24, 0),
  body: t(fonts.regular, 14, 20, 0),
  bodyLong: t(fonts.regular, 14, 22, 0),
  bodyItalic: t(fonts.italic, 14, 20, 0),
  bodyStrong: t(fonts.medium, 14, 20, 0),
  inputLabel: t(fonts.medium, 14, 20, 0),
  label: t(fonts.medium, 14, 18, 0),
  labelSmall: t(fonts.medium, 12, 16, 0.1),
  caption: t(fonts.regular, 12, 16, 0.1),
  captionLight: t(fonts.regular, 12, 16, 0.1),
  overline: t(fonts.regular, 11, 16, 0.2),
} as const satisfies Record<string, TextStyle>;

export type TypographyVariant = keyof typeof typography;
