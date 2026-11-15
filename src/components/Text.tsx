import { Text as RNText, type TextProps as RNTextProps } from 'react-native';
import { useTheme, typography, type ColorToken, type TypographyVariant } from '@/theme';

/**
 * Themed text. Always use this instead of React Native's <Text> so fonts and
 * sizes come from the type scale.
 *
 * React note: a "component" is a function that takes props (like @Input()s) and
 * returns JSX (like a template). `...rest` forwards any other <Text> props.
 */
export interface TextProps extends RNTextProps {
  variant?: TypographyVariant;
  color?: ColorToken;
  align?: 'left' | 'center' | 'right';
}

export function Text({ variant = 'body', color = 'textPrimary', align, style, ...rest }: TextProps) {
  const { colors } = useTheme();
  return (
    <RNText
      // Respect the user's font-size setting, but cap it so layouts don't break.
      maxFontSizeMultiplier={1.4}
      style={[typography[variant], { color: colors[color] }, align && { textAlign: align }, style]}
      {...rest}
    />
  );
}
