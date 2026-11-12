/**
 * Program details (Flow 4.1–4.4, tabs from Flow 4b). Figma: 1867:302 (open), 2040:1709
 * (pending), 3229:8214 (participant), 5187:1493 (completed).
 *
 * `[id]` in the folder name is a route parameter: /programs/prg-vaccine → id = "prg-vaccine".
 * `?tab=updates` opens a tab directly (used by push notifications later).
 * Tabs: Overview (everyone) · Updates · Events · Resources (approved participants only).
 * The bottom CTA changes with the participation state (see ParticipationFooter).
 */
import { useState } from 'react';
import { Alert, Pressable, StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Dialog, Icon, InfoBanner, QueryState, Screen, ScreenHeader, Skeleton, TabBar, type TabOption } from '@/components';
import { JoinDialogs, type JoinStep } from '@/features/programs/JoinDialogs';
import { ParticipationFooter } from '@/features/programs/ParticipationFooter';
import { ProgramHero } from '@/features/programs/ProgramHero';
import { EventsTab } from '@/features/programs/tabs/EventsTab';
import { ShareSheet } from '@/features/sharing/ShareSheet';
import { OverviewTab } from '@/features/programs/tabs/OverviewTab';
import { ResourcesTab } from '@/features/programs/tabs/ResourcesTab';
import { UpdatesTab } from '@/features/programs/tabs/UpdatesTab';
import { isAlreadyJoined, useJoinProgram, useWithdraw } from '@/features/programs/useParticipation';
import { useToggleFavourite } from '@/hooks/useToggleFavourite';
import { getProgram, queryKeys } from '@/services';
import { radii, sizes, spacing } from '@/theme';
import type { Program } from '@/types';
import { formatDate } from '@/utils/format';
import { isWaitlist } from '@/utils/participation';

type Tab = 'overview' | 'updates' | 'events' | 'resources';
const TABS: Tab[] = ['overview', 'updates', 'events', 'resources'];

export default function ProgramDetails() {
  const params = useLocalSearchParams<{ id: string; tab?: string }>();
  const id = params.id;
  const qc = useQueryClient();
  const query = useQuery({ queryKey: queryKeys.program(id), queryFn: () => getProgram(id) });
  const program = query.data;
  const [tab, setTab] = useState<Tab>(TABS.includes(params.tab as Tab) ? (params.tab as Tab) : 'overview');

  const toggleFavourite = useToggleFavourite();
  const join = useJoinProgram(id);
  const withdraw = useWithdraw(id);
  const [joinStep, setJoinStep] = useState<JoinStep>(null);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);

  const startJoin = () => {
    if (!program) return;
    if (program.requiredQualifications.length) router.push({ pathname: '/programs/[id]/join', params: { id } });
    else setJoinStep('confirm');
  };

  const confirmJoin = () =>
    join.mutate([], {
      onSuccess: () => setJoinStep('pending'),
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

  const headerActions = program && (
    <View style={styles.headerActions}>
      <Pressable onPress={() => setShareOpen(true)} hitSlop={12} accessibilityRole="button" accessibilityLabel="Share program">
        <Icon name="share" color="black" />
      </Pressable>
      {heart}
    </View>
  );

  return (
    <Screen
      header={<ScreenHeader title="Program Details" back right={headerActions} />}
      refreshing={query.isRefetching}
      // ['program', id] also covers the tabs' queries (updates, events, resources).
      onRefresh={program ? () => void qc.invalidateQueries({ queryKey: queryKeys.program(id) }) : undefined}
      contentStyle={styles.content}
      footer={
        program && (
          <ParticipationFooter
            program={program}
            onJoin={startJoin}
            onDonate={() => router.push({ pathname: '/donate', params: { programId: id } })}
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

            <ClosureBanner program={p} />
            {p.myParticipation?.status === 'rejected' && (
              <InfoBanner tone="error" message="Your last request to join wasn’t approved. You can send a new request." />
            )}

            <TabBar options={tabOptions(p)} value={tab} onChange={setTab} />
            {tab === 'overview' && <OverviewTab program={p} />}
            {tab === 'updates' && <UpdatesTab program={p} />}
            {tab === 'events' && <EventsTab program={p} />}
            {tab === 'resources' && <ResourcesTab program={p} />}
          </View>
        )}
      </QueryState>

      {program && (
        <>
          <ShareSheet
            visible={shareOpen}
            onClose={() => setShareOpen(false)}
            target={{ type: 'program', id: program.id }}
            title="Share program"
            message={shareMessage(program)}
          />
          <JoinDialogs program={program} step={joinStep} onClose={() => setJoinStep(null)} onConfirm={confirmJoin} confirming={join.isPending} />
          <Dialog
            visible={cancelOpen}
            onClose={() => !withdraw.isPending && setCancelOpen(false)}
            title={isWaitlist(program) ? 'Leave Waiting List?' : 'Cancel Request?'}
            message={
              isWaitlist(program)
                ? `You’ll be removed from the waiting list for “${program.title}”. You can join again before it starts.`
                : `Your request to join “${program.title}” will be withdrawn. You can send a new one later.`
            }
            actions={[
              { label: 'Keep it', variant: 'outline', onPress: () => setCancelOpen(false) },
              { label: isWaitlist(program) ? 'Leave' : 'Cancel request', variant: 'danger', onPress: cancelRequest, loading: withdraw.isPending },
            ]}
          />
        </>
      )}
    </Screen>
  );
}

/** The text that goes with a shared program link (decision 19). */
function shareMessage(p: Program) {
  const joined = p.myParticipation?.status === 'approved' || p.myParticipation?.status === 'completed';
  return joined
    ? `I’m volunteering with ${p.organization.name} on “${p.title}”. Join me on iVoluntia!`
    : `Check out “${p.title}” by ${p.organization.name} on iVoluntia. Volunteers wanted!`;
}

/** Why a program ended before its end date, or was cancelled (decision 16). */
function ClosureBanner({ program: p }: { program: Program }) {
  const c = p.closure;
  if (!c) return null;
  const on = formatDate(c.at);
  if (c.kind === 'goals_achieved')
    return <InfoBanner tone="success" title="Completed early 🎉" message={`Every goal was achieved, so this program ended on ${on}. Thank you to everyone who took part.`} />;
  if (c.kind === 'ended_early')
    return <InfoBanner tone="warning" title={`This program ended early on ${on}`} message={c.reason ?? 'The organizer ended it before the planned date.'} />;
  return <InfoBanner tone="error" title={`Cancelled on ${on}`} message={c.reason ?? 'The organizer cancelled this program.'} />;
}

function tabOptions(p: Program): TabOption<Tab>[] {
  return [
    { value: 'overview', label: 'Overview' },
    { value: 'updates', label: 'Updates', badge: p.unreadUpdatesCount },
    { value: 'events', label: 'Events' },
    { value: 'resources', label: 'Resources' },
  ];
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
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
});
