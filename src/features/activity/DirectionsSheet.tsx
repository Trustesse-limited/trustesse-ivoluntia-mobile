import { StyleSheet, View } from 'react-native';
import { BottomSheet, Button, Icon, Text } from '@/components';
import { spacing } from '@/theme';
import type { Program } from '@/types';
import { formatLocation } from '@/utils/format';
import { mapsUrl, openUrl } from '@/utils/openUrl';

/**
 * "Directions & Preparations" (Activity details 8.3; not drawn in Figma): the address with
 * Open in Maps, the organizer's directions and what to bring or do before the day.
 */
export function DirectionsSheet({ program: p, visible, onClose }: { program: Program; visible: boolean; onClose: () => void }) {
  const address = p.location.address ?? formatLocation(p.location);
  return (
    <BottomSheet visible={visible} onClose={onClose} title="Directions & Preparations" maxHeight="75%">
      <View style={styles.body}>
        <View style={styles.section}>
          <Text variant="bodyStrong">Where</Text>
          {p.isRemote ? (
            <Text variant="body" color="textSecondary">
              This program is online. Links are shared in the program’s Updates and Events.
            </Text>
          ) : (
            <>
              <Text variant="body" color="textSecondary">
                {address}
              </Text>
              {p.directions && <Text variant="bodyLong">{p.directions}</Text>}
              <Button
                title="Open in Maps"
                variant="outline"
                leftIcon="map-pin"
                onPress={() => {
                  onClose();
                  openUrl(mapsUrl(address));
                }}
              />
            </>
          )}
        </View>
        <View style={styles.section}>
          <Text variant="bodyStrong">Before you go</Text>
          {p.preparations?.length ? (
            p.preparations.map((item) => (
              <View key={item} style={styles.item}>
                <Icon name="check" size={18} color="primaryText" />
                <Text variant="body" style={styles.flex}>
                  {item}
                </Text>
              </View>
            ))
          ) : (
            <Text variant="body" color="textSecondary">
              The organizer hasn’t added anything to prepare. Check the program’s Updates for news.
            </Text>
          )}
        </View>
      </View>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  body: { gap: spacing.xl, paddingBottom: spacing.lg },
  section: { gap: spacing.sm },
  item: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  flex: { flex: 1 },
});
