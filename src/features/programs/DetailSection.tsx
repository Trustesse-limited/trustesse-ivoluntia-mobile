import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { Divider, Text } from '@/components';
import { spacing } from '@/theme';

/** Program details section (Figma 4801:1317): 16px semibold title, content, divider below. */
export function DetailSection({ title, children, divider = true }: { title: string; children: ReactNode; divider?: boolean }) {
  return (
    <View style={styles.section}>
      <View style={styles.body}>
        <Text variant="title" accessibilityRole="header">
          {title}
        </Text>
        {children}
      </View>
      {divider && <Divider strong />}
    </View>
  );
}

/** Bulleted list for "Program Goals". */
export function BulletList({ items }: { items: string[] }) {
  return (
    <View style={styles.list}>
      {items.map((item) => (
        <View key={item} style={styles.bulletRow}>
          <Text variant="bodyLong" color="textSecondary">
            •
          </Text>
          <Text variant="bodyLong" color="textSecondary" style={styles.flex}>
            {item}
          </Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: spacing.xl },
  body: { gap: spacing.md },
  list: { gap: spacing.xxs },
  bulletRow: { flexDirection: 'row', gap: spacing.sm, paddingLeft: spacing.xs },
  flex: { flex: 1 },
});
