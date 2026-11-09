import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { colors, radii, sizes, spacing } from '@/theme';
import type { ProgramSummary } from '@/types';
import { formatDateRange, formatLocation } from '@/utils/format';
import { imageSource } from '@/utils/imageSource';
import { Card } from './Card';
import { Icon } from './icons/Icon';
import { Text } from './Text';

export interface ProgramCardProps {
  program: ProgramSummary;
  onPress: () => void;
  onToggleFavourite?: () => void;
}

/**
 * Figma: Home program card (3205:8176). White, radius 16, 130px cover image,
 * title, organization row + heart, location, date + "View details →".
 */
export const ProgramCard = memo(function ProgramCard({ program, onPress, onToggleFavourite }: ProgramCardProps) {
  return (
    <Card onPress={onPress} padding={11} accessibilityLabel={`${program.title}, by ${program.organization.name}`}>
      <View style={styles.content}>
        <Image source={imageSource(program.coverImageUrl)} style={styles.cover} contentFit="cover" transition={200} />
        <Text variant="title">{program.title}</Text>

        <View style={styles.rowBetween}>
          <View style={styles.org}>
            {program.organization.logoUrl && (
              <Image source={imageSource(program.organization.logoUrl)} style={styles.logo} contentFit="contain" />
            )}
            <Text variant="body" color="textSecondary" numberOfLines={1} style={styles.flex}>
              {program.organization.name}
            </Text>
          </View>
          {onToggleFavourite && (
            <Pressable
              onPress={onToggleFavourite}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityState={{ selected: program.isFavourite }}
              accessibilityLabel={program.isFavourite ? 'Remove from favourites' : 'Add to favourites'}
            >
              <Icon name={program.isFavourite ? 'heart-filled' : 'heart'} color={program.isFavourite ? 'primary' : 'black'} />
            </Pressable>
          )}
        </View>

        <View style={styles.meta}>
          <Icon name="map-pin" size={18} color="primary" />
          <Text variant="body" color="textSecondary">
            {formatLocation(program.location)}
          </Text>
        </View>

        <View style={styles.rowBetween}>
          <View style={styles.meta}>
            <Icon name="calendar" size={16} color="primary" />
            <Text variant="body" color="textSecondary">
              {formatDateRange(program.startDate, program.endDate)}
            </Text>
          </View>
          <View style={styles.meta}>
            <Text variant="label" color="primary">
              View details
            </Text>
            <Icon name="arrow-forward" color="primary" />
          </View>
        </View>
      </View>
    </Card>
  );
});

const styles = StyleSheet.create({
  content: { gap: spacing.sm, paddingTop: 6 },
  cover: { height: sizes.cardImage, width: '100%', borderRadius: 6.5, backgroundColor: colors.imagePlaceholder },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
  org: { flexDirection: 'row', alignItems: 'center', gap: spacing.xxs, flex: 1 },
  logo: { width: 30, height: 20, borderRadius: radii.none },
  meta: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  flex: { flexShrink: 1 },
});
