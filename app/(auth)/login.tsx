/**
 * Login (Flow 1.6). Figma: 2619:17002.
 * Mock: any email + 8-char password works; fail@ivoluntia.com shows the error state.
 */
import { useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { useMutation } from '@tanstack/react-query';
import {
  AuthHeading,
  Button,
  FormError,
  InfoBanner,
  OrDivider,
  PromptLink,
  Screen,
  ScreenHeader,
  SocialButton,
  TextField,
  type TextInputRef,
  TextLink,
} from '@/components';
import { useForm } from '@/hooks/useForm';
import { useAuth } from '@/providers/AuthProvider';
import { authService } from '@/services';
import { spacing } from '@/theme';
import type { SocialProvider } from '@/types';
import { validators } from '@/utils/validation';

export default function Login() {
  const { signIn, sessionExpired, dismissSessionExpired } = useAuth();
  const passwordRef = useRef<TextInputRef>(null);
  const form = useForm({ email: '', password: '' }, { email: validators.email, password: validators.password });

  // On success, signIn() flips the route guard; Expo Router then leaves the auth screens.
  const login = useMutation({ mutationFn: authService.login, onSuccess: signIn });
  const social = useMutation({ mutationFn: (p: SocialProvider) => authService.socialLogin(p, 'login'), onSuccess: signIn });
  const busy = login.isPending || social.isPending;

  return (
    <Screen keyboard background="surface" padding="auth" header={<ScreenHeader back={router.canGoBack()} transparent />}>
      <View style={styles.body}>
        <AuthHeading title="Login" subtitle="You’re welcome, enter your details below!" />

        {sessionExpired && (
          <InfoBanner
            tone="warning"
            title="Your session has expired"
            message="For your security, please log in again to continue."
            onDismiss={dismissSessionExpired}
          />
        )}

        <View style={styles.form}>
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
            <View style={styles.passwordGroup}>
              <TextField
                ref={passwordRef}
                label="Password"
                placeholder="Minimum of 8 characters..."
                password
                autoComplete="current-password"
                textContentType="password"
                returnKeyType="go"
                onSubmitEditing={form.submit((v) => login.mutate(v))}
                {...form.field('password')}
              />
              <TextLink onPress={() => router.push('/forgot-password')} style={styles.forgot}>
                Forgot password?
              </TextLink>
            </View>
          </View>

          <View style={styles.actions}>
            <FormError message={(login.error ?? social.error)?.message} />
            <Button title="Log in" onPress={form.submit((v) => login.mutate(v))} loading={login.isPending} disabled={social.isPending} />
            <PromptLink prompt="Don’t have an account?" action="Create an Account" onPress={() => router.replace('/sign-up')} />
          </View>
        </View>

        <OrDivider />

        <View style={styles.social}>
          <SocialButton provider="google" label="Login with Gmail" onPress={() => social.mutate('google')} disabled={busy} />
          <SocialButton provider="apple" label="Login with Apple ID" onPress={() => social.mutate('apple')} disabled={busy} />
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { gap: spacing.xxxl, paddingTop: spacing.xl },
  form: { gap: 35 },
  fields: { gap: 15 },
  passwordGroup: { gap: spacing.xs },
  forgot: { alignSelf: 'flex-end' },
  actions: { gap: spacing.sm },
  social: { gap: 10 },
});
