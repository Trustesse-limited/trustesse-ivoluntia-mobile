import { memo } from 'react';
import { Pressable, View } from 'react-native';
import { Image } from 'expo-image';
import { makeStyles, radii, sizes, spacing } from '@/theme';
import type { ProgramSummary } from '@/types';
import { formatDateRange, formatLocation, formatShortDate } from '@/utils/format';
import { imageSource } from '@/utils/imageSource';
import { participationBadge } from '@/utils/participation';
import { Card } from './Card';
import { Pill } from './Chip';
import { ImageGallery } from './ImageGallery';
import { Icon } from './icons/Icon';
import { Text } from './Text';

export interface ProgramCardProps {
  program: ProgramSummary;
  onPress: () => void;
  onToggleFavourite?: () => void;
  /** My Programs: add the date to the badge ("Joined · Nov 2"). */
  showParticipationDate?: boolean;
}

/**
 * Figma: Home program card (3205:8176). White, radius 16, 130px cover image,
 * title, organization row + heart, location, date + "View details →".
 */
export const ProgramCard = memo(function ProgramCard({ program, onPress, onToggleFavourite, showParticipationDate }: ProgramCardProps) {
  const styles = useStyles();
  const mine = program.myParticipation;
  const badge = participationBadge(program); // Joined / Waiting list / Under review / Not approved
  const badgeDate = showParticipationDate && mine ? (mine.status === 'approved' ? mine.joinedAt : mine.requestedAt) : undefined;
  const unread = program.unreadUpdatesCount;
  return (
    <Card onPress={onPress} padding={11} accessibilityLabel={`${program.isPromoted ? 'Promoted. ' : ''}${program.title}, by ${program.organization.name}${badge ? `, ${badge.label}` : ''}${unread ? `, ${unread} new updates` : ''}`}
    >
      <View style={styles.content}>
        {/* Swipeable highlight photos (decision 22); badges sit on top. */}
        <ImageGallery images={program.images.length ? program.images : [program.coverImageUrl]} height={sizes.cardImage}>
          {badge && (
            <View style={styles.badge}>
              <Pill label={badgeDate ? `${badge.label} · ${formatShortDate(badgeDate)}` : badge.label} tone={badge.tone} />
            </View>
          )}
          {unread > 0 && (
            <View style={styles.unread}>
              <Pill label={`${unread} new`} tone="primary" />
            </View>
          )}
        </ImageGallery>
        {program.isChallenge && (
          <View style={styles.meta} accessibilityLabel="iVoluntia challenge">
            <Icon name="trophy" size={14} color="primaryText" />
            <Text variant="labelSmall" color="primaryText">
              iVoluntia Challenge · join instantly
            </Text>
          </View>
        )}
        {program.isPromoted && (
          <View style={styles.meta} accessibilityLabel="Promoted program">
            <Icon name="star" size={14} color="primaryText" />
            <Text variant="labelSmall" color="primaryText">
              Promoted
            </Text>
          </View>
        )}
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
              <Icon name={program.isFavourite ? 'heart-filled' : 'heart'} color={program.isFavourite ? 'primaryText' : 'black'} />
            </Pressable>
          )}
        </View>

        <View style={styles.meta}>
          <Icon name="map-pin" size={18} color="primaryText" />
          <Text variant="body" color="textSecondary">
            {formatLocation(program.location)}
          </Text>
        </View>

        <View style={styles.rowBetween}>
          <View style={styles.meta}>
            <Icon name="calendar" size={16} color="primaryText" />
            <Text variant="body" color="textSecondary">
              {formatDateRange(program.startDate, program.endDate)}
            </Text>
          </View>
          <View style={styles.meta}>
            <Text variant="label" color="primaryText">
              View details
            </Text>
            <Icon name="arrow-forward" color="primaryText" />
          </View>
        </View>
      </View>
    </Card>
  );
});

const useStyles = makeStyles((colors) => ({
  content: { gap: spacing.sm, paddingTop: 6 },
  badge: { position: 'absolute', top: spacing.sm, left: spacing.sm },
  unread: { position: 'absolute', top: spacing.sm, right: spacing.sm },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
  org: { flexDirection: 'row', alignItems: 'center', gap: spacing.xxs, flex: 1 },
  logo: { width: 30, height: 20, borderRadius: radii.xs, backgroundColor: colors.logoTile },
  meta: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  flex: { flexShrink: 1 },
}));
