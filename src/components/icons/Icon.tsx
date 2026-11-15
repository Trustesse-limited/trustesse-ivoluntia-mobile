import { memo } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { useTheme, sizes, type ColorToken } from '@/theme';
import { icons, type IconName } from './registry';

export interface IconProps {
  name: IconName;
  size?: number;
  /** Theme colour token. Ignored by multi-colour icons (e.g. google). */
  color?: ColorToken;
  style?: StyleProp<ViewStyle>;
}

/**
 * Renders an icon exported from Figma (see scripts/build-icons.mjs).
 * `memo` skips re-rendering when props haven't changed, a bit like OnPush.
 */
export const Icon = memo(function Icon({ name, size = sizes.icon, color = 'textPrimary', style }: IconProps) {
  const { colors } = useTheme();
  const { xml, aspect } = icons[name];
  const width = aspect >= 1 ? size : size * aspect;
  const height = aspect >= 1 ? size / aspect : size;
  return <SvgXml xml={xml} width={width} height={height} color={colors[color]} style={style} />;
});

export type { IconName };
