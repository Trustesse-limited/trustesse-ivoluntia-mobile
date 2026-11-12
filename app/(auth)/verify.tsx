/**
 * OTP verification (Flow 1.8 email / 1.9 phone). Figma: 2619:16862, 2619:17126.
 *
 * Route params (like Angular route params):
 *   purpose      "signup" → on success show "Account created", then sign in
 *                "reset"  → on success go to New password with a reset token
 *   channel      "email" | "phone"
 *   destination  the email or phone number the code was sent to
 *
 * Mock: the code is always 123456 (shown as a dev hint).
 */
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useMutation } from '@tanstack/react-query';
import {
  AuthHeading,
  Button,
  Dialog,
  FormError,
  OtpInput,
  Screen,
  ScreenHeader,
  Text,
  TextField,
  TextLink,
} from '@/components';
import { useCountdown } from '@/hooks/useCountdown';
import { useAuth } from '@/providers/AuthProvider';
import { authService, MOCK_OTP, OTP_LENGTH, type OtpPurpose } from '@/services';
import { spacing } from '@/theme';
import type { AuthSession, OtpChannel } from '@/types';
import { maskEmail, maskPhone, validators } from '@/utils/validation';

const RESEND_SECONDS = 30;

export default function Verify() {
  const params = useLocalSearchParams<{ purpose: OtpPurpose; channel: OtpChannel; destination: string }>();
  const purpose: OtpPurpose = params.purpose === 'reset' ? 'reset' : 'signup';
  const { signIn } = useAuth();

  const [channel, setChannel] = useState<OtpChannel>(params.channel === 'phone' ? 'phone' : 'email');
  const [emailDest] = useState(params.channel === 'email' ? (params.destination ?? '') : '');
  const [phoneDest, setPhoneDest] = useState(params.channel === 'phone' ? (params.destination ?? '') : '');
  const [phoneInput, setPhoneInput] = useState('');
  const [phoneError, setPhoneError] = useState<string>();
  const [code, setCode] = useState('');
  const [newSession, setNewSession] = useState<AuthSession | null>(null);
  const countdown = useCountdown(RESEND_SECONDS);

  const destination = channel === 'email' ? emailDest : phoneDest;
  // Switching to phone with no number yet: ask for it first.
  const needsPhone = channel === 'phone' && !phoneDest;

  const verify = useMutation({
    mutationFn: (c: string) => authService.verifyOtp({ purpose, channel, destination, code: c }),
    onSuccess: (res) => {
      if (purpose === 'reset' && res.resetToken) {
        router.replace({ pathname: '/new-password', params: { token: res.resetToken } });
      } else if (res.session) {
        setNewSession(res.session); // show "Account created" first; sign in on Continue
      }
    },
    onError: () => setCode(''),
  });

  const send = useMutation({
    mutationFn: ({ ch, dest }: { ch: OtpChannel; dest: string }) => authService.sendOtp(ch, dest),
    onSuccess: ({ channel: ch, destination: dest }) => {
      if (ch === 'phone') setPhoneDest(dest);
      setCode('');
      verify.reset();
      countdown.restart();
    },
  });

  const switchChannel = () => {
    setChannel((c) => (c === 'email' ? 'phone' : 'email'));
    setCode('');
    verify.reset();
  };

  const sendToPhone = () => {
    const err = validators.phone(phoneInput);
    setPhoneError(err);
    if (!err) send.mutate({ ch: 'phone', dest: phoneInput.trim() });
  };

  const masked = channel === 'email' ? maskEmail(destination) : maskPhone(destination);
  const otherChannelLabel = channel === 'email' ? 'Use Phone Number' : 'Use Email';
  const canSwitch = channel === 'phone' || purpose === 'signup' || !!phoneDest; // reset by phone needs a known number

  return (
    <Screen
      keyboard
      background="surface"
      padding="auth"
      header={
        <ScreenHeader
          back
          transparent
          right={
            canSwitch && emailDest ? (
              <TextLink variant="label" onPress={switchChannel}>
                {otherChannelLabel}
              </TextLink>
            ) : undefined
          }
        />
      }
    >
      <View style={styles.body}>
        <AuthHeading
          title={channel === 'email' ? 'Verification Email' : 'Verify Phone Number'}
          subtitle={
            needsPhone
              ? 'Enter your phone number and we’ll text you a verification code.'
              : `Please enter the code we just sent to ${channel === 'email' ? 'email' : 'number'} ${masked}.`
          }
        />

        {needsPhone ? (
          <View style={styles.section}>
            <TextField
              label="Phone Number"
              placeholder="0801 234 5678"
              keyboardType="phone-pad"
              autoComplete="tel"
              textContentType="telephoneNumber"
              value={phoneInput}
              onChangeText={(t) => {
                setPhoneInput(t);
                setPhoneError(undefined);
              }}
              error={phoneError}
            />
            <FormError message={send.error?.message} />
            <Button title="Send Code" onPress={sendToPhone} loading={send.isPending} />
          </View>
        ) : (
          <View style={styles.section}>
            <OtpInput
              value={code}
              onChange={(c) => {
                setCode(c);
                if (verify.isError) verify.reset();
              }}
              length={OTP_LENGTH}
              error={verify.error?.message}
              onComplete={(c) => verify.mutate(c)}
            />

            <Text variant="caption" color="textLabel" align="center">
              Didn’t receive a code?{'  '}
              {countdown.done ? (
                <TextLink onPress={() => send.mutate({ ch: channel, dest: destination })}>
                  {send.isPending ? 'Sending…' : 'Resend'}
                </TextLink>
              ) : (
                <Text variant="caption" color="textTertiary">
                  Resend in {countdown.label}
                </Text>
              )}
            </Text>

            {__DEV__ && (
              <Text variant="overline" color="textTertiary" align="center">
                Dev: the mock code is {MOCK_OTP}
              </Text>
            )}

            <Button
              title="Submit"
              onPress={() => verify.mutate(code)}
              disabled={code.length < OTP_LENGTH}
              loading={verify.isPending}
              style={styles.submit}
            />
          </View>
        )}
      </View>

      <Dialog
        visible={!!newSession}
        onClose={() => {}}
        dismissable={false}
        success
        title="Success!"
        message="Your account has been successfully created."
        actions={[{ label: 'Continue', onPress: () => newSession && signIn(newSession) }]}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { gap: spacing.xxxl, paddingTop: spacing.xl },
  section: { gap: spacing.xl },
  submit: { marginTop: spacing.sm },
});
