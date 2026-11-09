/**
 * Sign up (Flow 1.7). Figma: 2619:16937.
 * Order follows Figma: social buttons, "Or with", email, password, confirm, terms, CTA.
 * Mock: taken@ivoluntia.com shows the "already registered" field error.
 */
import { useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { useMutation } from '@tanstack/react-query';
import {
  AuthHeading,
  Button,
  Checkbox,
  FormError,
  OrDivider,
  PromptLink,
  Screen,
  ScreenHeader,
  SocialButton,
  Text,
  TextField,
  type TextInputRef,
  TextLink,
} from '@/components';
import { useForm } from '@/hooks/useForm';
import { useAuth } from '@/providers/AuthProvider';
import { authService } from '@/services';
import { spacing } from '@/theme';
import { ApiError, type SocialProvider } from '@/types';
import { validators } from '@/utils/validation';

export default function SignUp() {
  const { signIn } = useAuth();
  const passwordRef = useRef<TextInputRef>(null);
  const confirmRef = useRef<TextInputRef>(null);

  const form = useForm(
    { email: '', password: '', confirm: '', acceptTerms: false },
    {
      email: validators.email,
      password: validators.password,
      confirm: (v, all) => (!v ? 'Please confirm your password' : validators.match(all.password)(v)),
      acceptTerms: (v) => (v ? undefined : 'Please accept the Terms and Privacy Policy'),
    },
  );

  const signUp = useMutation({
    mutationFn: authService.signUp,
    onSuccess: ({ email }) =>
      router.push({ pathname: '/verify', params: { purpose: 'signup', channel: 'email', destination: email } }),
    onError: (e) => e instanceof ApiError && form.setServerErrors(e.fieldErrors),
  });
  const social = useMutation({ mutationFn: (p: SocialProvider) => authService.socialLogin(p, 'signup'), onSuccess: signIn });

  const submit = form.submit((v) => signUp.mutate({ email: v.email, password: v.password, acceptTerms: v.acceptTerms }));
  const generalError = signUp.error instanceof ApiError && signUp.error.fieldErrors ? undefined : signUp.error?.message;

  return (
    <Screen keyboard background="surface" padding="auth" header={<ScreenHeader back={router.canGoBack()} transparent />}>
      <View style={styles.body}>
        <AuthHeading title="Create an Account" subtitle="Join iVoluntia, enter your details below!" />

        <View style={styles.social}>
          <SocialButton provider="google" label="Sign up with Gmail" onPress={() => social.mutate('google')} disabled={social.isPending} />
          <SocialButton provider="apple" label="Sign up with Apple ID" onPress={() => social.mutate('apple')} disabled={social.isPending} />
        </View>

        <OrDivider />

        <View style={styles.fields}>
          <TextField
            label="Email"
            placeholder="you@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            textContentType="emailAddress"
            returnKeyType="next"
            onSubmitEditing={() => passwordRef.current?.focus()}
            {...form.field('email')}
          />
          <TextField
            ref={passwordRef}
            label="Password"
            placeholder="Minimum of 8 characters..."
            password
            autoComplete="new-password"
            textContentType="newPassword"
            returnKeyType="next"
            onSubmitEditing={() => confirmRef.current?.focus()}
            {...form.field('password')}
          />
          <TextField
            ref={confirmRef}
            label="Confirm Password"
            placeholder="Re-enter your password"
            password
            autoComplete="new-password"
            textContentType="newPassword"
            returnKeyType="done"
            {...form.field('confirm')}
          />
          <Checkbox
            checked={form.values.acceptTerms}
            onChange={(v) => form.setValue('acceptTerms', v)}
            error={form.errorAfterSubmit('acceptTerms')}
            label={
              <Text variant="caption" color="textLabel">
                I agree with iVoluntia’s{' '}
                {/* Terms/Privacy screens are part of Flow 9 (Support & Legal). */}
                <TextLink onPress={() => {}}>Terms</TextLink> and <TextLink onPress={() => {}}>Privacy Policy</TextLink>
              </Text>
            }
          />
        </View>

        <View style={styles.actions}>
          <FormError message={generalError ?? social.error?.message} />
          <Button title="Create an Account" onPress={submit} loading={signUp.isPending} disabled={social.isPending} />
          <PromptLink prompt="Already have an account?" action="Log in" onPress={() => router.replace('/login')} />
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { gap: spacing.xl, paddingTop: spacing.xl },
  social: { gap: 10 },
  fields: { gap: 15 },
  actions: { gap: spacing.sm, marginTop: spacing.sm },
});
