import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { AvatarStack, Icon, ImageGallery, PhotoViewer, Pill, RatingSummary, Text, type PillTone } from '@/components';
import { makeStyles, radii, sizes, spacing } from '@/theme';
import type { Program } from '@/types';
import { formatDate, formatDateRange, formatLocation, formatShortDate } from '@/utils/format';
import { imageSource } from '@/utils/imageSource';
import { isWaitlist } from '@/utils/participation';

const STATUS: Record<Program['status'], { label: string; tone: PillTone }> = {
  active: { label: 'Active', tone: 'primary' },
  upcoming: { label: 'Upcoming', tone: 'primary' },
  completed: { label: 'Completed', tone: 'neutral' },
  cancelled: { label: 'Cancelled', tone: 'error' },
};

/** "10+ already joined" (Figma rounds down to the nearest 10). */
/** Donation programs count donors, not volunteers (decision 26). */
const donorsLabel = (n: number) => (n === 0 ? 'Be the first to donate' : `${n.toLocaleString('en-NG')} donor${n === 1 ? '' : 's'}`);
const joinedLabel = (n: number) => (n === 0 ? 'Be the first to join' : n < 10 ? `${n} already joined` : `${Math.floor(n / 10) * 10}+ already joined`);

/**
 * Top of Program details (Figma 3205:8118): cover, title, organization, rating,
 * dates, location, joined volunteers and status.
 */
export function ProgramHero({ program, onPressVolunteers }: { program: Program; onPressVolunteers: () => void }) {
  const styles = useStyles();
  const open = program.status === 'active' || program.status === 'upcoming';
  const status = program.kind === 'donation' && open ? { label: 'Donation Needed', tone: 'warning' as PillTone } : STATUS[program.status];
  /** Index of the photo open in the full-screen viewer. */
  const [viewer, setViewer] = useState<number | null>(null);
  return (
    <View style={styles.wrap}>
      <ImageGallery
        images={program.images.length ? program.images : [program.coverImageUrl]}
        height={sizes.heroImage}
        onPressImage={(i) => setViewer(i)}
      />
      <PhotoViewer images={program.images} startIndex={viewer ?? 0} visible={viewer !== null} onClose={() => setViewer(null)} />

      <View style={styles.titleBlock}>
        <Text variant="title">{program.title}</Text>
        <Pressable
          onPress={() => router.push({ pathname: '/organizations/[id]', params: { id: program.organization.id } })}
          accessibilityRole="link"
          accessibilityLabel={`${program.organization.name}. View organization`}
          hitSlop={6}
          style={styles.row}
        >
          {program.organization.logoUrl && (
            <Image source={imageSource(program.organization.logoUrl)} style={styles.logo} contentFit="contain" />
          )}
          <Text variant="body" color="primaryText" style={styles.flex} numberOfLines={1}>
            {program.organization.name}
          </Text>
          <Icon name="chevron-right-sm" size={16} color="primaryText" />
        </Pressable>
      </View>

      <RatingSummary average={program.averageRating} count={program.ratingsCount} />

      <View style={styles.meta}>
        <View style={styles.row}>
          <Icon name="calendar" size={sizes.iconSm} color="primaryText" />
          <Text variant="body" color="textSecondary">
            {formatDateRange(program.startDate, program.endDate)}
            {program.schedule ? ` · ${program.schedule}` : ''}
          </Text>
        </View>
        <View style={styles.row}>
          <Icon name="map-pin" size={sizes.iconSm} color="primaryText" />
          <Text variant="body" color="textSecondary" style={styles.flex}>
            {program.isRemote ? 'Remote' : formatLocation(program.location)}
          </Text>
        </View>
        <View style={styles.rowBetween}>
          {program.kind === 'donation' ? (
            <AvatarStack uris={program.donorsCount ? program.participantAvatars : []} label={donorsLabel(program.donorsCount)} />
          ) : (
          <Pressable
            onPress={onPressVolunteers}
            disabled={program.participantsCount === 0}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={`${joinedLabel(program.participantsCount)}. See volunteers`}
          >
            <AvatarStack uris={program.participantsCount ? program.participantAvatars : []} label={joinedLabel(program.participantsCount)} />
          </Pressable>
          )}
          <Pill label={status.label} tone={status.tone} onSurface="grey" />
        </View>
        <SpotsLine program={program} />
        <ParticipationLine program={program} />
      </View>

    </View>
  );
}

/** "6 of 40 spots left" / "Full · 40 volunteers" when the admin set a limit (decision 17). */
function SpotsLine({ program }: { program: Program }) {
  const styles = useStyles();
  if (program.maxVolunteers == null || program.status === 'completed' || program.status === 'cancelled') return null;
  const left = Math.max(0, program.maxVolunteers - program.participantsCount);
  return (
    <View style={styles.row}>
      <Icon name="users" size={sizes.iconSm} color={left ? 'primaryText' : 'error'} />
      <Text variant="body" color={left ? 'textSecondary' : 'error'}>
        {left ? `${left} of ${program.maxVolunteers} spots left` : `Full · ${program.maxVolunteers} volunteers`}
      </Text>
    </View>
  );
}

/** "Joined on Nov 2" / "Requested on Nov 2 · under review" / waiting-list lines (decision 14). */
function ParticipationLine({ program }: { program: Program }) {
  const styles = useStyles();
  const p = program.myParticipation;
  if (!p) return null;
  if (isWaitlist(program) && (p.status === 'pending' || p.status === 'approved')) {
    const starts = formatShortDate(program.startDate);
    const approved = p.status === 'approved';
    return (
      <View style={styles.row}>
        <Icon name={approved ? 'check-circle' : 'clock'} size={sizes.iconSm} color={approved ? 'success' : 'warning'} />
        <Text variant="bodyStrong" color="textSecondary" style={styles.flex}>
          {approved ? `Approved · you’ll be a volunteer from ${starts}` : `On the waiting list · under review · starts ${starts}`}
        </Text>
      </View>
    );
  }
  if ((p.status === 'approved' || p.status === 'completed') && p.joinedAt)
    return (
      <View style={styles.row}>
        <Icon name="check-circle" size={sizes.iconSm} color="success" />
        <Text variant="bodyStrong" color="textSecondary">
          Joined on {formatDate(p.joinedAt)}
        </Text>
      </View>
    );
  if (p.status === 'pending')
    return (
      <View style={styles.row}>
        <Icon name="clock" size={sizes.iconSm} color="warning" />
        <Text variant="bodyStrong" color="textSecondary" style={styles.flex}>
          Requested on {formatDate(p.requestedAt)} · under review
        </Text>
      </View>
    );
  return null;
}

const useStyles = makeStyles((colors) => ({
  wrap: { gap: spacing.md },
  titleBlock: { gap: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  logo: { width: 40, height: 15, borderRadius: radii.xs, backgroundColor: colors.logoTile },
  meta: { gap: spacing.md, marginBottom: spacing.sm },
  flex: { flexShrink: 1 },
}));
