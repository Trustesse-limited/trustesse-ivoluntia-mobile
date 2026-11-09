/**
 * New password (Flow 1.10). Figma: 2619:17090.
 * Followed by the "Password reset" success dialog (missing from Figma, reuses the success modal).
 */
import { useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useMutation } from '@tanstack/react-query';
import { AuthHeading, Button, Dialog, FormError, Screen, ScreenHeader, TextField, type TextInputRef } from '@/components';
import { useForm } from '@/hooks/useForm';
import { authService } from '@/services';
import { spacing } from '@/theme';
import { validators } from '@/utils/validation';

export default function NewPassword() {
  const { token } = useLocalSearchParams<{ token: string }>();
  const confirmRef = useRef<TextInputRef>(null);
  const [done, setDone] = useState(false);

  const form = useForm(
    { password: '', confirm: '' },
    {
      password: validators.password,
      confirm: (v, all) => (!v ? 'Please confirm your password' : validators.match(all.password)(v)),
    },
  );

  const reset = useMutation({
    mutationFn: (newPassword: string) => authService.resetPassword({ resetToken: token ?? '', newPassword }),
    onSuccess: () => setDone(true),
  });
  const submit = form.submit((v) => reset.mutate(v.password));

  const backToLogin = () => {
    setDone(false);
    // Pop back to Login if it's in the history (Login → Forgot → Verify → here), otherwise open it.
    if (router.canDismiss()) router.dismissTo('/login');
    else router.replace('/login');
  };

  return (
    <Screen keyboard background="surface" padding="auth" header={<ScreenHeader back transparent />}>
      <View style={styles.body}>
        <AuthHeading title="New Password" subtitle="Create a new password for your account." />
        <View style={styles.fields}>
          <TextField
            label="New Password"
            placeholder="Minimum of 8 characters..."
            password
            autoComplete="new-password"
            textContentType="newPassword"
            returnKeyType="next"
            onSubmitEditing={() => confirmRef.current?.focus()}
            autoFocus
            {...form.field('password')}
          />
          <TextField
            ref={confirmRef}
            label="Confirm New Password"
            placeholder="Re-enter your new password"
            password
            autoComplete="new-password"
            textContentType="newPassword"
            returnKeyType="done"
            onSubmitEditing={submit}
            {...form.field('confirm')}
          />
        </View>
        <View style={styles.actions}>
          <FormError message={reset.error?.message} />
          <Button title="Save New Password" onPress={submit} loading={reset.isPending} />
        </View>
      </View>

      <Dialog
        visible={done}
        onClose={backToLogin}
        dismissable={false}
        success
        title="Password Changed"
        message="Your password has been reset. Log in with your new password."
        actions={[{ label: 'Back to Login', onPress: backToLogin }]}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { gap: spacing.xxxl, paddingTop: spacing.xl },
  fields: { gap: 15 },
  actions: { gap: spacing.sm },
});
