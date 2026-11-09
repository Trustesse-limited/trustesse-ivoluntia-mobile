import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Icon, Text } from '@/components';
import { spacing } from '@/theme';

const LINES = 3;
const LONG_TEXT = 140; // characters; shorter text is shown in full without the toggle

/** Description with "Read more >" (Figma 1942:223). */
export function ReadMoreText({ text }: { text: string }) {
  const [expanded, setExpanded] = useState(false);
  const long = text.length > LONG_TEXT;
  return (
    <View style={styles.wrap}>
      <Text variant="bodyLong" color="textSecondary" numberOfLines={long && !expanded ? LINES : undefined}>
        {text}
      </Text>
      {long && (
        <Pressable onPress={() => setExpanded((e) => !e)} hitSlop={8} accessibilityRole="button" style={styles.toggle}>
          <Text variant="bodyStrong">{expanded ? 'Show less' : 'Read more'}</Text>
          <Icon name="chevron-right-sm" size={16} color="textPrimary" style={expanded ? styles.up : undefined} />
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.sm },
  toggle: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, alignSelf: 'flex-start' },
  up: { transform: [{ rotate: '-90deg' }] },
});
