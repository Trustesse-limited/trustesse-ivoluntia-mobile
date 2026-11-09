/**
 * Program details (Flow 4.1–4.4). Figma: 1867:302 (open), 2040:1709 (pending),
 * 3229:8214 (participant), 5187:1493 (completed).
 *
 * `[id]` in the folder name is a route parameter: /programs/prg-vaccine → id = "prg-vaccine".
 * The bottom CTA changes with the participation state (see ParticipationFooter).
 */
import { useState } from 'react';
import { Alert, Pressable, StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { Dialog, Icon, InfoBanner, QueryState, Screen, ScreenHeader, Skeleton, Tag } from '@/components';
import { BulletList, DetailSection } from '@/features/programs/DetailSection';
import { JoinDialogs, type JoinStep } from '@/features/programs/JoinDialogs';
import { MeetingCard } from '@/features/programs/MeetingCard';
import { ParticipationFooter } from '@/features/programs/ParticipationFooter';
import { ProgramHero } from '@/features/programs/ProgramHero';
import { ReadMoreText } from '@/features/programs/ReadMoreText';
import { RequirementsSection } from '@/features/programs/RequirementsSection';
import { isAlreadyJoined, useJoinProgram, useWithdraw } from '@/features/programs/useParticipation';
import { useToggleFavourite } from '@/hooks/useToggleFavourite';
import { getProgram, queryKeys } from '@/services';
import { radii, sizes, spacing } from '@/theme';

export default function ProgramDetails() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const query = useQuery({ queryKey: queryKeys.program(id), queryFn: () => getProgram(id) });
  const program = query.data;

  const toggleFavourite = useToggleFavourite();
  const join = useJoinProgram(id);
  const withdraw = useWithdraw(id);
  const [joinStep, setJoinStep] = useState<JoinStep>(null);
  const [cancelOpen, setCancelOpen] = useState(false);

  const startJoin = () => {
    if (!program) return;
    if (program.requiredQualifications.length) router.push({ pathname: '/programs/[id]/join', params: { id } });
    else setJoinStep('confirm');
  };

  const confirmJoin = () =>
    join.mutate([], {
      onSuccess: (p) => setJoinStep(p.myParticipation?.status === 'pending' ? 'pending' : 'joined'),
      onError: (e) => {
        if (isAlreadyJoined(e)) return setJoinStep('already');
        setJoinStep(null);
        Alert.alert('Couldn’t join', e.message);
      },
    });

  const cancelRequest = () =>
    withdraw.mutate(undefined, {
      onSuccess: () => setCancelOpen(false),
      onError: (e) => Alert.alert('Couldn’t cancel', e.message),
    });

  const heart = program && (
    <Pressable
      onPress={() => toggleFavourite.mutate({ id, favourite: !program.isFavourite })}
      hitSlop={12}
      accessibilityRole="button"
      accessibilityState={{ selected: program.isFavourite }}
      accessibilityLabel={program.isFavourite ? 'Remove from favourites' : 'Add to favourites'}
    >
      <Icon name={program.isFavourite ? 'heart-filled' : 'heart'} color={program.isFavourite ? 'primary' : 'black'} />
    </Pressable>
  );

  const meeting = program?.myParticipation?.meeting;
  const showMeeting = !!meeting && (program?.myParticipation?.status === 'pending' || program?.myParticipation?.status === 'approved');

  return (
    <Screen
      header={<ScreenHeader title="Program Details" back right={heart} />}
      refreshing={query.isRefetching}
      onRefresh={program ? () => void query.refetch() : undefined}
      contentStyle={styles.content}
      footer={
        program && (
          <ParticipationFooter
            program={program}
            onJoin={startJoin}
            onDonate={() => router.push('/donate')}
            onCancelRequest={() => setCancelOpen(true)}
            onLeave={() => router.push({ pathname: '/programs/[id]/withdraw', params: { id } })}
          />
        )
      }
    >
      <QueryState query={query} loading={<DetailsSkeleton />}>
        {(p) => (
          <View style={styles.sections}>
            <ProgramHero program={p} onPressVolunteers={() => router.push({ pathname: '/programs/[id]/volunteers', params: { id } })} />

            {p.myParticipation?.status === 'rejected' && (
              <InfoBanner tone="error" message="Your last request to join wasn’t approved. You can send a new request." />
            )}
            {showMeeting && <MeetingCard meeting={meeting!} />}

            {p.goals.length > 0 && (
              <DetailSection title="Program Goals">
                <BulletList items={p.goals} />
              </DetailSection>
            )}
            <DetailSection title="Description">
              <ReadMoreText text={p.description} />
            </DetailSection>
            <RequirementsSection program={p} />
            {p.skillsRequired.length > 0 && (
              <DetailSection title="Skills Required" divider={false}>
                <View style={styles.tags}>
                  {p.skillsRequired.map((s) => (
                    <Tag key={s.id} label={s.name} />
                  ))}
                </View>
              </DetailSection>
            )}
          </View>
        )}
      </QueryState>

      {program && (
        <>
          <JoinDialogs program={program} step={joinStep} onClose={() => setJoinStep(null)} onConfirm={confirmJoin} confirming={join.isPending} />
          <Dialog
            visible={cancelOpen}
            onClose={() => !withdraw.isPending && setCancelOpen(false)}
            title="Cancel Request?"
            message={`Your request to join “${program.title}” will be withdrawn. You can send a new one later.`}
            actions={[
              { label: 'Keep it', variant: 'outline', onPress: () => setCancelOpen(false) },
              { label: 'Cancel request', variant: 'danger', onPress: cancelRequest, loading: withdraw.isPending },
            ]}
          />
        </>
      )}
    </Screen>
  );
}

function DetailsSkeleton() {
  return (
    <View style={styles.sections}>
      <Skeleton height={sizes.heroImage} radius={radii.sm} />
      <Skeleton width="85%" height={20} />
      <Skeleton width="50%" />
      <Skeleton width="40%" />
      <Skeleton width="60%" />
      <Skeleton height={90} />
      <Skeleton height={70} />
    </View>
  );
}

const styles = StyleSheet.create({
  content: { paddingTop: spacing.xl },
  sections: { gap: spacing.lg },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 11 },
});
