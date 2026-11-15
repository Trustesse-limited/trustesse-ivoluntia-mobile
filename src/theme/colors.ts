/**
 * Colour tokens. Source: docs/DESIGN_TOKENS.md (extracted from Figma).
 * Screens must use these names, never raw hex values.
 */

/** Brand blue ramp ("Blue 50–900" in the Figma style guide). 500 is the primary. */
export const blue = {
  50: '#E6F0FB',
  100: '#BFD8F7',
  200: '#99C0F2',
  300: '#73A7EE',
  400: '#4D8FE9',
  500: '#0E68DC',
  600: '#0C59BB',
  700: '#0A4A9A',
  800: '#073B78',
  900: '#052C57',
} as const;

/** Light palette (the Figma design). Screens read the current palette with useTheme / makeStyles. */
export const lightColors = {
  // Brand
  primary: blue[500],
  primaryPressed: blue[600],
  primaryTint: blue[50],
  primaryTintStrong: blue[100],
  /** Blue text, links and icons. Same as primary in light; lighter in dark (contrast). */
  primaryText: blue[500],
  primaryLink: 'rgba(14,104,220,0.9)',
  primaryBorderSubtle: 'rgba(14,104,220,0.2)',

  // Text
  textPrimary: '#141218',
  textSecondary: '#322F35',
  textTertiary: '#79767D',
  textTabInactive: '#211F26',
  textOnSurface: '#1D1B20',
  textAuthHeading: '#303030',
  textAuthSubtitle: 'rgba(48,48,48,0.8)',
  textLabel: '#4D4D4D',
  textPlaceholder: 'rgba(77,77,77,0.5)',
  textMuted: 'rgba(0,0,0,0.5)',
  textStrong: '#0D0D0D',
  textOnPrimary: '#FFFFFF',
  black: '#000000',
  white: '#FFFFFF',

  // Surfaces
  background: '#F5F5F5',
  backgroundAlt: '#F9F9F9',
  surface: '#FFFFFF',
  surfaceInput: '#FEFEFE',
  imagePlaceholder: '#D9D9D9',
  skeleton: '#E6E0E9',
  overlay: 'rgba(0,0,0,0.5)',
  /** Dark strip on a light screen (offline notice) and the reverse in dark mode. */
  inverseSurface: '#0D0D0D',
  textOnInverse: '#FFFFFF',
  /** Behind organization logos: always white (logos are often dark on transparent). */
  logoTile: '#FFFFFF',
  /** Full-screen photo viewer: always black. */
  photoBackdrop: '#000000',

  // Borders & dividers
  borderInput: '#C9C9C9',
  borderChip: '#AEA9B1',
  borderSearch: '#79767D',
  borderCard: '#E9EBED',
  divider: '#E6E0E9',
  dividerAlt: '#C0C0C0',

  // Semantic
  success: '#66BB6A',
  successTint: '#E0F1E1',
  warning: '#FFA726',
  warningTint: '#FFEDD4',
  error: '#EF5350',
  errorTint: '#FCDDDC',
  danger: '#EF5350', // Figma uses pure red for "Log Out"; mapped to the error token
  star: '#E2DC2F',
  starEmpty: '#D9D9D9',
  notificationDot: '#FF0000',
  disabledBg: '#E0E0E0',
  disabledText: '#A1A1A1',
} as const;

export type ColorToken = keyof typeof lightColors;

/** A full set of colour values: light or dark. */
export type Palette = Record<ColorToken, string>;

/**
 * Dark palette (decision 31). Not in Figma: derived from the light tokens. Contrast checked against WCAG AA:
 * body text on cards ≥ 4.5:1, secondary text ≥ 4.5:1, white on buttons 5.2:1.
 * - Neutral near-black, not pure black (less glare, cards can sit "above" the page).
 * - Cards are lighter than the page (#1E1E22 on #121214), as shadows don't show in dark.
 * - Buttons keep brand blue (white text 5.2:1); blue TEXT uses a lighter blue (5.1:1 on cards).
 * - Tints become dark, low-saturation versions so pills and icon circles don't glow.
 * - `black` is the default icon colour in headers, so it turns light here.
 */
export const darkColors: Palette = {
  // Brand
  primary: blue[500],
  primaryPressed: blue[400],
  primaryTint: '#16294A',
  primaryTintStrong: '#1D3A66',
  primaryText: blue[400],
  primaryLink: 'rgba(77,143,233,0.95)',
  primaryBorderSubtle: 'rgba(77,143,233,0.35)',

  // Text
  textPrimary: '#ECEAF0',
  textSecondary: '#CAC5CD',
  textTertiary: '#938F99',
  textTabInactive: '#CAC5CD',
  textOnSurface: '#E6E0E9',
  textAuthHeading: '#ECEAF0',
  textAuthSubtitle: 'rgba(236,234,240,0.75)',
  textLabel: '#C4C0C8',
  textPlaceholder: 'rgba(236,234,240,0.4)',
  textMuted: 'rgba(255,255,255,0.6)',
  textStrong: '#F5F5F5',
  textOnPrimary: '#FFFFFF',
  black: '#ECEAF0',
  white: '#FFFFFF',

  // Surfaces
  background: '#121214',
  backgroundAlt: '#17171A',
  surface: '#1E1E22',
  surfaceInput: '#232328',
  imagePlaceholder: '#2C2C31',
  skeleton: '#2A2830',
  overlay: 'rgba(0,0,0,0.7)',
  inverseSurface: '#ECEAF0',
  textOnInverse: '#121214',
  logoTile: '#FFFFFF',
  photoBackdrop: '#000000',

  // Borders & dividers
  borderInput: '#5E5A63',
  borderChip: '#6E6B73',
  borderSearch: '#938F99',
  borderCard: '#2C2C31',
  divider: '#2E2C33',
  dividerAlt: '#48464C',

  // Semantic (lighter tones read better on dark; tints become dark backgrounds)
  success: '#81C784',
  successTint: '#1E3321',
  warning: '#FFB74D',
  warningTint: '#3D2C12',
  error: '#F28B82',
  errorTint: '#3D1A1A',
  danger: '#F28B82',
  star: '#E2DC2F',
  starEmpty: '#48464C',
  notificationDot: '#FF5449',
  disabledBg: '#2C2C31',
  disabledText: '#6E6B73',
};
