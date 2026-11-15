/**
 * Qualifications (decision 8, BRD, not in Figma). The volunteer's saved documents (CV,
 * certifications...), reused when joining programs that ask for them. View, delete, add.
 */
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Button, Card, Dialog, EmptyState, Icon, ListCardSkeleton, QueryState, Screen, ScreenHeader, Text } from '@/components';
import { FileInfo } from '@/features/qualifications/FileInfo';
import { qualificationService, queryKeys } from '@/services';
import { spacing } from '@/theme';
import type { Qualification } from '@/types';
import { openUrl } from '@/utils/openUrl';

export default function Qualifications() {
  const qc = useQueryClient();
  const query = useQuery({ queryKey: queryKeys.myQualifications, queryFn: qualificationService.getMyQualifications });
  const [toDelete, setToDelete] = useState<Qualification>();
  const remove = useMutation({
    mutationFn: (id: string) => qualificationService.deleteQualification(id),
    onSuccess: (_d, id) => {
      qc.setQueryData<Qualification[]>(queryKeys.myQualifications, (list) => list?.filter((q) => q.id !== id));
      setToDelete(undefined);
    },
  });

  return (
    <Screen
      header={<ScreenHeader title="Qualifications" back />}
      footer={<Button title="Add qualification" leftIcon="plus" onPress={() => router.push('/qualifications/add')} />}
      refreshing={query.isRefetching}
      onRefresh={() => void query.refetch()}
    >
      <Text variant="body" color="textSecondary" style={styles.intro}>
        Documents you save here can be attached when a program asks for them. Only the organizers you apply to can see them.
      </Text>
      <QueryState
        query={query}
        loading={
          <View style={styles.list}>
            <ListCardSkeleton />
            <ListCardSkeleton />
          </View>
        }
        empty={<EmptyState icon="file-document" title="No qualifications yet" message="Add your CV, certificates or licences to join programs faster." />}
      >
        {(items) => (
          <View style={styles.list}>
            {items.map((q) => (
              <Card key={q.id} style={styles.card}>
                <Text variant="labelSmall" color="primaryText">
                  {q.type.name.toUpperCase()}
                </Text>
                <View style={styles.row}>
                  <Pressable onPress={() => openUrl(q.file.url)} accessibilityRole="button" accessibilityLabel={`Open ${q.title ?? q.file.name}`} style={styles.flex}>
                    <FileInfo file={q.file} title={q.title} uploadedAt={q.uploadedAt} />
                  </Pressable>
                  <Pressable onPress={() => setToDelete(q)} hitSlop={10} accessibilityRole="button" accessibilityLabel={`Delete ${q.title ?? q.file.name}`}>
                    <Icon name="trash" size={20} color="error" />
                  </Pressable>
                </View>
              </Card>
            ))}
          </View>
        )}
      </QueryState>

      <Dialog
        visible={!!toDelete}
        onClose={() => !remove.isPending && setToDelete(undefined)}
        title="Delete Document?"
        message={`“${toDelete?.title ?? toDelete?.file.name}” will be removed from your profile. Requests you already sent keep their copy.`}
        actions={[
          { label: 'Cancel', variant: 'outline', onPress: () => setToDelete(undefined) },
          { label: 'Delete', variant: 'danger', onPress: () => toDelete && remove.mutate(toDelete.id), loading: remove.isPending },
        ]}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  intro: { marginBottom: spacing.lg },
  list: { gap: spacing.md },
  card: { gap: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  flex: { flex: 1 },
});
