import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Button, Card, Icon, Radio, Text } from '@/components';
import { qualificationService, queryKeys } from '@/services';
import { makeStyles, radii, spacing } from '@/theme';
import type { ID, Qualification, QualificationTypeRef, UploadRules } from '@/types';
import { FileInfo } from './FileInfo';
import { pickDocument } from './pickDocument';

/**
 * One required document on the join screen (BRD). Lists the volunteer's saved files of
 * that type to pick from, plus "Upload a new file". A new upload is saved to their
 * profile and selected automatically.
 */
export function RequirementPicker({
  type,
  saved,
  selectedId,
  onSelect,
  rules,
}: {
  type: QualificationTypeRef;
  saved: Qualification[];
  selectedId?: ID;
  onSelect: (id: ID) => void;
  rules: UploadRules;
}) {
  const styles = useStyles();
  const qc = useQueryClient();
  const [pickError, setPickError] = useState<string>();
  const upload = useMutation({
    mutationFn: qualificationService.uploadQualification,
    onSuccess: (q) => {
      qc.setQueryData<Qualification[]>(queryKeys.myQualifications, (list) => [q, ...(list ?? [])]);
      onSelect(q.id);
    },
  });

  const chooseFile = async () => {
    setPickError(undefined);
    upload.reset();
    const result = await pickDocument(rules);
    if (!result) return; // cancelled
    if ('error' in result) return setPickError(result.error);
    upload.mutate({ typeId: type.id, file: result.file });
  };

  const done = !!selectedId;
  const error = pickError ?? upload.error?.message;

  return (
    <Card style={styles.card}>
      <View style={styles.header}>
        <Text variant="title" style={styles.flex}>
          {type.name}
        </Text>
        <Icon name={done ? 'check-circle' : 'file-document'} size={20} color={done ? 'success' : 'textTertiary'} />
      </View>

      {saved.length > 0 && (
        <View style={styles.options} accessibilityRole="radiogroup">
          {saved.map((q) => (
            <Pressable
              key={q.id}
              onPress={() => onSelect(q.id)}
              accessibilityRole="radio"
              accessibilityState={{ checked: q.id === selectedId }}
              style={({ pressed }) => [styles.option, q.id === selectedId && styles.optionSelected, pressed && styles.pressed]}
            >
              <FileInfo file={q.file} title={q.title} uploadedAt={q.uploadedAt} />
              <Radio selected={q.id === selectedId} />
            </Pressable>
          ))}
        </View>
      )}

      {saved.length === 0 && (
        <Text variant="body" color="textTertiary">
          You haven’t added a {type.name.toLowerCase()} yet.
        </Text>
      )}

      <Button
        title={saved.length ? 'Upload a different file' : 'Upload file'}
        variant="outline"
        size="md"
        fullWidth
        leftIcon="upload"
        loading={upload.isPending}
        onPress={chooseFile}
      />
      {error && (
        <Text variant="caption" color="error" accessibilityRole="alert">
          {error}
        </Text>
      )}
    </Card>
  );
}

const useStyles = makeStyles((colors) => ({
  card: { gap: spacing.md },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  flex: { flex: 1 },
  options: { gap: spacing.sm },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.borderCard,
  },
  optionSelected: { borderColor: colors.primary, backgroundColor: colors.primaryTint },
  pressed: { opacity: 0.8 },
}));
