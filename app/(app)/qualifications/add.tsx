/**
 * Add a qualification (decision 8): choose the type ("Other" needs a name), pick a file,
 * save. File rules (types, max size) come from the backend.
 */
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Button, Card, FormError, QueryState, RadioOption, Screen, ScreenHeader, Skeleton, Text, TextField } from '@/components';
import { FileInfo } from '@/features/qualifications/FileInfo';
import { pickDocument, uploadRulesHint } from '@/features/qualifications/pickDocument';
import { qualificationService, queryKeys } from '@/services';
import { spacing } from '@/theme';
import type { LocalFile, Qualification, QualificationType, UploadRules } from '@/types';

export default function AddQualification() {
  const types = useQuery({ queryKey: queryKeys.qualificationTypes, queryFn: qualificationService.getQualificationTypes, staleTime: Infinity });
  const rules = useQuery({ queryKey: queryKeys.uploadRules, queryFn: qualificationService.getUploadRules, staleTime: Infinity });
  const both = {
    data: types.data && rules.data ? { types: types.data, rules: rules.data } : undefined,
    isPending: types.isPending || rules.isPending,
    isError: types.isError || rules.isError,
    error: types.error ?? rules.error,
    refetch: () => Promise.all([types.refetch(), rules.refetch()]),
  };
  return (
    <QueryState
      query={both}
      loading={
        <Screen header={<ScreenHeader title="Add Qualification" back />}>
          <Skeleton height={200} />
        </Screen>
      }
    >
      {(d) => <AddForm types={d.types} rules={d.rules} />}
    </QueryState>
  );
}

function AddForm({ types, rules }: { types: QualificationType[]; rules: UploadRules }) {
  const qc = useQueryClient();
  const [typeId, setTypeId] = useState<string>();
  const [title, setTitle] = useState('');
  const [file, setFile] = useState<LocalFile>();
  const [pickError, setPickError] = useState<string>();
  const type = types.find((t) => t.id === typeId);
  const needsTitle = !!type?.requiresTitle;
  const ready = !!typeId && !!file && (!needsTitle || !!title.trim());

  const upload = useMutation({
    mutationFn: () => qualificationService.uploadQualification({ typeId: typeId!, title: needsTitle ? title.trim() : undefined, file: file! }),
    onSuccess: (q) => {
      qc.setQueryData<Qualification[]>(queryKeys.myQualifications, (list) => [q, ...(list ?? [])]);
      router.back();
    },
  });

  const choose = async () => {
    setPickError(undefined);
    const result = await pickDocument(rules);
    if (!result) return;
    if ('error' in result) return setPickError(result.error);
    setFile(result.file);
  };

  return (
    <Screen keyboard header={<ScreenHeader title="Add Qualification" back />} footer={<Button title="Save" disabled={!ready} loading={upload.isPending} onPress={() => upload.mutate()} />}>
      <View style={styles.body}>
        <Card style={styles.card}>
          <Text variant="title">Type</Text>
          <View style={styles.options} accessibilityRole="radiogroup">
            {types.map((t) => (
              <RadioOption key={t.id} label={t.name} selected={typeId === t.id} onPress={() => setTypeId(t.id)} />
            ))}
          </View>
          {needsTitle && <TextField label="Name of the document" placeholder="e.g. First Aid Training" value={title} onChangeText={setTitle} maxLength={80} />}
        </Card>

        <Card style={styles.card}>
          <Text variant="title">File</Text>
          {file && <FileInfo file={{ name: file.name, url: file.uri, mimeType: file.mimeType, sizeBytes: file.sizeBytes }} />}
          <Button title={file ? 'Choose a different file' : 'Choose file'} variant="outline" size="md" fullWidth leftIcon="upload" onPress={choose} />
          <Text variant="caption" color={pickError ? 'error' : 'textTertiary'}>
            {pickError ?? `Accepted: ${uploadRulesHint(rules)}`}
          </Text>
        </Card>

        {upload.isError && <FormError message={upload.error.message} />}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { gap: spacing.lg },
  card: { gap: spacing.md },
  options: { gap: spacing.md },
});
