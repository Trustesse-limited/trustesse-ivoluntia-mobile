/** Contact Support (not in Figma; same form style as Report Organization). Replies come by email. */
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { useMutation } from '@tanstack/react-query';
import { Button, Dialog, FormError, Screen, ScreenHeader, Text, TextField } from '@/components';
import { useAuth } from '@/providers/AuthProvider';
import { supportService } from '@/services';
import { spacing } from '@/theme';

export default function ContactSupport() {
  const { user } = useAuth();
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);
  const send = useMutation({ mutationFn: () => supportService.sendSupportMessage({ subject, message }), onSuccess: () => setSent(true) });
  const ready = !!subject.trim() && message.trim().length >= 10;
  const finish = () => {
    setSent(false);
    router.back();
  };

  return (
    <Screen keyboard header={<ScreenHeader title="Contact Support" back />} footer={<Button title="Send" disabled={!ready} loading={send.isPending} onPress={() => send.mutate()} />}>
      <View style={styles.body}>
        <Text variant="body" color="textSecondary">
          Our team usually replies within one working day, by email to {user?.email}.
        </Text>
        <TextField label="Subject" placeholder="What do you need help with?" value={subject} onChangeText={setSubject} maxLength={100} />
        <TextField label="Message" placeholder="Tell us more…" multiline value={message} onChangeText={setMessage} maxLength={1000} helper="At least 10 characters" />
        {send.isError && <FormError message={send.error.message} />}
      </View>
      <Dialog visible={sent} onClose={finish} success title="Message Sent" message="Thanks for reaching out. We’ll get back to you by email soon." actions={[{ label: 'Done', onPress: finish }]} />
    </Screen>
  );
}

const styles = StyleSheet.create({ body: { gap: spacing.lg } });
