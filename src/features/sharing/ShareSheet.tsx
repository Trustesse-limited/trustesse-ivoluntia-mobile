import { useRef } from 'react';
import { Alert, Platform, Share, StyleSheet, View } from 'react-native';
import { BottomSheet, MenuRow, Text } from '@/components';
import { sharingService, type ShareTarget } from '@/services';
import { spacing } from '@/theme';
import { openUrl } from '@/utils/openUrl';

type Channel = 'linkedin' | 'other';

/** LinkedIn's share page. It only accepts a URL; the preview comes from that page's Open Graph tags. */
const linkedInShareUrl = (url: string) => `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`;

/**
 * Share sheet (decision 19): "Share on LinkedIn" or "More options" (the phone's share menu:
 * WhatsApp, X, copy link...). Reused for programs now and badges / certificates later.
 *
 * iOS can't open the system share menu while this sheet is still closing, so the action
 * waits for the sheet's onDismiss there (same fix as the photo picker).
 */
export function ShareSheet({
  visible,
  onClose,
  target,
  title = 'Share',
  message,
}: {
  visible: boolean;
  onClose: () => void;
  target: ShareTarget;
  title?: string;
  /** Text that goes with the link, e.g. "Join me at Tree Planting on iVoluntia!" */
  message: string;
}) {
  const pending = useRef<Channel | null>(null);

  const share = async (channel: Channel) => {
    try {
      const { url } = await sharingService.createShareLink(target, channel);
      if (channel === 'linkedin') return void (await openUrl(linkedInShareUrl(url)));
      // iOS takes the link separately; Android only shows `message`, so the link goes inside it.
      await Share.share(Platform.OS === 'ios' ? { message, url } : { message: `${message}\n${url}`, title });
    } catch (e) {
      Alert.alert('Couldn’t share', e instanceof Error ? e.message : 'Please try again.');
    }
  };

  const pick = (channel: Channel) => {
    if (Platform.OS === 'ios') {
      pending.current = channel;
      onClose();
    } else {
      onClose();
      share(channel);
    }
  };

  const onDismiss = () => {
    const channel = pending.current;
    pending.current = null;
    if (channel) share(channel);
  };

  return (
    <BottomSheet visible={visible} onClose={onClose} onDismiss={onDismiss} title={title} maxHeight="60%">
      <View style={styles.body}>
        <Text variant="body" color="textSecondary">
          {message}
        </Text>
        <View style={styles.rows}>
          <MenuRow icon="linkedin" label="Share on LinkedIn" color="primaryText" onPress={() => pick('linkedin')} />
          <MenuRow icon="share" label="More options" onPress={() => pick('other')} />
        </View>
      </View>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  body: { gap: spacing.lg, paddingHorizontal: spacing.lg, paddingTop: spacing.xs },
  rows: { gap: spacing.xl },
});
