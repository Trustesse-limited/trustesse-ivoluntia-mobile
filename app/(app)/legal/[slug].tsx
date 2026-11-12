/**
 * Terms & Conditions / Privacy Policy / Community Guidelines (not in Figma). Content is
 * managed by the iVoluntia team and loaded from the API, so it can change without an app update.
 */
import { StyleSheet, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { QueryState, Screen, ScreenHeader, Skeleton, Text } from '@/components';
import { queryKeys, supportService } from '@/services';
import { spacing } from '@/theme';
import type { LegalSlug } from '@/types';
import { formatDate } from '@/utils/format';

const TITLES: Record<LegalSlug, string> = { terms: 'Terms & Conditions', privacy: 'Privacy Policy', guidelines: 'Community Guidelines' };

export default function LegalPage() {
  const { slug } = useLocalSearchParams<{ slug: LegalSlug }>();
  const query = useQuery({ queryKey: queryKeys.legal(slug), queryFn: () => supportService.getLegalDocument(slug) });
  return (
    <Screen header={<ScreenHeader title={TITLES[slug] ?? 'Legal'} back />}>
      <QueryState query={query} loading={<Skeleton height={300} />}>
        {(doc) => (
          <View style={styles.body}>
            <Text variant="caption" color="textTertiary">
              Last updated {formatDate(doc.updatedAt)}
            </Text>
            {doc.sections.map((s) => (
              <View key={s.heading} style={styles.section}>
                <Text variant="title" accessibilityRole="header">
                  {s.heading}
                </Text>
                <Text variant="bodyLong" color="textSecondary">
                  {s.body}
                </Text>
              </View>
            ))}
          </View>
        )}
      </QueryState>
    </Screen>
  );
}

const styles = StyleSheet.create({ body: { gap: spacing.xl }, section: { gap: spacing.sm } });
