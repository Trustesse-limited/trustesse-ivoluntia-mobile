/**
 * Forgot password: enter email (missing from Figma, designed to match Login).
 * Sends a code, then continues to the Verify screen with purpose=reset.
 */
import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { useMutation } from '@tanstack/react-query';
import { AuthHeading, Button, FormError, PromptLink, Screen, ScreenHeader, TextField } from '@/components';
import { useForm } from '@/hooks/useForm';
import { authService } from '@/services';
import { spacing } from '@/theme';
import { validators } from '@/utils/validation';

export default function ForgotPassword() {
  const form = useForm({ email: '' }, { email: validators.email });
  const request = useMutation({
    mutationFn: authService.requestPasswordReset,
    onSuccess: ({ email }) =>
      router.push({ pathname: '/verify', params: { purpose: 'reset', channel: 'email', destination: email } }),
  });
  const submit = form.submit((v) => request.mutate(v.email));

  return (
    <Screen keyboard background="surface" padding="auth" header={<ScreenHeader back transparent />}>
      <View style={styles.body}>
        <AuthHeading
          title="Forgot Password"
          subtitle="Enter the email linked to your account and we’ll send you a code to reset your password."
        />
        <TextField
          label="Email"
          placeholder="you@example.com"
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          textContentType="emailAddress"
          returnKeyType="send"
          onSubmitEditing={submit}
          autoFocus
          {...form.field('email')}
        />
        <View style={styles.actions}>
          <FormError message={request.error?.message} />
          <Button title="Send Code" onPress={submit} loading={request.isPending} />
          <PromptLink prompt="Remember your password?" action="Log in" onPress={() => router.back()} />
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { gap: spacing.xxxl, paddingTop: spacing.xl },
  actions: { gap: spacing.sm },
});
