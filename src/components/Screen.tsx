import type { ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';
import { useTheme, gutter, spacing, type ColorToken } from '@/theme';

export interface ScreenProps {
  children: ReactNode;
  /** Scrollable content (default). Use false for screens that render their own FlatList. */
  scroll?: boolean;
  /** Wrap in KeyboardAvoidingView. Turn on for forms. */
  keyboard?: boolean;
  background?: ColorToken;
  /** Horizontal padding: 'app' 16px, 'auth' 19px, or none. */
  padding?: keyof typeof gutter | 'none';
  /** Safe-area edges to pad. A header usually handles 'top', so the default is bottom-only. */
  edges?: Edge[];
  /** Pinned below the scroll area, e.g. a primary CTA. Stays above the keyboard. */
  footer?: ReactNode;
  header?: ReactNode;
  refreshing?: boolean;
  onRefresh?: () => void;
  contentStyle?: StyleProp<ViewStyle>;
}

/**
 * Base layout for every screen: safe areas, background, keyboard handling,
 * scrolling and pull-to-refresh in one place.
 */
export function Screen({
  children,
  scroll = true,
  keyboard = false,
  background = 'background',
  padding = 'app',
  edges = ['bottom'],
  footer,
  header,
  refreshing,
  onRefresh,
  contentStyle,
}: ScreenProps) {
  const { colors } = useTheme();
  const horizontal = padding === 'none' ? 0 : gutter[padding];
  const inner = scroll ? (
    <ScrollView
      style={styles.flex}
      contentContainerStyle={[{ paddingHorizontal: horizontal, paddingVertical: spacing.lg }, styles.grow, contentStyle]}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
      refreshControl={
        onRefresh ? (
          <RefreshControl refreshing={!!refreshing} onRefresh={onRefresh} tintColor={colors.primaryText} colors={[colors.primaryText]} />
        ) : undefined
      }
    >
      {children}
    </ScrollView>
  ) : (
    <View style={[styles.flex, { paddingHorizontal: horizontal }, contentStyle]}>{children}</View>
  );

  const body = (
    <>
      {inner}
      {footer && <View style={[styles.footer, { paddingHorizontal: horizontal }]}>{footer}</View>}
    </>
  );

  return (
    <SafeAreaView edges={edges} style={[styles.flex, { backgroundColor: colors[background] }]}>
      {header}
      {keyboard ? (
        <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          {body}
        </KeyboardAvoidingView>
      ) : (
        body
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  grow: { flexGrow: 1 },
  footer: { paddingTop: spacing.sm, paddingBottom: spacing.lg },
});
