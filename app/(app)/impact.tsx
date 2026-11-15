/**
 * My Impact (Flow 10.1). Figma: 3861:1256. Profile card (+ Top Volunteer), stats
 * (programs, donations, certificates), tabs:
 * - Achievement: impact totals ("Trees Planted: 50") + badges (decision 20)
 * - Certification: my certificates (10.2 / 10.3)
 * - Activity: impact history (one row per program volunteered in / donated to)
 * "Join more programs" goes back to Home.
 */
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { router } from 'expo-router';
import { Image } from 'expo-image';
import { useQuery } from '@tanstack/react-query';
import { Avatar, Button, Card, EmptyState, Icon, ListCardSkeleton, Pill, ProgressBar, QueryState, Screen, ScreenHeader, SegmentedControl, Skeleton, Text, type IconName } from '@/components';
import { CertificateList } from '@/features/impact/CertificateList';
import { BadgeEarnedDialog, BadgeMedal } from '@/features/notifications/BadgeEarnedDialog';
import { useAuth } from '@/providers/AuthProvider';
import { impactService, queryKeys } from '@/services';
import { makeStyles, radii, sizes, spacing } from '@/theme';
import type { Badge, ImpactStats } from '@/types';
import { formatDate, formatMoney, formatNumber } from '@/utils/format';
import { imageSource } from '@/utils/imageSource';

type Tab = 'achievement' | 'certification' | 'activity';
const TABS: { value: Tab; label: string }[] = [
  { value: 'achievement', label: 'Achievement' },
  { value: 'certification', label: 'Certification' },
  { value: 'activity', label: 'Activity' },
];

/** Metric icon names from the API → our icon set (fallback: trophy). */
const METRIC_ICON: Record<string, IconName> = { users: 'users', donation: 'donation', 'hand-heart': 'hand-heart' };

export default function Impact() {
  const styles = useStyles();
  const { user } = useAuth();
  const stats = useQuery({ queryKey: queryKeys.impact, queryFn: impactService.getMyImpact });
  const [tab, setTab] = useState<Tab>('achievement');
  const name = user ? `${user.firstName} ${user.lastName}`.trim() : '';

  return (
    <Screen
      header={<ScreenHeader title="My Impact" back />}
      footer={<Button title="Join more programs" onPress={() => router.navigate('/home')} />}
      refreshing={stats.isRefetching}
      onRefresh={() => void stats.refetch()}
    >
      <View style={styles.body}>
        <QueryState query={stats} loading={<Skeleton height={160} radius={radii.lg} />}>
          {(s) => (
            <View style={styles.body}>
              <Card style={styles.profile}>
                <Avatar uri={user?.avatarUrl} name={name} size={56} />
                <View style={styles.flex}>
                  <Text variant="title">{name}</Text>
                  <Text variant="body" color="textSecondary">
                    Volunteer
                  </Text>
                </View>
                {s.topVolunteer && (
                  <View style={styles.top} accessibilityLabel="Top Volunteer">
                    <Icon name="badge" size={28} color="primaryText" />
                    <Text variant="labelSmall">Top Volunteer</Text>
                  </View>
                )}
              </Card>
              <Stats stats={s} />
            </View>
          )}
        </QueryState>

        <SegmentedControl options={TABS} value={tab} onChange={setTab} />

        {tab === 'achievement' && stats.data && <Achievements stats={stats.data} />}
        {tab === 'certification' && <CertificateList />}
        {tab === 'activity' && <History />}
      </View>
    </Screen>
  );
}

function Stats({ stats: s }: { stats: ImpactStats }) {
  const styles = useStyles();
  const tiles: { icon: IconName; label: string; value: string }[] = [
    { icon: 'users', label: 'Programs', value: String(s.programsCount) },
    { icon: 'donation', label: 'Donations', value: formatMoney(s.donationsTotal) },
    { icon: 'badge', label: 'Certificates', value: String(s.certificatesCount) },
  ];
  return (
    <View style={styles.tiles}>
      {tiles.map((t) => (
        <View key={t.label} style={styles.tile} accessible accessibilityLabel={`${t.label}: ${t.value}`}>
          <View style={styles.tileLabel}>
            <Icon name={t.icon} size={sizes.iconXs} color="textOnPrimary" />
            <Text variant="labelSmall" color="textOnPrimary">
              {t.label}
            </Text>
          </View>
          <Text variant="title" color="textOnPrimary" numberOfLines={1} adjustsFontSizeToFit>
            {t.value}
          </Text>
        </View>
      ))}
    </View>
  );
}

function Achievements({ stats }: { stats: ImpactStats }) {
  const styles = useStyles();
  const badges = useQuery({ queryKey: queryKeys.badges, queryFn: impactService.getMyBadges });
  const [open, setOpen] = useState<Badge>();
  return (
    <View style={styles.body}>
      <Card style={styles.section}>
        <Text variant="title">Impact Goal</Text>
        <Text variant="caption" color="textTertiary">
          {formatNumber(stats.hoursTotal)} hours volunteered
        </Text>
        {stats.totals.map((t) => (
          <View key={t.metric.id} style={styles.metric}>
            <Icon name={METRIC_ICON[t.metric.icon ?? ''] ?? 'trophy'} size={sizes.iconSm} color="primaryText" />
            <Text variant="body">
              {t.metric.name}: <Text variant="bodyStrong">{formatNumber(t.amount)}</Text>
            </Text>
          </View>
        ))}
      </Card>

      <Card style={styles.section}>
        <Text variant="title">Badges</Text>
        <QueryState query={badges} loading={<Skeleton height={120} />}>
          {(list) => (
            <View style={styles.badges}>
              {list.map((b) => (
                <BadgeItem key={b.id} badge={b} onPress={b.earnedAt ? () => setOpen(b) : undefined} />
              ))}
            </View>
          )}
        </QueryState>
      </Card>
      {/* Tap an earned badge for the "Badge earned" popup with Share (Figma 5403:8536). */}
      <BadgeEarnedDialog badge={open} visible={!!open} onClose={() => setOpen(undefined)} />
    </View>
  );
}

function BadgeItem({ badge: b, onPress }: { badge: Badge; onPress?: () => void }) {
  const styles = useStyles();
  const earned = !!b.earnedAt;
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      style={styles.badge}
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={`${b.name}. ${b.description}. ${earned ? 'Earned' : 'Locked'}`}
    >
      <BadgeMedal size={52} earned={earned} />
      <Text variant="labelSmall" align="center" numberOfLines={1} color={earned ? 'textPrimary' : 'textTertiary'}>
        {b.name}
      </Text>
      {earned ? (
        <Text variant="overline" color="textTertiary" align="center">
          {formatDate(b.earnedAt!)}
        </Text>
      ) : (
        b.progress && (
          <View style={styles.badgeProgress}>
            <ProgressBar value={b.progress.current} max={b.progress.target} />
            <Text variant="overline" color="textTertiary" align="center">
              {b.progress.current}/{b.progress.target}
            </Text>
          </View>
        )
      )}
    </Pressable>
  );
}

function History() {
  const styles = useStyles();
  const query = useQuery({ queryKey: queryKeys.impactHistory, queryFn: impactService.getImpactHistory });
  return (
    <QueryState
      query={query}
      loading={
        <View style={styles.list}>
          <ListCardSkeleton />
          <ListCardSkeleton />
        </View>
      }
      empty={<EmptyState icon="hand-heart" title="No activity yet" message="Programs you complete and donations you make will show here." />}
    >
      {(items) => (
        <View style={styles.list}>
          {items.map((h) => (
            <Card key={h.id} onPress={() => router.push({ pathname: '/programs/[id]', params: { id: h.program.id } })} style={styles.historyCard}>
              <Image source={imageSource(h.program.coverImageUrl)} style={styles.thumb} contentFit="cover" />
              <View style={styles.flex}>
                <Text variant="title" numberOfLines={2}>
                  {h.program.title}
                </Text>
                <Text variant="body" color="textSecondary">
                  {h.program.organization.name}
                </Text>
                <Text variant="body">{h.summary}</Text>
                <View style={styles.historyFooter}>
                  <View style={styles.metric}>
                    <Icon name="calendar" size={sizes.iconXs} color="primaryText" />
                    <Text variant="body">{formatDate(h.date)}</Text>
                  </View>
                  <Pill label={h.kind === 'donation' ? 'Donation' : 'Volunteered'} onSurface="grey" />
                </View>
              </View>
            </Card>
          ))}
        </View>
      )}
    </QueryState>
  );
}

const useStyles = makeStyles((colors) => ({
  body: { gap: spacing.lg },
  flex: { flex: 1, gap: spacing.xxs },
  profile: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  top: { alignItems: 'center', gap: spacing.xxs },
  tiles: { flexDirection: 'row', gap: spacing.sm },
  tile: { flex: 1, backgroundColor: colors.primary, borderRadius: radii.md, padding: spacing.sm, gap: spacing.xs, alignItems: 'center' },
  tileLabel: { flexDirection: 'row', alignItems: 'center', gap: spacing.xxs },
  section: { gap: spacing.md },
  metric: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  badges: { flexDirection: 'row', flexWrap: 'wrap', rowGap: spacing.lg },
  badge: { width: '25%', alignItems: 'center', gap: spacing.xxs, paddingHorizontal: spacing.xxs },
  badgeProgress: { alignSelf: 'stretch', gap: 2 },
  list: { gap: spacing.sm },
  historyCard: { flexDirection: 'row', gap: spacing.md },
  thumb: { width: sizes.thumb, height: sizes.thumb, borderRadius: radii.sm, backgroundColor: colors.imagePlaceholder },
  historyFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: spacing.xs },
}));
