import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { colors } from '@/theme';

export function Divider({ strong, style }: { strong?: boolean; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.line, { backgroundColor: strong ? colors.dividerAlt : colors.divider }, style]} />;
}

const styles = StyleSheet.create({ line: { height: 1, alignSelf: 'stretch' } });
