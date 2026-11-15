import type { ReactNode } from 'react';
import { View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { Button, Card, EmptyState, Icon, ListCardSkeleton, Pill, QueryState, Text, type IconName } from '@/components';
import { programContentService, queryKeys } from '@/services';
import { makeStyles, radii, sizes, spacing } from '@/theme';
import type { Program, ProgramEvent } from '@/types';
import { formatDate, formatTimeRange } from '@/utils/format';
import { mapsUrl, openUrl } from '@/utils/openUrl';
import { MembersOnly } from './MembersOnly';

const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

/**
 * Events tab (joined volunteers only): dated activities inside the program. Just a list,
 * no RSVP. Upcoming first (the next one highlighted), then past ones without actions.
 */
export function EventsTab({ program }: { program: Program }) {
  const styles = useStyles();
  const allowed = programContentService.canSeeProgramContent(program);
  const query = useQuery({
    queryKey: queryKeys.programEvents(program.id),
    queryFn: () => programContentService.getProgramEvents(program.id),
    enabled: allowed,
  });

  if (!allowed) return <MembersOnly program={program} what="events" />;
  return (
    <QueryState
      query={query}
      loading={
        <View style={styles.list}>
          <ListCardSkeleton />
          <ListCardSkeleton />
        </View>
      }
      empty={<EmptyState icon="calendar" title="No events yet" message="Orientation days, trainings and other sessions will appear here." />}
    >
      {(events) => {
        // "Now" = when the list was fetched: render must not read the clock (refresh updates it).
        const now = query.dataUpdatedAt;
        const upcoming = events.filter((e) => new Date(e.endsAt).getTime() >= now);
        const past = events.filter((e) => new Date(e.endsAt).getTime() < now).reverse();
        return (
          <View style={styles.list}>
            {upcoming.length > 0 ? (
              <Group title="Upcoming">
                {upcoming.map((e, i) => (
                  <EventCard key={e.id} event={e} next={i === 0} now={now} />
                ))}
              </Group>
            ) : (
              <Text variant="body" color="textTertiary">
                No upcoming events.
              </Text>
            )}
            {past.length > 0 && (
              <Group title="Past">
                {past.map((e) => (
                  <EventCard key={e.id} event={e} past now={now} />
                ))}
              </Group>
            )}
          </View>
        );
      }}
    </QueryState>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  const styles = useStyles();
  return (
    <View style={styles.group}>
      <Text variant="labelSmall" color="textTertiary" accessibilityRole="header">
        {title.toUpperCase()}
      </Text>
      {children}
    </View>
  );
}

function EventCard({ event: e, next, past, now }: { event: ProgramEvent; next?: boolean; past?: boolean; now: number }) {
  const styles = useStyles();
  const d = new Date(e.startsAt);
  const live = !past && d.getTime() <= now;
  return (
    <Card style={[styles.card, next && styles.cardNext, past && styles.cardPast]}>
      <View style={styles.row}>
        <View style={[styles.dateBox, past && styles.dateBoxPast]}>
          <Text variant="overline" color={past ? 'textTertiary' : 'primaryText'}>
            {MONTHS[d.getMonth()]}
          </Text>
          <Text variant="titleLarge" color={past ? 'textTertiary' : 'primaryText'}>
            {d.getDate()}
          </Text>
        </View>
        <View style={styles.text}>
          {past && e.myAttendance && (
            <View style={styles.pillRow}>
              <Pill label={e.myAttendance === 'attended' ? 'Attended' : 'Missed'} tone={e.myAttendance === 'attended' ? 'success' : 'neutral'} onSurface="grey" />
            </View>
          )}
          {(next || live) && (
            <View style={styles.pillRow}>
              <Pill label={live ? 'Happening now' : 'Next'} tone={live ? 'success' : 'primary'} onSurface="grey" />
            </View>
          )}
          <Text variant="title" color={past ? 'textSecondary' : 'textPrimary'}>
            {e.title}
          </Text>
          <Meta icon="clock" text={`${formatDate(e.startsAt)} · ${formatTimeRange(e.startsAt, e.endsAt)}`} />
          <Meta icon={e.isOnline ? 'globe' : 'map-pin'} text={e.isOnline ? 'Online' : (e.address ?? 'Venue to be shared')} />
        </View>
      </View>
      {e.description && (
        <Text variant="body" color="textSecondary">
          {e.description}
        </Text>
      )}
      {!past && e.isOnline && e.joinUrl && <Button title="Join online" size="md" fullWidth leftIcon="globe" onPress={() => openUrl(e.joinUrl!)} />}
      {!past && !e.isOnline && e.address && (
        <Button title="Directions" variant="outline" size="md" fullWidth leftIcon="map-pin" onPress={() => openUrl(mapsUrl(e.address!))} />
      )}
    </Card>
  );
}

function Meta({ icon, text }: { icon: IconName; text: string }) {
  const styles = useStyles();
  return (
    <View style={styles.meta}>
      <Icon name={icon} size={sizes.iconSm} color="textTertiary" />
      <Text variant="caption" color="textTertiary" style={styles.flex}>
        {text}
      </Text>
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  list: { gap: spacing.xl },
  group: { gap: spacing.md },
  card: { gap: spacing.md },
  cardNext: { borderWidth: 1.5, borderColor: colors.primary },
  cardPast: { opacity: 0.75 },
  row: { flexDirection: 'row', gap: spacing.md },
  dateBox: { width: 52, height: 56, borderRadius: radii.md, backgroundColor: colors.primaryTint, alignItems: 'center', justifyContent: 'center' },
  dateBoxPast: { backgroundColor: colors.background },
  text: { flex: 1, gap: spacing.xs },
  pillRow: { flexDirection: 'row' },
  meta: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  flex: { flex: 1 },
}));
