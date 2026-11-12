import { StyleSheet, View } from 'react-native';
import { BottomSheet, MenuRow, Text } from '@/components';
import { spacing } from '@/theme';
import type { Organization } from '@/types';
import { openUrl } from '@/utils/openUrl';

/** wa.me wants digits only, with the country code: "+234 800 000 0002" → "2348000000002". */
const whatsappUrl = (phone: string) => `https://wa.me/${phone.replace(/\D/g, '')}`;

/**
 * "Contact admin" (added, not in Figma): WhatsApp, email or call the organization's admin.
 * Uses the phone's own apps (decision: chat with organizers opens WhatsApp, no in-app chat).
 */
export function ContactSheet({
  organization: o,
  visible,
  onClose,
}: {
  organization: Pick<Organization, 'name' | 'email' | 'phone'>;
  visible: boolean;
  onClose: () => void;
}) {
  const go = (url: string) => {
    onClose();
    openUrl(url);
  };
  return (
    <BottomSheet visible={visible} onClose={onClose} title="Contact admin" maxHeight="60%">
      <View style={styles.body}>
        <Text variant="body" color="textSecondary">
          Reach the team at {o.name}. Replies come from them, outside iVoluntia.
        </Text>
        <View style={styles.rows}>
          {o.phone && <MenuRow icon="whatsapp" label="Chat on WhatsApp" onPress={() => go(whatsappUrl(o.phone!))} />}
          {o.email && <MenuRow icon="mail" label={`Email ${o.email}`} onPress={() => go(`mailto:${o.email}`)} />}
          {o.phone && <MenuRow icon="phone" label={`Call ${o.phone}`} onPress={() => go(`tel:${o.phone}`)} />}
        </View>
      </View>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  body: { gap: spacing.lg, paddingHorizontal: spacing.lg, paddingTop: spacing.xs },
  rows: { gap: spacing.xl },
});
