import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme, gutter, sizes, spacing } from '@/theme';
import { Icon } from './icons/Icon';
import { OfflineNotice } from './OfflineNotice';
import { Text } from './Text';

export interface ScreenHeaderProps {
  title?: string;
  /** Show the back arrow. Defaults to going back in the stack. */
  back?: boolean | (() => void);
  /** 'center' (Program Details, My Activity) or 'left' (More). */
  align?: 'center' | 'left';
  right?: ReactNode;
  /** White (default) or transparent, e.g. auth screens on a white background. */
  transparent?: boolean;
}

/**
 * Figma: the white header block with status bar + back arrow + title (2128:5339).
 * We draw our own header instead of the native one so it matches the design exactly.
 * It pads itself by the top safe-area inset (notch / dynamic island).
 */
export function ScreenHeader({ title, back, align = 'center', right, transparent }: ScreenHeaderProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const onBack = typeof back === 'function' ? back : () => router.back();

  return (
    <>
    <View
      style={[
        styles.container,
        { paddingTop: insets.top + spacing.md, backgroundColor: transparent ? 'transparent' : colors.surface },
      ]}
    >
      <View style={styles.row}>
        <View style={styles.side}>
          {back && (
            <Pressable onPress={onBack} hitSlop={12} accessibilityRole="button" accessibilityLabel="Go back">
              <Icon name="arrow-left" color="black" />
            </Pressable>
          )}
        </View>
        {title && (
          <Text
            variant="title"
            numberOfLines={1}
            style={[styles.title, align === 'center' ? styles.titleCenter : styles.titleLeft, !back && align === 'left' && styles.titleNoBack]}
            accessibilityRole="header"
          >
            {title}
          </Text>
        )}
        <View style={[styles.side, styles.right]}>{right}</View>
      </View>
    </View>
    <OfflineNotice />
    </>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: gutter.app + 1, paddingBottom: 20 },
  row: { minHeight: sizes.icon, flexDirection: 'row', alignItems: 'center' },
  side: { minWidth: 32, flexDirection: 'row', alignItems: 'center' },
  right: { justifyContent: 'flex-end', gap: 18 },
  title: { flex: 1 },
  titleCenter: { textAlign: 'center' },
  titleLeft: { textAlign: 'left', marginLeft: spacing.sm },
  titleNoBack: { marginLeft: -32 },
});
