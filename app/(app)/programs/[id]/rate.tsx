/**
 * Rate your experience (Flow 8.7). Figma: 2991:1053. Program card (organization logo, title,
 * organization, end date), stars, optional comment, "Submit Rating" / "Skip for now".
 * Decision 15: only volunteers who completed the program; one rating each, editable for 14
 * days; comments are private (organization + iVoluntia team). Opened from completed
 * Activity details and the "How was …?" notification.
 */
import { useState } from 'react';
import { View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Image } from 'expo-image';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Button, Dialog, EmptyState, FormError, Icon, RatingStars, Screen, ScreenHeader, Skeleton, Text, TextField } from '@/components';
import { activityService, getProgram, queryKeys } from '@/services';
import { makeStyles, radii, sizes, spacing } from '@/theme';
import type { MyRating, Program, RateProgramRequest } from '@/types';
import { formatDate, formatDateLong } from '@/utils/format';
import { imageSource } from '@/utils/imageSource';

export default function RateProgram() {
  const styles = useStyles();
  const { id } = useLocalSearchParams<{ id: string }>();
  const program = useQuery({ queryKey: queryKeys.program(id), queryFn: () => getProgram(id) });
  const mine = useQuery({ queryKey: queryKeys.myRating(id), queryFn: () => activityService.getMyRating(id) });

  const loading = program.isPending || mine.isPending;
  const error = program.error ?? mine.error;

  return (
    <Screen header={<ScreenHeader title="Rate your experience" back align="left" />} keyboard>
      {loading ? (
        <View style={styles.body}>
          <Skeleton height={220} radius={radii.lg} />
          <Skeleton height={40} />
          <Skeleton height={120} />
        </View>
      ) : error ? (
        <EmptyState icon="alert" title="Couldn’t load this program" message={error.message} actionLabel="Try again" onAction={() => { void program.refetch(); void mine.refetch(); }} />
      ) : (
        // The key resets the form if the saved rating changes.
        <RateForm key={mine.data!.rating?.createdAt ?? 'new'} program={program.data!} mine={mine.data!} />
      )}
    </Screen>
  );
}

function RateForm({ program: p, mine }: { program: Program; mine: MyRating }) {
  const styles = useStyles();
  const qc = useQueryClient();
  const [stars, setStars] = useState(mine.rating?.stars ?? 0);
  const [comment, setComment] = useState(mine.rating?.comment ?? '');
  const [done, setDone] = useState(false);

  const submit = useMutation({
    mutationFn: (r: RateProgramRequest) => activityService.rateProgram(p.id, r),
    onSuccess: (result) => {
      qc.setQueryData(queryKeys.myRating(p.id), result);
      qc.invalidateQueries({ queryKey: queryKeys.program(p.id) }); // the program's average
      qc.invalidateQueries({ queryKey: ['programs'] }); // Activity details ("Your Rating")
      qc.invalidateQueries({ queryKey: ['organization', p.organization.id] }); // program ratings = organization rating
      setDone(true);
    },
  });

  if (!mine.canRate)
    return (
      <EmptyState
        icon="star-outline"
        title={mine.rating ? 'Rating saved' : 'Can’t rate this program'}
        message={mine.rating ? `You rated this program ${mine.rating.stars} out of 5. Ratings can only be changed for 14 days.` : mine.reason ?? ''}
        actionLabel="Go back"
        onAction={() => router.back()}
      />
    );

  const editing = !!mine.rating;
  const finish = () => {
    setDone(false);
    router.back();
  };

  return (
    <View style={styles.body}>
      <View style={styles.card}>
        <View style={styles.logoTile}>
          {p.organization.logoUrl && <Image source={imageSource(p.organization.logoUrl)} style={styles.logo} contentFit="contain" />}
        </View>
        <Text variant="title" color="textOnPrimary">
          {p.title}
        </Text>
        <Text variant="body" color="textOnPrimary">
          {p.organization.name}
        </Text>
        <View style={styles.date}>
          <Icon name="calendar" size={sizes.iconXs} color="textOnPrimary" />
          <Text variant="body" color="textOnPrimary">
            {formatDateLong(p.closure?.at ?? p.endDate)}
          </Text>
        </View>
      </View>

      <View style={styles.stars}>
        <Text variant="title">Rate your experience</Text>
        <RatingStars value={stars} size={36} onChange={setStars} />
      </View>

      <TextField
        label="Share your experience"
        placeholder="Tell us about your experience…"
        multiline
        value={comment}
        onChangeText={setComment}
        maxLength={500}
        helper="Optional. Only the organizer and the iVoluntia team can read it."
      />

      {submit.isError && <FormError message={submit.error.message} />}

      <View style={styles.actions}>
        <Button
          title={editing ? 'Update Rating' : 'Submit Rating'}
          disabled={stars === 0}
          loading={submit.isPending}
          onPress={() => submit.mutate({ stars: stars as RateProgramRequest['stars'], comment })}
        />
        {editing && mine.editableUntil ? (
          <Text variant="caption" color="textTertiary" align="center">
            You can change your rating until {formatDate(mine.editableUntil)}.
          </Text>
        ) : (
          <Button title="Skip for now" variant="ghost" onPress={() => router.back()} />
        )}
      </View>

      <Dialog
        visible={done}
        onClose={finish}
        success
        title="Thanks for your rating!"
        message={`Your feedback helps ${p.organization.name} and other volunteers.`}
        actions={[{ label: 'Done', onPress: finish }]}
      />
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  body: { gap: spacing.xl },
  card: { backgroundColor: colors.primary, borderRadius: radii.lg, padding: spacing.md, gap: spacing.xs },
  logoTile: { height: 120, backgroundColor: colors.logoTile, borderRadius: radii.sm, padding: spacing.md, marginBottom: spacing.sm },
  logo: { flex: 1 },
  date: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  stars: { alignItems: 'center', gap: spacing.md },
  actions: { gap: spacing.sm },
}));
