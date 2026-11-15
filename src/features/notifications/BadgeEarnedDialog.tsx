import { useEffect, useState } from 'react';
import { Modal, Pressable, View } from 'react-native';
import { Button, Icon, Text } from '@/components';
import { ShareSheet } from '@/features/sharing/ShareSheet';
import { makeStyles, radii, shadows, sizes, spacing } from '@/theme';
import type { Badge } from '@/types';
import { formatDateOrdinal } from '@/utils/format';

/** The badge medal. Uses an icon until the badge artwork (Figma's medal images) is exported. */
export function BadgeMedal({ size = 72, earned = true }: { size?: number; earned?: boolean }) {
  const styles = useStyles();
  return (
    <View style={[styles.medal, { width: size, height: size }, !earned && styles.medalLocked]}>
      <Icon name={earned ? 'badge' : 'lock'} size={size * 0.55} color={earned ? 'primaryText' : 'textTertiary'} />
    </View>
  );
}

/**
 * "Badge earned" popup (Figma 5403:8536): medal, name, why it was awarded, "Earned October
 * 10th 2025", "Share Achievements" (LinkedIn or the phone's share menu, decision 19).
 * The share sheet opens after the popup has faded out (iOS shows one modal at a time).
 */
export function BadgeEarnedDialog({ badge, visible, onClose }: { badge?: Badge; visible: boolean; onClose: () => void }) {
  const styles = useStyles();
  const [shown, setShown] = useState(badge);
  if (badge && badge !== shown) setShown(badge);
  const [wantShare, setWantShare] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);

  useEffect(() => {
    if (!wantShare || visible) return;
    const t = setTimeout(() => {
      setWantShare(false);
      setShareOpen(true);
    }, 350);
    return () => clearTimeout(t);
  }, [wantShare, visible]);

  return (
    <>
      <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
        <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel="Close">
          <Pressable style={styles.card} onPress={() => {}} accessibilityViewIsModal>
            <Pressable onPress={onClose} hitSlop={12} style={styles.close} accessibilityRole="button" accessibilityLabel="Close">
              <Icon name="close" size={22} color="textSecondary" />
            </Pressable>
            {shown && (
              <>
                <BadgeMedal />
                <Text variant="titleModal" align="center">
                  {shown.name}
                </Text>
                <Text variant="body" color="textSecondary" align="center">
                  {shown.description}
                </Text>
                {shown.earnedAt && (
                  <Text variant="body" color="textSecondary" align="center">
                    Earned {formatDateOrdinal(shown.earnedAt)}
                  </Text>
                )}
                <Button
                  title="Share Achievements"
                  onPress={() => {
                    setWantShare(true);
                    onClose();
                  }}
                  style={styles.share}
                />
              </>
            )}
          </Pressable>
        </Pressable>
      </Modal>
      {shown && (
        <ShareSheet
          visible={shareOpen}
          onClose={() => setShareOpen(false)}
          target={{ type: 'badge', id: shown.id }}
          title="Share achievement"
          message={`I earned the “${shown.name}” badge on iVoluntia: ${shown.description.charAt(0).toLowerCase()}${shown.description.slice(1)}. 🏅`}
        />
      )}
    </>
  );
}

const useStyles = makeStyles((colors) => ({
  backdrop: { flex: 1, backgroundColor: colors.overlay, alignItems: 'center', justifyContent: 'center', padding: spacing.lg },
  card: {
    width: sizes.modalWidth,
    maxWidth: '100%',
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    padding: spacing.xl,
    paddingTop: spacing.xxl,
    alignItems: 'center',
    gap: spacing.md,
    ...shadows.modal,
  },
  close: { position: 'absolute', top: spacing.md, right: spacing.md },
  share: { alignSelf: 'stretch', marginTop: spacing.sm },
  medal: { borderRadius: radii.full, backgroundColor: colors.primaryTint, alignItems: 'center', justifyContent: 'center' },
  medalLocked: { backgroundColor: colors.background },
}));
