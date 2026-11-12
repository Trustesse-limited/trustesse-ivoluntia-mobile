/**
 * Change Password (Flow 9.7). Figma: 4761:10162. Current, new, confirm (eye toggles), Save.
 * Mock: the current password "wrongpass" is rejected.
 */
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { useMutation } from '@tanstack/react-query';
import { Button, Dialog, FormError, Screen, ScreenHeader, TextField } from '@/components';
import { settingsService } from '@/services';
import { spacing } from '@/theme';
import { ApiError } from '@/types';
import { validators } from '@/utils/validation';

export default function ChangePassword() {
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [done, setDone] = useState(false);

  const save = useMutation({
    mutationFn: () => settingsService.changePassword({ currentPassword: current, newPassword: next }),
    onSuccess: () => setDone(true),
  });
  const fieldErrors = save.error instanceof ApiError ? save.error.fieldErrors : undefined;

  const errors = {
    current: current ? fieldErrors?.currentPassword : 'Enter your current password',
    next: validators.password(next) ?? fieldErrors?.newPassword,
    confirm: confirm ? validators.match(next)(confirm) : 'Please confirm your new password',
  };
  const show = (e?: string) => (submitted ? e : undefined);

  const submit = () => {
    setSubmitted(true);
    save.reset();
    if (!current || validators.password(next) || validators.match(next)(confirm)) return;
    save.mutate();
  };

  return (
    <Screen keyboard header={<ScreenHeader title="Change Password" back />} footer={<Button title="Save" onPress={submit} loading={save.isPending} />}>
      <View style={styles.body}>
        <TextField label="Current Password" password value={current} onChangeText={setCurrent} autoComplete="current-password" textContentType="password" error={show(errors.current)} />
        <TextField label="New Password" password value={next} onChangeText={setNext} autoComplete="new-password" textContentType="newPassword" error={show(errors.next)} helper="At least 8 characters" />
        <TextField label="Confirm New Password" password value={confirm} onChangeText={setConfirm} autoComplete="new-password" textContentType="newPassword" error={show(errors.confirm)} />
        {save.isError && !fieldErrors && <FormError message={save.error.message} />}
      </View>

      <Dialog
        visible={done}
        onClose={() => {
          setDone(false);
          router.back();
        }}
        success
        title="Password Changed"
        message="Use your new password the next time you log in."
        actions={[
          {
            label: 'Ok',
            onPress: () => {
              setDone(false);
              router.back();
            },
          },
        ]}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({ body: { gap: spacing.lg } });
