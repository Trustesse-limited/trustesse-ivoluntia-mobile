/**
 * Activity details (Flow 8.3–8.6). Figma: 3731-8233 (ongoing), 3854-1625 (left), 3854-1544
 * (completed), 3854-1706 (donation). One screen; the sections and the bottom button change
 * with the status:
 * - Ongoing / upcoming: participation, meeting, about, Directions & Preparations, Chat with
 *   Organizers → "Withdraw from program"
 * - Completed: your impact, your rating, Download Certificate → "Rate Experience"
 * - Left: "Join again" while the program is still open (Figma: "Join")
 * - Cancelled: the organizer's reason
 * - Donation: amount, date, recipient, payment method, View Impact Report, Download receipt
 */
import { useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Button, Card, Dialog, Divider, Icon, InfoBanner, MenuRow, QueryState, RatingStars, Screen, ScreenHeader, Skeleton, Text, type IconName } from '@/components';
import { ActivityBanner } from '@/features/activity/ActivityBanner';
import { DirectionsSheet } from '@/features/activity/DirectionsSheet';
import { ContactSheet } from '@/features/organizations/ContactSheet';
import { ClosureBanner } from '@/features/programs/ClosureBanner';
import { MeetingCard } from '@/features/programs/MeetingCard';
import { ReadMoreText } from '@/features/programs/ReadMoreText';
import { activityService, organizationService, participationService, queryKeys } from '@/services';
import { radii, sizes, spacing } from '@/theme';
import type { ActivityDetails, Donation, ExternalActivity, Participation, Program } from '@/types';
import { formatDate, formatDateLong, formatDateRange, formatLocation, formatMoney } from '@/utils/format';

export default function ActivityDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const query = useQuery({ queryKey: queryKeys.activityDetails(id), queryFn: () => activityService.getActivityDetails(id) });

  return (
    <Screen
      header={<ScreenHeader title="Activity Details" back />}
      footer={query.data && <Footer activity={query.data} />}
      refreshing={query.isRefetching}
      onRefresh={() => void query.refetch()}
    >
      <QueryState query={query} loading={<DetailsSkeleton />}>
        {(a) => (
          <View style={styles.body}>
            <ActivityBanner activity={a} status={a.status} />
            {a.status === 'cancelled' && a.program && <ClosureBanner program={a.program} />}
            {a.externalActivity && <ExternalSection entry={a.externalActivity} />}
            {a.donation ? <DonationSection donation={a.donation} /> : a.participation && a.program && <ParticipationSection activity={a} participation={a.participation} program={a.program} />}
            {a.program && (
              <View style={styles.section}>
                <Text variant="title">About the Program</Text>
                <ReadMoreText text={a.program.description} />
              </View>
            )}
            <Links activity={a} />
          </View>
        )}
      </QueryState>
    </Screen>
  );
}

function DetailRow({ icon, label, children }: { icon: IconName; label: string; children: ReactNode }) {
  return (
    <View style={styles.row} accessible>
      <View style={styles.rowLabel}>
        <Icon name={icon} size={sizes.iconSm} color="primaryText" />
        <Text variant="body" color="textSecondary">
          {label}
        </Text>
      </View>
      {typeof children === 'string' ? <Text variant="title">{children}</Text> : children}
    </View>
  );
}

const withDividers = (rows: ReactNode[]) =>
  rows.filter(Boolean).flatMap((r, i) => (i === 0 ? [r] : [<Divider key={`d-${i}`} />, r]));

function ParticipationSection({ activity: a, participation: part, program: p }: { activity: ActivityDetails; participation: Participation; program: Program }) {
  const when = `${formatDateRange(p.startDate, p.endDate)}${p.schedule ? ` • ${p.schedule}` : ''}`;
  const where = p.isRemote ? 'Online' : p.location.address ?? formatLocation(p.location);
  const { hours, per } = part.availability;
  const running = a.status === 'ongoing' || a.status === 'upcoming';
  const impact = part.impact;
  return (
    <>
      <Card style={styles.card}>
        <Text variant="title">Your Participation</Text>
        {withDividers([
          <DetailRow key="role" icon="user" label="Role">
            {part.role}
          </DetailRow>,
          <DetailRow key="when" icon="calendar" label="Date & Time">
            {when}
          </DetailRow>,
          <DetailRow key="where" icon="map-pin" label="Location">
            {where}
          </DetailRow>,
          running && hours > 0 && (
            <DetailRow key="hours" icon="clock" label="Hours offered">
              {`${hours} hour${hours === 1 ? '' : 's'} a ${per}`}
            </DetailRow>
          ),
          a.status === 'left' && part.withdrawnAt && (
            <DetailRow key="left" icon="logout" label="Left on">
              {formatDateLong(part.withdrawnAt)}
            </DetailRow>
          ),
        ])}
      </Card>

      {running && part.meeting && <MeetingCard meeting={part.meeting} />}

      {impact && (a.status === 'completed' || a.status === 'ongoing') && (
        <Card style={styles.card}>
          <View style={styles.titleRow}>
            <Text variant="title" style={styles.flex}>
              Your Impact
            </Text>
            {impact.topVolunteer && (
              <View style={styles.titleRow} accessibilityLabel="Top Volunteer in this program">
                <Icon name="badge" size={sizes.iconSm} color="primaryText" />
                <Text variant="labelSmall" color="primaryText">
                  Top Volunteer
                </Text>
              </View>
            )}
          </View>
          {impact.summary && <Text variant="body">{impact.summary}</Text>}
          <Text variant="body" color="textSecondary">
            {impact.hours} hours · {impact.eventsAttended} of {impact.eventsTotal} events attended
          </Text>
          {a.status === 'ongoing' && (
            <Text variant="caption" color="textTertiary">
              Recorded by the organizer. Final when the program ends.
            </Text>
          )}
        </Card>
      )}

      {part.rating && (
        <Card style={styles.card}>
          <Text variant="title">Your Rating</Text>
          <RatingStars value={part.rating.stars} />
          {part.rating.comment && <Text variant="body">“{part.rating.comment}”</Text>}
        </Card>
      )}
    </>
  );
}

function DonationSection({ donation: d }: { donation: Donation }) {
  return (
    <Card style={styles.card}>
      <Text variant="title">Your donation</Text>
      {withDividers([
        <DetailRow key="amount" icon="naira" label="Amount">
          {formatMoney(d.amount)}
        </DetailRow>,
        <DetailRow key="date" icon="calendar" label="Date">
          {formatDateLong(d.createdAt)}
        </DetailRow>,
        <DetailRow key="to" icon="hand-heart" label="Recipient">
          {d.program?.organization.name ?? 'iVoluntia'}
        </DetailRow>,
        d.paidWith && (
          <DetailRow key="paid" icon="donation" label="Payment Method">
            {d.paidWith}
          </DetailRow>
        ),
        d.message && (
          <DetailRow key="msg" icon="chat" label="Your message">
            <Text variant="body">“{d.message}”</Text>
          </DetailRow>
        ),
      ])}
    </Card>
  );
}

/** The text links under "About the Program". */
function Links({ activity: a }: { activity: ActivityDetails }) {
  const p = a.program;
  const [sheet, setSheet] = useState<'directions' | 'contact' | null>(null);
  const running = a.status === 'ongoing' || a.status === 'upcoming';
  // Contact details live on the organization (WhatsApp / email / phone).
  const org = useQuery({
    queryKey: queryKeys.organization(p?.organization.id ?? ''),
    queryFn: () => organizationService.getOrganization(p!.organization.id),
    enabled: !!p && running,
  });
  const openProgram = (tab?: 'updates') => p && router.push({ pathname: '/programs/[id]', params: tab ? { id: p.id, tab } : { id: p.id } });
  const certificateId = a.participation?.certificateId;

  return (
    <View>
      {running && p && <MenuRow icon="map-pin" label="Directions & Preparations" onPress={() => setSheet('directions')} />}
      {running && org.data && (org.data.phone || org.data.email) && <MenuRow icon="chat" label="Chat with Organizers" onPress={() => setSheet('contact')} />}
      {a.status === 'completed' && certificateId && (
        <MenuRow icon="download" label="Download Certificate" onPress={() => router.push({ pathname: '/certificates/[id]', params: { id: certificateId } })} />
      )}
      {a.donation && p && <MenuRow icon="trophy" label="View Impact Report" onPress={() => openProgram('updates')} />}
      {a.donation && <MenuRow icon="file-document" label="Download receipt" onPress={() => router.push({ pathname: '/activity/[id]/receipt', params: { id: a.id } })} />}
      {p && <MenuRow icon="arrow-forward" label="View program" onPress={() => openProgram()} />}

      {p && running && <DirectionsSheet program={p} visible={sheet === 'directions'} onClose={() => setSheet(null)} />}
      {org.data && <ContactSheet organization={org.data} visible={sheet === 'contact'} onClose={() => setSheet(null)} />}
    </View>
  );
}

function Footer({ activity: a }: { activity: ActivityDetails }) {
  const p = a.program;
  const completed = a.status === 'completed';
  const rating = useQuery({
    queryKey: queryKeys.myRating(p?.id ?? ''),
    queryFn: () => activityService.getMyRating(p!.id),
    enabled: !!p && completed,
  });
  if (a.external) return <ExternalFooter id={a.id} />;
  if (!p) return null;

  if (a.status === 'ongoing' || a.status === 'upcoming')
    return <Button title="Withdraw from program" onPress={() => router.push({ pathname: '/programs/[id]/withdraw', params: { id: p.id } })} />;

  if (completed) {
    const r = rating.data;
    if (!r) return null;
    if (!r.canRate)
      return r.rating ? (
        <Text variant="caption" color="textTertiary" align="center">
          Thanks for rating this program. Ratings can be changed for 14 days.
        </Text>
      ) : null;
    return (
      <View style={styles.footer}>
        <Button title={r.rating ? 'Edit Rating' : 'Rate Experience'} onPress={() => router.push({ pathname: '/programs/[id]/rate', params: { id: p.id } })} />
        {r.editableUntil && (
          <Text variant="caption" color="textTertiary" align="center">
            You can change your rating until {formatDate(r.editableUntil)}.
          </Text>
        )}
      </View>
    );
  }

  if (a.status === 'left') {
    const open = p.status === 'active' || p.status === 'upcoming';
    if (p.myParticipation) return <Button title="View program" variant="outline" onPress={() => router.push({ pathname: '/programs/[id]', params: { id: p.id } })} />;
    if (!open) return null;
    if (participationService.isFull(p))
      return <InfoBanner tone="warning" message="This program is full, so you can’t join again right now." />;
    return <Button title="Join again" onPress={() => router.push({ pathname: '/programs/[id]/join', params: { id: p.id } })} />;
  }
  return null;
}

/** Volunteering the user logged themselves (decision 33). */
function ExternalSection({ entry: e }: { entry: ExternalActivity }) {
  return (
    <>
      <InfoBanner message="You logged this yourself, so it shows as self-reported. It isn’t verified by an organization and doesn’t count toward certificates or verified hours." />
      <Card style={styles.card}>
        <Text variant="title">Your volunteering</Text>
        {withDividers([
          <DetailRow key="org" icon="users" label="Organization">
            {e.organizationName}
          </DetailRow>,
          <DetailRow key="date" icon="calendar" label="Date">
            {formatDateLong(e.date)}
          </DetailRow>,
          <DetailRow key="hours" icon="clock" label="Hours">
            {`${e.hours} hour${e.hours === 1 ? '' : 's'}`}
          </DetailRow>,
          e.cause && (
            <DetailRow key="cause" icon="hand-heart" label="Cause">
              {e.cause.name}
            </DetailRow>
          ),
          e.description && (
            <DetailRow key="what" icon="file-document" label="What you did">
              <Text variant="body">{e.description}</Text>
            </DetailRow>
          ),
        ])}
      </Card>
    </>
  );
}

function ExternalFooter({ id }: { id: string }) {
  const qc = useQueryClient();
  const [confirm, setConfirm] = useState(false);
  const remove = useMutation({
    mutationFn: () => activityService.deleteExternalActivity(id),
    onSuccess: () => {
      setConfirm(false);
      void qc.invalidateQueries({ queryKey: ['programs'] }); // Activity lists, volunteer profile
      router.back();
    },
  });
  return (
    <>
      <Button title="Delete entry" variant="danger" onPress={() => setConfirm(true)} />
      <Dialog
        visible={confirm}
        onClose={() => !remove.isPending && setConfirm(false)}
        icon={{ name: 'trash', color: 'danger' }}
        title="Delete this entry?"
        message="It will be removed from your activity and your volunteer profile."
        actions={[
          { label: 'Cancel', variant: 'outline', onPress: () => setConfirm(false) },
          { label: 'Delete', onPress: () => remove.mutate(), loading: remove.isPending },
        ]}
      />
    </>
  );
}

function DetailsSkeleton() {
  return (
    <View style={styles.body}>
      <Skeleton height={96} radius={radii.lg} />
      <Skeleton height={240} radius={radii.lg} />
      <Skeleton width="50%" />
      <Skeleton height={70} />
    </View>
  );
}

const styles = StyleSheet.create({
  body: { gap: spacing.lg },
  section: { gap: spacing.sm },
  card: { gap: spacing.md },
  row: { gap: spacing.sm },
  rowLabel: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xxs },
  flex: { flex: 1 },
  footer: { gap: spacing.sm },
});
