import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { makeStyles, radii, spacing } from '@/theme';
import { Icon } from './icons/Icon';
import { Text } from './Text';

export interface BottomSheetProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
  /** Pinned under the content, e.g. a "Done" button. */
  footer?: ReactNode;
  /** Max height as a fraction of the screen (default 0.8). */
  maxHeight?: `${number}%`;
  /** iOS: called once the sheet has fully slid away (safe to open another modal/picker). */
  onDismiss?: () => void;
}

/**
 * Sheet that slides up from the bottom. Used by SelectField, DateField (iOS), the photo
 * picker and, in Flow 3, the Home filters. Built on RN's <Modal>, so no extra library.
 */
export function BottomSheet({ visible, onClose, title, children, footer, maxHeight = '80%', onDismiss }: BottomSheetProps) {
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const { height: screenHeight } = useWindowDimensions();
  // A % max height has nothing to measure against inside the KeyboardAvoidingView (it sizes
  // to its content), so the sheet came out shorter than its content. Use pixels instead.
  const maxHeightPx = (parseFloat(maxHeight) / 100) * screenHeight;
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose} onDismiss={onDismiss} statusBarTranslucent>
      <View style={styles.root}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Close" />
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <View style={[styles.sheet, { maxHeight: maxHeightPx, paddingBottom: Math.max(insets.bottom, spacing.lg) }]} accessibilityViewIsModal>
            <View style={styles.handle} />
            {title && (
              <View style={styles.header}>
                <Text variant="title" accessibilityRole="header">
                  {title}
                </Text>
                <Pressable onPress={onClose} hitSlop={12} accessibilityRole="button" accessibilityLabel="Close">
                  <Icon name="close" size={22} color="textSecondary" />
                </Pressable>
              </View>
            )}
            <View style={styles.content}>{children}</View>
            {footer && <View style={styles.footer}>{footer}</View>}
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

const useStyles = makeStyles((colors) => ({
  root: { flex: 1, justifyContent: 'flex-end', backgroundColor: colors.overlay },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radii.xl + 4,
    borderTopRightRadius: radii.xl + 4,
    paddingTop: spacing.sm,
  },
  handle: { alignSelf: 'center', width: 40, height: 4, borderRadius: radii.full, backgroundColor: colors.divider, marginBottom: spacing.sm },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  content: { flexShrink: 1 },
  footer: { paddingHorizontal: spacing.lg, paddingTop: spacing.md },
}));
