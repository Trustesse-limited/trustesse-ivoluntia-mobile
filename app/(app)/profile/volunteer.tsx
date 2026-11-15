/**
 * My Volunteer Profile (decision 33, not in Figma): a volunteering CV. Verified experience
 * (programs completed with organizations, hours, Top Volunteer), what the volunteer logged
 * themselves ("Self-reported"), badges, skills and causes. Share = a public web page
 * (LinkedIn preview), only when the profile is public (Security & Privacy).
 */
import { useState } from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { Avatar, Button, Card, Icon, InfoBanner, Pill, QueryState, Screen, ScreenHeader, Skeleton, Tag, Text, type IconName } from '@/components';
import { BadgeMedal } from '@/features/notifications/BadgeEarnedDialog';
import { ShareSheet } from '@/features/sharing/ShareSheet';
import { useAuth } from '@/providers/AuthProvider';
import { impactService, queryKeys } from '@/services';
import { makeStyles, radii, spacing } from '@/theme';
import type { VolunteerProfile } from '@/types';
import { formatDate, formatLocation, formatNumber } from '@/utils/format';

export default function VolunteerProfileScreen() {
  const { user } = useAuth();
  const query = useQuery({ queryKey: queryKeys.volunteerProfile, queryFn: () => impactService.getVolunteerProfile(user!), enabled: !!user });
  const [shareOpen, setShareOpen] = useState(false);
  const p = query.data;
  const isPublic = p?.visibility === 'public';

  return (
    <Screen
      header={<ScreenHeader title="My Volunteer Profile" back />}
      footer={
        p &&
        (isPublic ? (
          <Button title="Share my profile" leftIcon="share" onPress={() => setShareOpen(true)} />
        ) : (
          <Button title="Make my profile public to share" variant="outline" onPress={() => router.push('/settings/security')} />
        ))
      }
      refreshing={query.isRefetching}
      onRefresh={() => void query.refetch()}
    >
      <QueryState query={query} loading={<Skeleton height={420} radius={radii.lg} />}>
        {(profile) => <ProfileBody profile={profile} />}
      </QueryState>
      {p && (
        <ShareSheet
          visible={shareOpen}
          onClose={() => setShareOpen(false)}
          target={{ type: 'profile', id: p.user.id }}
          title="Share my volunteer profile"
          message={`My volunteering on iVoluntia: ${formatNumber(p.verifiedHours)} verified hours across ${p.programsCompleted} programs. 🤝`}
        />
      )}
    </Screen>
  );
}

function ProfileBody({ profile: p }: { profile: VolunteerProfile }) {
  const styles = useStyles();
  const name = `${p.user.firstName} ${p.user.lastName}`.trim();
  const stats: { icon: IconName; label: string; value: string }[] = [
    { icon: 'clock', label: 'Verified hours', value: formatNumber(p.verifiedHours) },
    { icon: 'check-circle', label: 'Programs', value: String(p.programsCompleted) },
    { icon: 'badge', label: 'Badges', value: String(p.badges.length) },
  ];

  return (
    <View style={styles.body}>
      {p.visibility !== 'public' && (
        <InfoBanner
          tone="warning"
          message={p.visibility === 'private' ? 'Your profile is private: only you can see this page.' : 'Only other volunteers on iVoluntia can see your profile. Make it public to share it.'}
        />
      )}

      <Card style={styles.header}>
        <Avatar uri={p.user.avatarUrl} name={name} size={72} />
        <Text variant="titleLarge" align="center">
          {name}
        </Text>
        {p.user.location && (
          <Text variant="body" color="textSecondary" align="center">
            {formatLocation(p.user.location)}
          </Text>
        )}
        {p.topVolunteer && <Pill label="🏅 Top Volunteer" tone="primary" onSurface="grey" />}
        <View style={styles.stats}>
          {stats.map((s) => (
            <View key={s.label} style={styles.stat} accessible accessibilityLabel={`${s.label}: ${s.value}`}>
              <Icon name={s.icon} size={20} color="primaryText" />
              <Text variant="titleLarge">{s.value}</Text>
              <Text variant="caption" color="textTertiary" align="center">
                {s.label}
              </Text>
            </View>
          ))}
        </View>
        {p.selfReportedHours > 0 && (
          <Text variant="caption" color="textTertiary" align="center">
            + {formatNumber(p.selfReportedHours)} self-reported hours
          </Text>
        )}
      </Card>

      {p.user.bio && (
        <Section title="About">
          <Text variant="bodyLong" color="textSecondary">
            {p.user.bio}
          </Text>
        </Section>
      )}

      <Section title="Verified experience" hint="Recorded by the organizations">
        {p.experience.length ? (
          p.experience.map((e) => (
            <View key={e.program.id} style={styles.item}>
              <Text variant="bodyStrong">{e.program.title}</Text>
              <Text variant="body" color="textSecondary">
                {e.program.organization.name}
              </Text>
              <Text variant="caption" color="textTertiary">
                {e.hours} hours · completed {formatDate(e.completedAt)}
                {e.topVolunteer ? ' · Top Volunteer' : ''}
              </Text>
            </View>
          ))
        ) : (
          <Text variant="body" color="textTertiary">
            Programs you complete on iVoluntia appear here.
          </Text>
        )}
      </Section>

      <Section title="Self-reported" hint="Logged by you, not verified">
        {p.selfReported.map((e) => (
          <View key={e.id} style={styles.item}>
            <View style={styles.row}>
              <Text variant="bodyStrong" style={styles.flex}>
                {e.title}
              </Text>
              <Pill label="Self-reported" tone="neutral" onSurface="grey" />
            </View>
            <Text variant="body" color="textSecondary">
              {e.organizationName}
            </Text>
            <Text variant="caption" color="textTertiary">
              {e.hours} hours · {formatDate(e.date)}
            </Text>
          </View>
        ))}
        <Button title="Log volunteering" variant="ghost" size="md" leftIcon="plus" onPress={() => router.push('/activity/log')} />
      </Section>

      {p.badges.length > 0 && (
        <Section title="Badges">
          <View style={styles.badges}>
            {p.badges.map((b) => (
              <View key={b.id} style={styles.badge} accessible accessibilityLabel={b.name}>
                <BadgeMedal size={44} />
                <Text variant="labelSmall" align="center" numberOfLines={1}>
                  {b.name}
                </Text>
              </View>
            ))}
          </View>
        </Section>
      )}

      {(p.user.skills.length > 0 || p.user.interests.length > 0) && (
        <Section title="Skills & causes">
          <View style={styles.tags}>
            {[...p.user.skills, ...p.user.interests].map((t) => (
              <Tag key={t.id} label={t.name} />
            ))}
          </View>
        </Section>
      )}
    </View>
  );
}

function Section({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  const styles = useStyles();
  return (
    <Card style={styles.section}>
      <View>
        <Text variant="title">{title}</Text>
        {hint && (
          <Text variant="caption" color="textTertiary">
            {hint}
          </Text>
        )}
      </View>
      {children}
    </Card>
  );
}

const useStyles = makeStyles(() => ({
  body: { gap: spacing.lg },
  header: { alignItems: 'center', gap: spacing.xs, paddingVertical: spacing.xl },
  stats: { flexDirection: 'row', alignSelf: 'stretch', marginTop: spacing.md },
  stat: { flex: 1, alignItems: 'center', gap: spacing.xxs },
  section: { gap: spacing.md },
  item: { gap: 2 },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  flex: { flex: 1 },
  badges: { flexDirection: 'row', flexWrap: 'wrap', rowGap: spacing.md },
  badge: { width: '25%', alignItems: 'center', gap: spacing.xxs },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
}));
