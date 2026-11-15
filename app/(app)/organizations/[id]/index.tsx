/**
 * Organization details (Flow 5.1). Figma: 5083:8887.
 * Banner, location, email, Contact admin (added), causes, the first 3 programs with
 * "See all programs" (added), achievements, and a pinned "Report Organization" button.
 */
import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Button, Divider, Icon, QueryState, RatingSummary, Screen, ScreenHeader, Skeleton, Tag, Text, type IconName } from '@/components';
import { ContactSheet } from '@/features/organizations/ContactSheet';
import { OrgBanner } from '@/features/organizations/OrgBanner';
import { OrgProgramRow } from '@/features/organizations/OrgProgramRow';
import { organizationService, queryKeys } from '@/services';
import { radii, sizes, spacing } from '@/theme';
import type { Organization, OrganizationAchievement } from '@/types';
import { formatLocation } from '@/utils/format';
import { openUrl } from '@/utils/openUrl';

const PREVIEW = 3;
const ACHIEVEMENT_ICON: Record<OrganizationAchievement['kind'], IconName> = { people: 'users', volunteers: 'user-star', other: 'trophy' };

export default function OrganizationDetails() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const qc = useQueryClient();
  const query = useQuery({ queryKey: queryKeys.organization(id), queryFn: () => organizationService.getOrganization(id) });
  const [contactOpen, setContactOpen] = useState(false);

  return (
    <Screen
      header={<ScreenHeader title="Organization details" back />}
      refreshing={query.isRefetching}
      onRefresh={
        query.data
          ? () => {
              query.refetch();
              qc.invalidateQueries({ queryKey: ['programs', 'organization', id] });
            }
          : undefined
      }
      footer={
        query.data && (
          <Button
            title="Report Organization"
            leftIcon="alert"
            onPress={() => router.push({ pathname: '/organizations/[id]/report', params: { id } })}
          />
        )
      }
    >
      <QueryState query={query} loading={<OrgSkeleton />}>
        {(o) => (
          <View style={styles.sections}>
            <OrgBanner organization={o} />
            {/* Combined rating of all its programs (decision 15). Not in Figma. */}
            <RatingSummary average={o.averageRating} count={o.ratingsCount} />

            <View style={styles.contact}>
              <View style={styles.metaRow}>
                <Icon name="map-pin" size={sizes.iconSm} color="primaryText" />
                <Text variant="body">{formatLocation(o.location)}</Text>
              </View>
              {o.email && (
                <Pressable onPress={() => openUrl(`mailto:${o.email}`)} accessibilityRole="link" style={styles.metaRow}>
                  <Icon name="mail" size={sizes.iconSm} color="primaryText" />
                  <Text variant="body">{o.email}</Text>
                </Pressable>
              )}
              {(o.phone || o.email) && (
                <Button title="Contact admin" variant="outline" size="md" leftIcon="chat" onPress={() => setContactOpen(true)} />
              )}
            </View>

            {o.causes.length > 0 && (
              <Section title="Cause of Interest">
                <View style={styles.tags}>
                  {o.causes.map((c) => (
                    <Tag key={c.id} label={c.name} />
                  ))}
                </View>
              </Section>
            )}

            <OrgPrograms organization={o} />

            {o.achievements.length > 0 && (
              <Section title="Achievements">
                <View style={styles.achievements}>
                  {o.achievements.map((a) => (
                    <View key={a.id} style={styles.metaRow}>
                      <Icon name={ACHIEVEMENT_ICON[a.kind]} size={sizes.iconSm} color="primaryText" />
                      <Text variant="body">{a.text}</Text>
                    </View>
                  ))}
                </View>
              </Section>
            )}

            <ContactSheet organization={o} visible={contactOpen} onClose={() => setContactOpen(false)} />
          </View>
        )}
      </QueryState>
    </Screen>
  );
}

/** "Programs by …": the first few, then "See all programs (N)". */
function OrgPrograms({ organization: o }: { organization: Organization }) {
  const query = useQuery({
    queryKey: queryKeys.organizationPrograms(o.id, PREVIEW),
    queryFn: () => organizationService.getOrganizationPrograms(o.id, { pageSize: PREVIEW }),
  });
  const total = query.data?.totalCount ?? o.programsCount;

  return (
    <Section title={`Programs by ${o.name}`}>
      <QueryState
        query={query}
        loading={<Skeleton height={80} />}
        isEmpty={(d) => d.items.length === 0}
        empty={
          <Text variant="body" color="textTertiary">
            No programs yet.
          </Text>
        }
      >
        {(page) => (
          <View>
            {page.items.map((p, i) => (
              <View key={p.id}>
                {i > 0 && <Divider />}
                <OrgProgramRow program={p} onPress={() => router.push({ pathname: '/programs/[id]', params: { id: p.id } })} />
              </View>
            ))}
            {total > PREVIEW && (
              <Button
                title={`See all programs (${total})`}
                variant="ghost"
                size="md"
                onPress={() => router.push({ pathname: '/organizations/[id]/programs', params: { id: o.id, name: o.name } })}
              />
            )}
          </View>
        )}
      </QueryState>
    </Section>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <Text variant="title" accessibilityRole="header">
        {title}
      </Text>
      {children}
    </View>
  );
}

function OrgSkeleton() {
  return (
    <View style={styles.sections}>
      <Skeleton height={90} radius={radii.lg} />
      <Skeleton width="45%" />
      <Skeleton width="60%" />
      <Skeleton height={30} />
      <Skeleton height={80} />
      <Skeleton height={80} />
    </View>
  );
}

const styles = StyleSheet.create({
  sections: { gap: spacing.xl },
  contact: { gap: spacing.md },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  section: { gap: spacing.sm },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  achievements: { gap: spacing.sm },
});
