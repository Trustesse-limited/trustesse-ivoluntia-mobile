import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '@/theme';

export function Divider({ strong, style }: { strong?: boolean; style?: StyleProp<ViewStyle> }) {
  const { colors } = useTheme();
  return <View style={[styles.line, { backgroundColor: strong ? colors.dividerAlt : colors.divider }, style]} />;
}

const styles = StyleSheet.create({ line: { height: 1, alignSelf: 'stretch' } });
