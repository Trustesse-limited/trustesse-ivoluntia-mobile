import type { ReactNode } from 'react';
import { Modal, Pressable, View } from 'react-native';
import { makeStyles, radii, shadows, sizes, spacing } from '@/theme';
import { Button, type ButtonVariant } from './Button';
import { Icon, type IconName } from './icons/Icon';
import type { ColorToken } from '@/theme';
import { Text } from './Text';

export interface DialogAction {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  loading?: boolean;
}

export interface DialogProps {
  visible: boolean;
  onClose: () => void;
  title: string;
  message?: ReactNode;
  /** Shows the green check (success modals: "Donation Successful", "Report Submitted"). */
  success?: boolean;
  /** 1 or 2 actions. Two render side by side, as Cancel / Confirm in Figma. */
  actions: DialogAction[];
  /** Tapping the backdrop closes it (default true). */
  dismissable?: boolean;
  /** Icon above the title, e.g. the red log-out icon (Figma 4987:8272). */
  icon?: { name: IconName; color: ColorToken };
}

/**
 * Figma: confirmation modal (3198:8034): 320px white card, radius 16, shadow 0/4/8 20%,
 * centred 18px semibold title, italic grey message, then buttons.
 * Implemented with RN's built-in <Modal>, so no extra library is needed.
 */
export function Dialog({ visible, onClose, title, message, success, actions, dismissable = true, icon }: DialogProps) {
  const styles = useStyles();
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <Pressable style={styles.backdrop} onPress={dismissable ? onClose : undefined} accessibilityLabel="Close dialog">
        {/* Inner Pressable stops taps on the card from closing the dialog. */}
        <Pressable style={styles.card} onPress={() => {}} accessibilityViewIsModal>
          {success && <Icon name="check-circle" size={56} color="success" style={styles.icon} />}
          {icon && !success && <Icon name={icon.name} size={40} color={icon.color} style={styles.icon} />}
          <Text variant="titleModal" align="center">
            {title}
          </Text>
          {message != null &&
            (typeof message === 'string' ? (
              <Text variant="bodyItalic" color="textTertiary" align="center">
                {message}
              </Text>
            ) : (
              message
            ))}
          <View style={[styles.actions, actions.length === 1 && styles.actionsSingle]}>
            {actions.map((a) => (
              <Button
                key={a.label}
                title={a.label}
                onPress={a.onPress}
                loading={a.loading}
                variant={a.variant ?? 'primary'}
                fullWidth={false}
                style={styles.action}
              />
            ))}
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const useStyles = makeStyles((colors) => ({
  backdrop: {
    flex: 1,
    backgroundColor: colors.overlay,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  card: {
    width: '100%',
    maxWidth: sizes.modalWidth,
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    paddingHorizontal: 30,
    paddingVertical: 40,
    gap: 22,
    ...shadows.modal,
  },
  icon: { alignSelf: 'center' },
  actions: { flexDirection: 'row', gap: spacing.lg, marginTop: 10 },
  actionsSingle: { justifyContent: 'center' },
  action: { flex: 1, paddingHorizontal: spacing.sm },
}));
