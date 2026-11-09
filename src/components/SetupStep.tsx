import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { useAuth } from '@/providers/AuthProvider';
import { spacing } from '@/theme';
import { AuthHeading, TextLink } from './AuthParts';
import { Button } from './Button';
import { FormError } from './FormError';
import { Screen } from './Screen';
import { ScreenHeader } from './ScreenHeader';
import { StepProgress } from './StepProgress';

export const SETUP_STEPS = 5;

/**
 * Shared layout for the profile-setup steps (Flow 2): header with back + log out,
 * step progress, title/subtitle, scrollable content, and a pinned Continue button
 * that stays above the keyboard.
 */
export function SetupStep({
  step,
  title,
  subtitle,
  children,
  onContinue,
  continueLabel = 'Continue',
  loading,
  error,
  canGoBack = step > 1,
  secondaryAction,
}: {
  step: number;
  title: string;
  subtitle: string;
  children: ReactNode;
  onContinue: () => void;
  continueLabel?: string;
  loading?: boolean;
  error?: string | null;
  canGoBack?: boolean;
  /** e.g. "Skip for now" under the main button. */
  secondaryAction?: { label: string; onPress: () => void };
}) {
  const { signOut } = useAuth();
  return (
    <Screen
      keyboard
      background="surface"
      padding="auth"
      header={
        <ScreenHeader
          transparent
          back={canGoBack ? () => router.back() : false}
          right={
            <TextLink variant="label" onPress={signOut}>
              Log out
            </TextLink>
          }
        />
      }
      footer={
        <View style={styles.footer}>
          <FormError message={error} />
          <Button title={continueLabel} onPress={onContinue} loading={loading} />
          {secondaryAction && (
            <Button title={secondaryAction.label} variant="ghost" size="md" onPress={secondaryAction.onPress} disabled={loading} />
          )}
        </View>
      }
    >
      <View style={styles.body}>
        <StepProgress step={step} total={SETUP_STEPS} />
        <AuthHeading title={title} subtitle={subtitle} />
        <View style={styles.content}>{children}</View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { gap: spacing.xl, paddingTop: spacing.sm },
  content: { gap: 15 },
  footer: { gap: spacing.xs },
});
