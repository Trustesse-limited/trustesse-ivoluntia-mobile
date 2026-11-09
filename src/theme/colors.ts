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

export const colors = {
  // Brand
  primary: blue[500],
  primaryPressed: blue[600],
  primaryTint: blue[50],
  primaryTintStrong: blue[100],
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

export type ColorToken = keyof typeof colors;
