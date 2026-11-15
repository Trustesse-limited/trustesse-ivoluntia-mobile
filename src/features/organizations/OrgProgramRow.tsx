import { memo } from 'react';
import { Pressable, View } from 'react-native';
import { Image } from 'expo-image';
import { Pill, Text, type PillTone } from '@/components';
import { makeStyles, radii, spacing } from '@/theme';
import type { Program } from '@/types';
import { imageSource } from '@/utils/imageSource';

const STATUS: Record<Program['status'], { label: string; tone: PillTone }> = {
  active: { label: 'Ongoing', tone: 'primary' },
  upcoming: { label: 'Upcoming', tone: 'primary' },
  completed: { label: 'Completed', tone: 'success' },
  cancelled: { label: 'Cancelled', tone: 'error' },
};

/** A program in "Programs by <organization>" (Figma 5083:8887): thumbnail, title, summary, status. */
export const OrgProgramRow = memo(function OrgProgramRow({ program, onPress }: { program: Program; onPress: () => void }) {
  const styles = useStyles();
  const status = STATUS[program.status];
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${program.title}, ${status.label}`}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <Image source={imageSource(program.coverImageUrl)} style={styles.thumb} contentFit="cover" transition={150} />
      <View style={styles.text}>
        <Text variant="title" numberOfLines={2}>
          {program.title}
        </Text>
        <Text variant="body" color="textSecondary" numberOfLines={2}>
          {program.description}
        </Text>
        <View style={styles.pill}>
          <Pill label={status.label} tone={status.tone} onSurface="white" />
        </View>
      </View>
    </Pressable>
  );
});

const useStyles = makeStyles((colors) => ({
  row: { flexDirection: 'row', gap: spacing.md, paddingVertical: spacing.lg },
  pressed: { opacity: 0.7 },
  thumb: { width: 56, height: 56, borderRadius: radii.sm, backgroundColor: colors.imagePlaceholder },
  text: { flex: 1, gap: spacing.xs },
  pill: { flexDirection: 'row', marginTop: spacing.xs },
}));
