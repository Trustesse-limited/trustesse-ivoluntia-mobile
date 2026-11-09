/**
 * Choose role (Flow 1.5). Figma: 2619:17055.
 * Decision #3: "Organization" stays, but shows a message pointing to the web dashboard.
 */
import { useState } from 'react';
import { Linking, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { AuthHeading, Button, Dialog, PromptLink, RadioOption, Screen, ScreenHeader } from '@/components';
import { useAuth } from '@/providers/AuthProvider';
import { spacing } from '@/theme';
import type { UserRole } from '@/types';

const WEB_DASHBOARD_URL = 'https://ivoluntia.com';

export default function ChooseRole() {
  const { pendingRole, setPendingRole } = useAuth();
  const [role, setRole] = useState<UserRole>(pendingRole);
  const [orgInfo, setOrgInfo] = useState(false);

  const onContinue = () => {
    if (role === 'organization') return setOrgInfo(true);
    setPendingRole(role);
    router.push('/sign-up');
  };

  return (
    <Screen
      background="surface"
      padding="auth"
      header={<ScreenHeader transparent />}
      footer={
        <View style={styles.footer}>
          <Button title="Continue" onPress={onContinue} />
          <PromptLink prompt="Already have an account?" action="Log in" onPress={() => router.push('/login')} />
        </View>
      }
    >
      <View style={styles.body}>
        <AuthHeading title="You are Welcome" subtitle="Please select the category that aligns with your goals" />
        <View style={styles.options} accessibilityRole="radiogroup">
          <RadioOption card label="Volunteer" selected={role === 'volunteer'} onPress={() => setRole('volunteer')} />
          <RadioOption card label="Organization" selected={role === 'organization'} onPress={() => setRole('organization')} />
        </View>
      </View>

      <Dialog
        visible={orgInfo}
        onClose={() => setOrgInfo(false)}
        title="iVoluntia for Organizations"
        message="Organizations create and manage programs on the iVoluntia web dashboard. This app is for volunteers."
        actions={[
          { label: 'Close', variant: 'outline', onPress: () => setOrgInfo(false) },
          {
            label: 'Open website',
            onPress: () => {
              setOrgInfo(false);
              Linking.openURL(WEB_DASHBOARD_URL);
            },
          },
        ]}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { gap: 50, paddingTop: spacing.xl },
  options: { gap: spacing.lg },
  footer: { gap: spacing.sm },
});
