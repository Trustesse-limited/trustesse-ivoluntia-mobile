import { useState } from 'react';
import { Alert, Linking, View } from 'react-native';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Button, Card, FormError, Icon, Text, TextField, type IconName } from '@/components';
import { participationService, queryKeys } from '@/services';
import { makeStyles, radii, spacing } from '@/theme';
import type { Program } from '@/types';
import { formatDate } from '@/utils/format';

const PICKER: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 0.6 };

const STEPS: { icon: IconName; text: string }[] = [
  { icon: 'check-circle', text: 'Join: you’re in straight away, no review' },
  { icon: 'hand-heart', text: 'Do the challenge, wherever you are' },
  { icon: 'photo', text: 'Upload a photo as proof: we add the hours to your profile' },
];

/**
 * iVoluntia challenges (decision 33), on Program details:
 * - not joined: how it works
 * - joined: "Done it?" photo + hours → proof sent → verified (or not accepted, with a reason)
 */
export function ChallengeCard({ program: p }: { program: Program }) {
  const styles = useStyles();
  const mine = p.myParticipation?.status === 'approved' ? p.myParticipation : undefined;
  const proof = mine?.proof;

  if (!mine)
    return (
      <Card style={styles.card}>
        <Text variant="title">How challenges work</Text>
        {STEPS.map((s) => (
          <View key={s.text} style={styles.row}>
            <Icon name={s.icon} size={20} color="primaryText" />
            <Text variant="body" style={styles.flex}>
              {s.text}
            </Text>
          </View>
        ))}
      </Card>
    );

  if (proof?.status === 'submitted' || proof?.status === 'verified')
    return (
      <Card style={styles.card}>
        <View style={styles.row}>
          <Icon name="check-circle" color={proof.status === 'verified' ? 'success' : 'primaryText'} />
          <Text variant="title" style={styles.flex}>
            {proof.status === 'verified' ? 'Challenge completed' : 'Proof sent'}
          </Text>
        </View>
        <Image source={{ uri: proof.photoUrl }} style={styles.photo} contentFit="cover" accessibilityLabel="Your proof photo" />
        <Text variant="body" color="textSecondary">
          {proof.status === 'verified'
            ? `${proof.hours} hours were added to your profile. Thank you!`
            : `Sent ${formatDate(proof.submittedAt)}. The iVoluntia team is checking it, and ${proof.hours} hours will be added to your profile once it’s accepted.`}
        </Text>
      </Card>
    );

  return <ProofForm program={p} rejectedNote={proof?.status === 'rejected' ? proof.reviewNote ?? 'Your last photo wasn’t accepted.' : undefined} />;
}

function ProofForm({ program: p, rejectedNote }: { program: Program; rejectedNote?: string }) {
  const styles = useStyles();
  const qc = useQueryClient();
  const [photo, setPhoto] = useState<string>();
  const [hours, setHours] = useState('');
  const [note, setNote] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const send = useMutation({
    mutationFn: () => participationService.submitChallengeProof(p.id, { photoUri: photo!, hours: Number(hours.replace(',', '.')), note }),
    onSuccess: (program) => {
      qc.setQueryData(queryKeys.program(p.id), program);
      void qc.invalidateQueries({ queryKey: ['programs'] });
    },
  });

  const pick = async (camera: boolean) => {
    if (camera) {
      const perm = await ImagePicker.requestCameraPermissionsAsync();
      if (!perm.granted) {
        Alert.alert('Camera access needed', 'Allow camera access in Settings to take a photo.', [
          { text: 'Not now', style: 'cancel' },
          { text: 'Open Settings', onPress: () => Linking.openSettings() },
        ]);
        return;
      }
    }
    const result = camera ? await ImagePicker.launchCameraAsync(PICKER) : await ImagePicker.launchImageLibraryAsync(PICKER);
    if (!result.canceled && result.assets[0]) setPhoto(result.assets[0].uri);
  };

  const n = Number(hours.replace(',', '.'));
  const hoursError = submitted && !(n >= 0.5 && n <= 24) ? 'Between 0.5 and 24 hours' : undefined;
  const photoError = submitted && !photo ? 'Add a photo of what you did' : undefined;

  const submit = () => {
    setSubmitted(true);
    if (!photo || !(n >= 0.5 && n <= 24)) return;
    send.mutate();
  };

  return (
    <Card style={styles.card}>
      <Text variant="title">Done it? Show us!</Text>
      {rejectedNote && (
        <Text variant="body" color="error">
          {rejectedNote} Please send a new photo.
        </Text>
      )}
      {photo ? (
        <Image source={{ uri: photo }} style={styles.photo} contentFit="cover" accessibilityLabel="Selected proof photo" />
      ) : (
        <View style={[styles.photo, styles.placeholder]}>
          <Icon name="photo" size={32} color="textTertiary" />
        </View>
      )}
      <View style={styles.actions}>
        <Button title="Take photo" variant="outline" size="md" leftIcon="camera" fullWidth={false} style={styles.flex} onPress={() => void pick(true)} />
        <Button title={photo ? 'Change' : 'Choose photo'} variant="outline" size="md" leftIcon="photo" fullWidth={false} style={styles.flex} onPress={() => void pick(false)} />
      </View>
      {photoError && <FormError message={photoError} />}
      <TextField label="Hours spent" placeholder="e.g. 2" value={hours} onChangeText={setHours} keyboardType="decimal-pad" error={hoursError} />
      <TextField label="Note (optional)" placeholder="Where, with whom, what you did…" value={note} onChangeText={setNote} multiline maxLength={300} />
      {send.isError && <FormError message={send.error.message} />}
      <Button title="Send proof" loading={send.isPending} onPress={submit} />
    </Card>
  );
}

const useStyles = makeStyles((colors) => ({
  card: { gap: spacing.md },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  flex: { flex: 1 },
  photo: { width: '100%', aspectRatio: 4 / 3, borderRadius: radii.md, backgroundColor: colors.imagePlaceholder },
  placeholder: { alignItems: 'center', justifyContent: 'center' },
  actions: { flexDirection: 'row', gap: spacing.sm },
}));
