import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { Divider, Text } from '@/components';
import { spacing } from '@/theme';

/** Program details section (Figma 4801:1317): 16px semibold title, content, divider below. */
export function DetailSection({
  title,
  right,
  children,
  divider = true,
}: {
  title: string;
  /** Shown at the end of the title row, e.g. "2 of 3 achieved". */
  right?: ReactNode;
  children: ReactNode;
  divider?: boolean;
}) {
  return (
    <View style={styles.section}>
      <View style={styles.body}>
        <View style={styles.titleRow}>
          <Text variant="title" accessibilityRole="header" style={styles.flex}>
            {title}
          </Text>
          {right}
        </View>
        {children}
      </View>
      {divider && <Divider strong />}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: spacing.xl },
  body: { gap: spacing.md },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  flex: { flex: 1 },
});
