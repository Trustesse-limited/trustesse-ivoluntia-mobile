import { Modal, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { makeStyles, radii, shadows, spacing } from '@/theme';
import { Icon, type IconName } from './icons/Icon';
import { Text } from './Text';

export interface PopoverItem {
  label: string;
  icon?: IconName;
  onPress: () => void;
  danger?: boolean;
}

const WIDTH = 200;
const ROW = 44;

/**
 * Small menu that opens where you tapped (Figma 5078:8719: "Delete" / "Mark as read").
 * Open it from a ⋮ button or a long press, passing the touch position as `anchor`
 * (`event.nativeEvent.pageX / pageY`). Tapping outside closes it.
 */
export function PopoverMenu({
  visible,
  anchor,
  items,
  onClose,
}: {
  visible: boolean;
  anchor?: { x: number; y: number };
  items: PopoverItem[];
  onClose: () => void;
}) {
  const styles = useStyles();
  const { width, height } = useWindowDimensions();
  const menuHeight = items.length * ROW + spacing.sm * 2;
  const x = anchor?.x ?? width - spacing.lg;
  const y = anchor?.y ?? 80;
  // Right-align the menu to the tap, keep it on screen, and flip above when near the bottom.
  const left = Math.min(Math.max(spacing.lg, x - WIDTH + spacing.lg), width - WIDTH - spacing.lg);
  const top = y + menuHeight + spacing.lg > height ? y - menuHeight - spacing.sm : y + spacing.sm;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Close menu" />
      <View style={[styles.menu, { left, top }]} accessibilityRole="menu">
        {items.map((item) => (
          <Pressable
            key={item.label}
            onPress={() => {
              onClose();
              item.onPress();
            }}
            accessibilityRole="menuitem"
            style={({ pressed }) => [styles.row, pressed && styles.pressed]}
          >
            {item.icon && <Icon name={item.icon} size={20} color={item.danger ? 'error' : 'textPrimary'} />}
            <Text variant="body" color={item.danger ? 'error' : 'textPrimary'}>
              {item.label}
            </Text>
          </Pressable>
        ))}
      </View>
    </Modal>
  );
}

const useStyles = makeStyles((colors) => ({
  menu: {
    position: 'absolute',
    width: WIDTH,
    paddingVertical: spacing.sm,
    borderRadius: radii.lg,
    backgroundColor: colors.surface,
    ...shadows.modal,
  },
  row: { height: ROW, flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingHorizontal: spacing.lg },
  pressed: { backgroundColor: colors.backgroundAlt },
}));
