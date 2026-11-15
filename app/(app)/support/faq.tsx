/** Help Center / FAQs (not in Figma). Search + questions grouped by topic; tap to expand. */
import { useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import { router } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { Button, Card, EmptyState, Icon, QueryState, Screen, ScreenHeader, Skeleton, Text, TextField } from '@/components';
import { queryKeys, supportService } from '@/services';
import { makeStyles, spacing } from '@/theme';
import type { Faq } from '@/types';

export default function Faqs() {
  const styles = useStyles();
  const query = useQuery({ queryKey: queryKeys.faqs, queryFn: supportService.getFaqs, staleTime: 10 * 60_000 });
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState<string>();

  const groups = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = (query.data ?? []).filter((f) => !q || `${f.question} ${f.answer}`.toLowerCase().includes(q));
    const map = new Map<string, Faq[]>();
    list.forEach((f) => map.set(f.category, [...(map.get(f.category) ?? []), f]));
    return [...map.entries()];
  }, [query.data, search]);

  return (
    <Screen keyboard header={<ScreenHeader title="Help Center" back />}>
      <View style={styles.body}>
        <TextField leftIcon="search" placeholder="Search questions" value={search} onChangeText={setSearch} autoCorrect={false} accessibilityLabel="Search questions" />
        <QueryState query={query} loading={<Skeleton height={240} />}>
          {() =>
            groups.length ? (
              <View style={styles.body}>
                {groups.map(([category, faqs]) => (
                  <View key={category} style={styles.group}>
                    <Text variant="labelSmall" color="textTertiary" accessibilityRole="header">
                      {category.toUpperCase()}
                    </Text>
                    <Card padding={0}>
                      {faqs.map((f, i) => {
                        const expanded = open === f.id;
                        return (
                          <Pressable
                            key={f.id}
                            onPress={() => setOpen(expanded ? undefined : f.id)}
                            accessibilityRole="button"
                            accessibilityState={{ expanded }}
                            style={[styles.item, i > 0 && styles.itemBorder]}
                          >
                            <View style={styles.question}>
                              <Text variant="bodyStrong" style={styles.flex}>
                                {f.question}
                              </Text>
                              <Icon name="chevron-down" color="textSecondary" style={expanded ? styles.up : undefined} />
                            </View>
                            {expanded && (
                              <Text variant="bodyLong" color="textSecondary">
                                {f.answer}
                              </Text>
                            )}
                          </Pressable>
                        );
                      })}
                    </Card>
                  </View>
                ))}
              </View>
            ) : (
              <EmptyState title="No answers found" message="Try other words, or ask our team." actionLabel="Contact Support" onAction={() => router.push('/support/contact')} />
            )
          }
        </QueryState>
        <Button title="Still need help? Contact Support" variant="ghost" size="md" onPress={() => router.push('/support/contact')} />
      </View>
    </Screen>
  );
}

const useStyles = makeStyles((colors) => ({
  body: { gap: spacing.lg },
  group: { gap: spacing.sm },
  item: { padding: spacing.md, gap: spacing.sm },
  itemBorder: { borderTopWidth: 1, borderTopColor: colors.borderCard },
  question: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  flex: { flex: 1 },
  up: { transform: [{ rotate: '180deg' }] },
}));
