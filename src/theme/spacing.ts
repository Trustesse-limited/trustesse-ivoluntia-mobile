import { Platform, type ViewStyle } from 'react-native';

/** Spacing scale (px). Base unit 4. */
export const spacing = {
  none: 0,
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 40,
  huge: 60,
} as const;

/** Horizontal screen padding. App screens use 16; auth/onboarding screens use 19 in Figma. */
export const gutter = {
  app: 16,
  auth: 19,
} as const;

export const radii = {
  none: 0,
  xs: 6,
  sm: 7,
  md: 8,
  lg: 12,
  xl: 16,
  full: 1000,
} as const;

/** Component sizes taken from Figma. */
export const sizes = {
  inputHeight: 45,
  buttonHeight: 48,
  chipHeight: 40,
  pillHeight: 25,
  icon: 24,
  iconSm: 20,
  iconXs: 16,
  avatarXs: 25,
  avatarSm: 35,
  avatarLg: 85,
  thumb: 56,
  cardImage: 130,
  heroImage: 244,
  modalWidth: 320,
  headerHeight: 56,
  tabBarHeight: 64,
} as const;

/** The only shadow in the design (modals). Android uses `elevation`. */
export const shadows = {
  none: {} as ViewStyle,
  modal: Platform.select<ViewStyle>({
    ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 8 },
    default: { elevation: 6 },
  }),
} as const;
